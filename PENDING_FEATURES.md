# Zuzy Run — Comprehensive System & Feature Specification

This document details **every non-gameplay system** in Zuzy Run: exact data-fetching/saving flows, registration, QR tokens, session & score verification, leaderboards, reward redemptions, and every menu/tab in the Outlet Admin and SuperAdmin dashboards.

---

## 1. Boot, Registration & Data Fetching Flows

### 1.1 App Boot (`App.jsx`)
1. Checks URL for `?token=GLB-XXXXXXXXXX` (physical QR scan).
2. Checks `localStorage.getItem('mouzy_player')`:
   - **If missing or no `phone`:** Opens `NameModal`.
   - **If present:**
     - Sets `playerName`, calls `checkSuspiciousAccount({ phone })` (blocks player if flagged).
     - Fetches live player document (`players/{phone}`) for `highScore`, `totalScore`, `redeemedPoints`, `dob`.
     - Calls `getPlayerGlobalRank({ totalScore })` → displays `#rank` (or `'100+'` if > 50).
     - Calls `checkDailyWin(homeOutletId, phone)` → checks if player is in yesterday's `dailytoppers/{outletId}`.

### 1.2 Registration & Outlet Fetching (`NameModal.jsx`)
1. **Fetching Outlets on Mount:**
   - Queries `outlets` where `status == 'active'`.
   - Sorts alphabetically by `name`.
   - Groups by country prefix of `uniqueId || doc.id`:
     - `uae-` → `🇦🇪 UAE`
     - `sa-` → `🇸🇦 SAUDI ARABIA`
     - `qa-` → `🇶🇦 QATAR`
     - `in-` → `🇮🇳 INDIA`
     - Else → `🌍 OTHER`
2. **Step 1 — Mobile Number:**
   - Country selector (`+91` 10 digits, `+966` 9 digits, `+971` 9 digits, `+974` 8 digits).
   - Phone confirmation modal → calls `checkSuspiciousAccount({ phone })`.
   - Calls `linkAnonymousToPhone({ phone, tokenId })`:
     - **If phone exists:** Merges any anonymous score, updates `token.ownerId = phone`, returns `{ isNewUser: false, data }` → logs straight in.
     - **If new:** Returns `{ isNewUser: true }` → advances to Step 2.
3. **Step 2 — Name & Home Outlet:**
   - Player enters Name (min 2 chars, uppercased) and picks Home Outlet from the searchable grouped dropdown.
4. **Step 3 — Confirm & Save:**
   - Calls `linkAnonymousToPhone({ phone, name, homeOutlet, homeOutletId, tokenId })`.
   - Saves returned player object to `localStorage` (`mouzy_player`).

---

## 2. QR Token, Session & Score Saving Flows

### 2.1 QR Token Validation & Lives
- **First Scan (`setTokenScanExpiry`):** Sets a 30-day `expiresAt` if not already set.
- **Game Start (`syncDeviceMetrics`):**
  1. Runs a DB transaction on `tokens/{tokenId}`:
     - Rejects if expired (`expiresAt < now`) or `livesLeft <= 0`.
     - Rejects if `ownerId` is already set to a different `phone`.
     - Decrements `livesLeft` by `1` (deletes token if `livesLeft === 0`).
     - On **first play** (`!data.ownerId`), locks `ownerId = phone` and sets `expiresAt` to **11:59:59 PM (local/IST)**.
  2. Creates `active_sessions/{sessionId}` (UUID v4) with `uid = phone` and `createdAt = serverTimestamp`.
  3. Returns `{ sessionId, serverStartTime, lives }`.
  4. Client stores `mouzy_client_start` and `mouzy_server_start` in `sessionStorage`.

### 2.2 Game Over & Score Saving (`refreshDataSync`)
1. **Honeypot Decoy (`updatePlayerScore`):** Fires in background; flags `suspicious_accounts` if `serverDuration - clientDuration > 10000ms`.
2. **Real Score Submission (`refreshDataSync`):**
   - Verifies `active_sessions/{sessionId}` exists and `session.uid === phone`.
   - **Immediately deletes** `active_sessions/{sessionId}` (prevents replay attacks).
   - **Velocity Check:** Flags `suspicious_accounts` if `score >= 15000` or `score / timePlayedSeconds > 100`.
   - Updates `players/{phone}`:
     - Appends `{ score, playedat: ISOString, tokenId }` to `scores` array.
     - Increments `totalScore` by `score`.
     - Updates `highScore = Math.max(highScore, score)`.
     - Updates `dailyLastPlayedAt = todayIST` and `dailyHighScore` (best score for today).
     - Updates `lastPlayedAt = serverTimestamp`.
   - Increments `analytics/global` and `analytics/{homeOutletId}` (`totalGamesPlayed += 1`, `activePlayers += 1` if first score > 0).

---

## 3. Leaderboards & Daily Toppers

### 3.1 What Shows in Leaderboards (`LeaderboardPage.jsx`)
- **Two Tabs:**
  1. **Outlet Daily (`getOutletLeaderboard`):** Top 50 players where `homeOutletId === player.homeOutletId` AND `dailyLastPlayedAt === todayIST`, sorted by `dailyHighScore` descending.
  2. **Global All-Time (`getLeaderboard`):** Top 50 players overall, sorted by `totalScore` descending.
- **Fields Displayed (PII-stripped):** `rank`, `name`, `highScore` (or `dailyHighScore`), `totalScore`. Phone numbers are never exposed.
- **Player's Own Rank:** Highlighted/pinned using `getPlayerGlobalRank`.

### 3.2 Daily Toppers Cron Jobs (IST)
- **03:00 AM IST (`cleanupDailyToppers`):** Clears yesterday's `toppers` and `lastCapturedDate` from `dailytoppers`.
- **05:29 AM IST (`captureDailyToppers`):** Scans yesterday's scores per outlet, picks top 3 by `dailyHighScore`, generates `winId = DW-{OUTLET}-{5CHARS}`, writes to `dailytoppers/{outletId}` and `dailytoppers/{outletId}/history/{dateStr}`.

---

## 4. Rewards & Coupon Redemption (`RewardsPage.jsx`)
- Displays player's `totalScore` balance and reward tiers.
- **On Redeem (`redeemReward`):**
  1. Generates `couponCode = MZ-{6_RANDOM_ALPHANUMERIC}`.
  2. Inserts into `redeemablepoints` (`phone`, `playerName`, `rewardLabel`, `pointsRequired`, `couponCode`, `redeemed: false`, `createdAt`).
  3. Updates `players/{phone}`: decrements `totalScore` by `reward.points` and appends `{ couponCode, rewardLabel, points, redeemedAt, redeemed: false }` to `redeemedPoints`.

---

## 5. Outlet Admin Dashboard (`/admin` — `Dashboard.jsx`)
Restricted to `admins/{uid}` with `role === "outlet"`.

| Menu Tab | What It Shows & Features |
| :--- | :--- |
| **`dashboard`** | Outlet KPIs (total players, active players, today's players, total games), outlet QR/link sharing, recent outlet activity. |
| **`slots`** | Manage active time slots (`activeslot` collection) for outlet events/sessions. |
| **`redeem`** | **Coupon & Winner Verification:** Live listeners on `dailytoppers/{outletId}` and `redeemablepoints`. Search/verify `MZ-XXXXXX` reward coupons and `DW-...` daily winner codes, and mark them `redeemed: true` when handed over in-store. |
| **`players`** | Searchable/filterable table of players belonging to this outlet (name, phone, high score, total score, last played). |
| **`onam`** | Event-specific leaderboard & Palada winner verification for the outlet. |

---

## 6. SuperAdmin Dashboard (`/superadmin` — `SuperAdminDashboard.jsx`)
Restricted to `admins/{uid}` with `role === "superadmin"`.

| Menu Tab | What It Shows & Features |
| :--- | :--- |
| **`dashboard`** | Global KPIs (`totalPlayersCount`, `activePlayersCount`, `totalGamesCount`), today's active players, quick overview. |
| **`players`** | Global player search (by phone prefix or uppercase name), date filter (`dailyLastPlayedAt`), birthday filter (`dob`), sort by `highScore` / `totalScore` / `lastPlayedAt`, inspect player run history, edit/manage redeemed coupons. |
| **`outlets`** | List all outlets, create new outlets + outlet admin accounts (`registerOutlet` Cloud Function). |
| **`coupons`** | Global `redeemablepoints` & `dailytoppers` management across all outlets, mark coupons redeemed. |
| **`tokens`** | **PDF Token Generator (`TokenGenerator.jsx`):** Generate 4×9 (36/page) front QR PDFs + matching `back.png` backside PDFs; view `tokenHistory` batch logs. |
| **`analytics`** | Deep analytics (`SuperAdminAnalytics.jsx`) with `recharts` graphs and Excel/CSV export (`xlsx`). |
| **`reviews`** | View customer feedback/reviews submitted via `FeedbackModal`. |
| **`suspicious`** | **Anti-Cheat Center:** Categorized lists of flagged accounts (`timeDelayAccounts`, `fakeEndpointAccounts`, `manualAccounts`, `staleSessions`), inspect telemetry dumps, ban/clear accounts. |
| **`story-download`** | Generate/download promotional story/winner graphics (`html-to-image`). |
| **`onam`** | Global Onam event leaderboard & special drop controls. |
