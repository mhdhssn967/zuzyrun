const BASE = import.meta.env.VITE_API_URL || 'https://api.gamefaktory.com';

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
}

export const loginPlayer = ({ phone, outletId, tokenId }) =>
  post('/api/login', { phone, outletId, tokenId });

export const fetchSuperAdminStatsApi = async () => {
  const res = await fetch(`${BASE}/api/superadmin/stats?brand=mouzy`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const superAdminLoginApi = ({ email, password }) =>
  post('/api/superadmin/login', { brand: 'mouzy', email, password });

export const outletLoginApi = ({ email, password }) =>
  post('/api/outlet/login', { brand: 'mouzy', email, password });

export const fetchSuperAdminOutletsApi = async () => {
  const res = await fetch(`${BASE}/api/superadmin/outlets?brand=mouzy`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const createSuperAdminOutletApi = ({ name, place, uniqueId, email, password }) =>
  post('/api/superadmin/outlets', { brand: 'mouzy', name, place, uniqueId, email, password });

export const updateSuperAdminOutletApi = async (uniqueId, { name, place, email }) => {
  const res = await fetch(`${BASE}/api/superadmin/outlets/${encodeURIComponent(uniqueId)}?brand=mouzy`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brand: 'mouzy', name, place, email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const deleteSuperAdminOutletApi = async (uniqueId) => {
  const res = await fetch(`${BASE}/api/superadmin/outlets/${encodeURIComponent(uniqueId)}?brand=mouzy`, {
    method: 'DELETE',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const saveTokenBatchApi = ({ tokenIds, setName, pages, coupons }) =>
  post('/api/superadmin/tokens/batch', { brand: 'mouzy', tokenIds, setName, pages, coupons });

export const fetchSuperAdminReviewsApi = async ({ scope = 'all' } = {}) => {
  const res = await fetch(`${BASE}/api/superadmin/reviews?brand=mouzy&scope=${encodeURIComponent(scope)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchTokenHistoryApi = async () => {
  const res = await fetch(`${BASE}/api/superadmin/tokens/history?brand=mouzy`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchCampaignScheduleApi = async () => {
  const res = await fetch(`${BASE}/api/superadmin/campaign/schedule`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const saveCampaignScheduleApi = (payload) =>
  post('/api/superadmin/campaign/schedule', payload);

export const fetchCampaignWinnersApi = async () => {
  const res = await fetch(`${BASE}/api/superadmin/campaign/winners`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const redeemCampaignWinnerApi = ({ couponCode, date }) =>
  post('/api/superadmin/campaign/redeem', { couponCode, date });

export const claimGoldCoinApi = ({ sessionId, phone, playerName }) =>
  post('/api/game/campaign/claim-coin', { sessionId, phone, playerName });

export const checkDailyWinApi = async ({ outletId, phone }) => {
  const params = new URLSearchParams({ brand: 'mouzy', outletId, phone });
  const res = await fetch(`${BASE}/api/game/rewards/check-win?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchToppersHistoryApi = async (outletId) => {
  const res = await fetch(`${BASE}/api/game/rewards/toppers-history?brand=mouzy&outletId=${encodeURIComponent(outletId)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const redeemTopperApi = ({ winId, outletId }) =>
  post('/api/game/rewards/redeem-topper', { brand: 'mouzy', winId, outletId });

export const fetchSuperAdminCouponsApi = async ({ search = '' } = {}) => {
  const params = new URLSearchParams({ brand: 'mouzy' });
  if (search.trim()) params.set('search', search.trim());
  const res = await fetch(`${BASE}/api/superadmin/coupons?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const verifySuperAdminCouponApi = ({ couponCode }) =>
  post('/api/game/rewards/verify-coupon', { brand: 'mouzy', couponCode });

export const fetchSuperAdminPlayers = async ({
  scope = 'today',
  page = 1,
  limit = 50,
  search = '',
  sortBy = 'highScore',
  outlet = 'all',
  date = '',
} = {}) => {
  const params = new URLSearchParams({
    brand: 'mouzy',
    scope,
    page: String(page),
    limit: String(limit),
    sortBy,
    outlet,
  });
  if (search.trim()) params.set('search', search.trim());
  if (date) params.set('date', date);
  const res = await fetch(`${BASE}/api/superadmin/players?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const submitReviewApi = ({ playerId, playerName, outlet, rating, feedback, gamesPlayed }) =>
  post('/api/brands/mouzy/reviews', { playerId, playerName, outlet, rating, feedback, gamesPlayed });

export const redeemRewardApi = ({ phone, playerId, rewardId, rewardLabel, points }) =>
  post('/api/game/rewards/redeem', { brand: 'mouzy', phone, playerId, rewardId, rewardLabel, points });

export const fetchMyCouponsApi = async (phone) => {
  const res = await fetch(`${BASE}/api/game/rewards/my-coupons?brand=mouzy&phone=${encodeURIComponent(phone)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchProfileApi = async (phone) => {
  const res = await fetch(`${BASE}/api/brands/mouzy/profile?phone=${encodeURIComponent(phone)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const deleteAccountApi = async ({ phone, playerId }) => {
  const res = await fetch(`${BASE}/api/brands/mouzy/profile`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, playerId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchLeaderboardApi = async ({ scope = 'global', outletId, limit = 50, sortBy = 'totalScore', phone } = {}) => {
  const params = new URLSearchParams({ limit: String(limit), sortBy });
  if (scope === 'outlet' && outletId) params.set('outletId', outletId);
  if (phone) params.set('phone', phone);
  const res = await fetch(`${BASE}/api/brands/mouzy/leaderboard/all-time?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const fetchSuperAdminPlayerHistory = async (playerId) => {
  const res = await fetch(`${BASE}/api/superadmin/players/${encodeURIComponent(playerId)}/history?brand=mouzy`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const registerPlayerApi = ({ phone, name, homeOutletId, outletName, outletPlace, countryCode, tokenId }) =>
  post('/api/register', {
    brand: 'mouzy',
    phone,
    name,
    homeOutlet: outletName,
    homeOutletId,
    outletName,
    outletPlace,
    countryCode,
    tokenId,
  });

export const fetchTokenStatus = async (tokenId) => {
  const res = await fetch(`${BASE}/api/brands/mouzy/tokens/${encodeURIComponent(tokenId)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
};

export const startSessionApi = ({ phone, playerId, tokenId }) =>
  post('/api/brands/mouzy/sessions/start', { phone, playerId, tokenId });

export const finishSessionApi = ({ sessionId, phone, playerId, score, tokenId, clientDuration }) =>
  post('/api/brands/mouzy/sessions/finish', {
    sessionId,
    phone,
    playerId,
    score,
    tokenId,
    clientDuration,
  });
