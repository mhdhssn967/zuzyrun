import { useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import { useGame } from '../store/useGame';
import { sfx } from '../audio/sfx';
import { checkDailyWinApi, deleteAccountApi, fetchMyCouponsApi, fetchProfileApi, submitReviewApi } from '../api/mouzy';

const CONFETTI_COLORS = ['#ffd700', '#ff3b5c', '#22c55e', '#3b82f6', '#a855f7', '#ff9f1c'];

export default function MainMenu() {
  const { playerName, playerPhone, homeOutletId, globalRank, best, totalPoints, lives, tokenExhausted, coupons, setCoupons, goldCoinWon, goldCoinCode, setScreen, setModal } = useGame();
  const [dailyWin, setDailyWin] = useState(null);
  const [showDailyWinModal, setShowDailyWinModal] = useState(false);
  const [coinModal, setCoinModal] = useState(false);
  const [showTokenRules, setShowTokenRules] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const unredeemedCoupons = (coupons || []).filter((c) => c.redeemed === false);

  useEffect(() => {
    if (!playerPhone) return;
    fetchMyCouponsApi(playerPhone)
      .then((res) => {
        const list = Array.isArray(res?.coupons) ? res.coupons : Array.isArray(res) ? res : [];
        setCoupons(list);
      })
      .catch(() => {});

    let outletId = homeOutletId;
    if (!outletId) {
      try { outletId = JSON.parse(localStorage.getItem('mouzy_player') || '{}')?.homeOutletId; } catch { /* ignore */ }
    }
    if (outletId) {
      checkDailyWinApi({ outletId, phone: playerPhone })
        .then((res) => {
          if (res?.win) setDailyWin(res.win);
        })
        .catch(() => {});
    }
  }, [playerPhone, homeOutletId, setCoupons]);

  const openProfile = async () => {
    setShowProfile(true);
    let local = {};
    try { local = JSON.parse(localStorage.getItem('mouzy_player') || '{}'); } catch { /* ignore */ }
    setProfileData(local);
    if (!local?.phone) return;
    setProfileLoading(true);
    try {
      const res = await fetchProfileApi(local.phone);
      const user = res?.user || res?.player || res;
      if (user && typeof user === 'object') setProfileData((prev) => ({ ...prev, ...user }));
    } catch {
      // keep localStorage profile if endpoint isn't live yet
    } finally {
      setProfileLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const result = await Swal.fire({
      title: 'Delete Account?',
      text: 'This will permanently delete all your data, scores, and rewards. Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteAccountApi({ phone: profileData?.phone, playerId: profileData?.id });
      localStorage.removeItem('mouzy_player');
      localStorage.removeItem('mouzy.best');
      localStorage.removeItem('mouzy.points');
      await Swal.fire({ title: 'Deleted!', text: 'Your account has been deleted.', icon: 'success', timer: 1600, showConfirmButton: false });
      window.location.reload();
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not delete account.', icon: 'error' });
    }
  };
  const [qrOpen, setQrOpen] = useState(false);
  const [qrError, setQrError] = useState('');
  const videoRef = useRef(null);

  useEffect(() => {
    if (!qrOpen) return undefined;
    let stream;
    let rafId;
    let cancelled = false;
    setQrError('');

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => { });
        }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const scan = async () => {
            if (cancelled || !videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                const raw = codes[0].rawValue.trim();
                let nextToken = raw;
                try {
                  const u = new URL(raw);
                  nextToken = u.searchParams.get('token') || raw;
                } catch { /* raw token string */ }
                window.location.search = `?token=${encodeURIComponent(nextToken)}`;
                return;
              }
            } catch { /* ignore frame errors */ }
            rafId = requestAnimationFrame(scan);
          };
          rafId = requestAnimationFrame(scan);
        }
      } catch {
        if (!cancelled) setQrError('Camera permission denied or unavailable.');
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [qrOpen]);

  return (
    <div className="mz-home-bg">
      <div className="mz-shell home-container">
        {/* Top Hero Cover */}
        <div className="cover-image">
          <img
            src="/images/coverchirstmas.webp"
            alt="Cover"
          />
          <div className="cover-top-bar">
            <div
              className="token-pill"
              style={new URLSearchParams(window.location.search).get('token') ? undefined : { background: '#dc2626', borderColor: '#fecaca', color: '#fff' }}
            >
              <span>{new URLSearchParams(window.location.search).get('token') || 'NO TOKEN'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className="mz-icon-circle"
                onClick={openProfile}
                aria-label="Profile"
                style={{ background: '#FFE600', color: '#1B6B2F', border: '2px solid #fff' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1B6B2F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>
              <button className="mz-icon-circle" onClick={() => setShowPrivacy(true)} aria-label="Privacy Policy">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Smooth Wave Divider into #FCF354 */}
        <div className="wave-divider">
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 28 }}>
            <path
              fill="#FCF354"
              d="M0,32 C320,90 640,0 960,48 C1180,80 1340,40 1440,20 L1440,90 L0,90 Z"
            />
          </svg>
        </div>

        {/* Yellow Home Body */}
        <div className="home-body">
          <div className="mz-logo-badge" style={{ padding: 4, overflow: 'hidden' }}>
            <img src="/images/logo.webp" alt="Mouzy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div style={{ textAlign: 'center', position: 'relative', width: '100%' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#5f6f3b', letterSpacing: '0.06em', fontFamily: 'Nunito, sans-serif' }}>
              WELCOME,
            </div>
            <div className="font-display" style={{
              fontSize: 30,
              color: '#1A6B1A',
              textShadow: '-2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 2px 2px 0 #fff, 0 3px 0 #0F4A0F',
            }}>
              {playerName}
            </div>
            <div style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', display: 'inline-flex' }}>
              <button
                type="button"
                className="mz-coupon-fab"
                onClick={() => { setFeedbackError(''); setShowFeedback(true); }}
                aria-label="Feedback"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#1B6B2F',
                  border: '2px solid #fff',
                  boxShadow: '0 3px 0 #145323, 0 6px 14px rgba(0,0,0,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFE600" stroke="#FFE600" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <span className="mz-sparkle-dot" style={{ position: 'absolute', top: -5, right: -4, fontSize: 10, pointerEvents: 'none' }}>✨</span>
              <span className="mz-sparkle-dot" style={{ position: 'absolute', bottom: -4, left: -5, fontSize: 9, animationDelay: '0.6s', pointerEvents: 'none' }}>✦</span>
            </div>
          </div>

          <div className="home-stats-preview">
            <div className="stat-box">
              <div className="mz-stat-label">GLOBAL RANK</div>
              <div className="mz-stat-val">#{globalRank}</div>
            </div>
            <div className="stat-box">
              <div className="mz-stat-label">BEST</div>
              <div className="mz-stat-val">{best}</div>
            </div>
            <div className="stat-box highlight">
              <div className="mz-stat-label">TOTAL POINTS</div>
              <div className="mz-stat-val">{totalPoints.toLocaleString()}</div>
            </div>
          </div>

          <div className="mz-lives-row">
            <div className="mz-lives-pill">
              <span>LIVES</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                {[0, 1, 2].map((i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < lives ? '#ff3b5c' : '#e2e8f0'} stroke={i < lives ? '#e11d48' : '#cbd5e1'} strokeWidth="1.5">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                ))}
              </span>
            </div>
            <button className="mz-icon-circle" onClick={() => setShowTokenRules(true)} aria-label="Token Rules">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </button>
          </div>

          <div style={{ width: '100%', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {dailyWin && (
            <button
              type="button"
              onClick={() => setShowDailyWinModal(true)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #FFE600 0%, #FFD700 100%)',
                border: '2px solid #1B6B2F',
                boxShadow: '0 4px 0 #145323',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22 }}>🏆</span>
                <div>
                  <div className="font-display" style={{ fontSize: 14, color: '#1B6B2F', lineHeight: 1.1 }}>
                    YOU RANKED #{dailyWin.rank} YESTERDAY!
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#145323', fontFamily: 'Nunito, sans-serif', marginTop: 2 }}>
                    Tap to view your reward
                  </div>
                </div>
              </div>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#1B6B2F' }}>›</span>
            </button>
          )}

          {goldCoinWon && (
              <button
                className="mz-coin-banner"
                onClick={() => {
                  sfx.reward();
                  setCoinModal(true);
                }}
              >
                <img src="/images/coin.webp" alt="Gold Coin" className="mz-coin-spin" style={{ width: 34, height: 34, objectFit: 'contain' }} />
                <div style={{ textAlign: 'left', flex: 1 }}>
                  <div className="font-display" style={{ fontSize: 14, color: '#78350f', lineHeight: 1.1 }}>
                    CONGRATS! YOU WON A GOLD COIN!
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#92400e', fontFamily: 'Nunito, sans-serif' }}>
                    Tap here to claim your gift
                  </div>
                </div>
                <span style={{ fontSize: 18, color: '#78350f' }}>›</span>
              </button>
            )}
            {tokenExhausted || lives <= 0 ? (
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                style={{
                  width: '100%',
                  padding: '16px 14px',
                  borderRadius: 16,
                  background: 'rgba(255, 255, 255, 0.72)',
                  border: '2px dashed #c8b64b',
                  color: '#1B6B2F',
                  textAlign: 'center',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontWeight: 800,
                  fontSize: 12,
                  letterSpacing: '0.03em',
                  lineHeight: 1.4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1B6B2F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3z" />
                  <path d="M17 21h4v-4" />
                  <path d="M21 14v.01" />
                  <path d="M14 21v.01" />
                </svg>
                <span>TAP HERE TO SCAN QR TOKEN FROM YOUR OUTLET</span>
              </button>
            ) : (
              <button
                className="mz-btn mz-btn-green mz-btn-lg mz-btn-play"
                onClick={() => {
                  const el = document.documentElement;
                  const req = el.requestFullscreen || el.webkitRequestFullscreen;
                  if (req && !document.fullscreenElement) req.call(el).catch?.(() => { });
                  setScreen('ready');
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span>PLAY NOW</span>
              </button>
            )}

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button className="mz-btn mz-btn-yellow mz-btn-md" onClick={() => setScreen('rewards')}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="8" width="18" height="4" rx="1" />
                  <path d="M12 8v13" />
                  <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                  <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
                </svg>
                <span>REWARDS</span>
              </button>
              <button className="mz-btn mz-btn-yellow mz-btn-md" onClick={() => setScreen('leaderboard')}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
                <span>LEADERBOARD</span>
              </button>
            </div>

            <div className="mz-info-banner">
              <div style={{
                width: 38, height: 38, borderRadius: 12, background: '#e0f4e0', color: '#1A6B1A',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              </div>
              <div style={{ fontFamily: 'Nunito, sans-serif' }}>
                Run through tropical trails, collect fruits &amp; beat the leaderboard!
              </div>
            </div>
          </div>

          <a
            href="https://www.gamefaktory.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginTop: 'auto',
              paddingBottom: 10,
              textAlign: 'center',
              textDecoration: 'none',
              color: '#2b3d12',
              fontFamily: 'Nunito, sans-serif',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
            }}
          >
             <div style={{ fontSize: 9, fontWeight: 700, opacity: 0.75 }}>Crafted by</div>
            <img src="/gflogo.png" alt="Game Faktory" style={{ height: 28, width: 'auto', objectFit: 'contain' }} />
           
          </a>
        </div>
      </div>
      {coinModal && (
        <div className="mz-coin-modal-bg" onClick={() => setCoinModal(false)}>
          {Array.from({ length: 28 }, (_, i) => (
            <div
              key={i}
              className="mz-ui-confetti"
              style={{
                left: `${(i * 37) % 100}%`,
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i % 7) * 0.08}s`,
                animationDuration: `${1.8 + (i % 4) * 0.35}s`,
              }}
            />
          ))}
          <div className="mz-coin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mz-coin-emblem mz-stagger-1">
              <img src="/images/coin.webp" alt="Gold Coin" style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
            </div>
            <div className="font-display mz-stagger-2" style={{ fontSize: 28, color: '#FEF301', textShadow: '0 3px 0 #78350f', lineHeight: 1.05 }}>
              CONGRATS {playerName}!
            </div>
            <div className="mz-stagger-3" style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', fontFamily: 'Nunito, sans-serif' }}>
              You have won a <span style={{ color: '#FEF301' }}>GOLD COIN</span>!
            </div>
            <div className="mz-coin-code-box mz-stagger-4">
              <div style={{ fontSize: 10, fontWeight: 800, color: '#fef08a', letterSpacing: 1, fontFamily: 'Nunito, sans-serif' }}>
                REDEEM CODE
              </div>
              <div className="font-display" style={{ fontSize: 24, color: '#ffffff', letterSpacing: 2, marginTop: 2 }}>
                {goldCoinCode}
              </div>
            </div>
            <div className="mz-stagger-4" style={{ fontSize: 12, fontWeight: 700, color: '#fef9c3', fontFamily: 'Nunito, sans-serif', lineHeight: 1.35 }}>
              Show this at the Mouzy counter to redeem your gift!
            </div>
            <button className="mz-btn mz-btn-yellow mz-btn-lg mz-stagger-5" onClick={() => setCoinModal(false)}>
              AWESOME!
            </button>
          </div>
        </div>
      )}

      {qrOpen && (
        <div
          onClick={() => setQrOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 330,
              borderRadius: 18,
              overflow: 'hidden',
              background: '#000',
              boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            }}
          >
            {/* Green Header */}
            <div style={{
              background: '#1B6B2F',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 800, fontSize: 13, letterSpacing: '0.04em' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span>SCANNING...</span>
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </div>

            {/* Camera Viewport */}
            <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', background: '#000', overflow: 'hidden' }}>
              <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                <div style={{
                  width: '68%',
                  height: '68%',
                  borderRadius: 18,
                  border: '2px solid #FFE600',
                  boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
                }} />
              </div>
              {qrError && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 20,
                  textAlign: 'center',
                  color: '#fecaca',
                  fontSize: 12,
                  fontWeight: 700,
                  background: 'rgba(0,0,0,0.75)',
                }}>
                  {qrError}
                </div>
              )}
            </div>

            {/* Dark Footer */}
            <div style={{
              background: '#141414',
              padding: '12px 14px',
              textAlign: 'center',
              color: '#9ca3af',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}>
              ALIGN THE QR CODE WITHIN THE FRAME
            </div>
          </div>
        </div>
      )}

      {unredeemedCoupons.length > 0 && (
        <button
          type="button"
          onClick={() => setShowCoupons(true)}
          aria-label="Active Rewards"
          className="mz-coupon-fab"
          style={{
            position: 'fixed',
            bottom: 18,
            right: 18,
            zIndex: 900,
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#FFE600',
            border: '3px solid #1B6B2F',
            boxShadow: '0 5px 0 #145323, 0 10px 24px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1B6B2F" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
            <path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" />
          </svg>
          <span style={{
            position: 'absolute',
            top: -4,
            right: -4,
            minWidth: 22,
            height: 22,
            borderRadius: 999,
            background: '#ef4444',
            color: '#fff',
            border: '2px solid #fff',
            fontSize: 11,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 5px',
          }}>
            {unredeemedCoupons.length}
          </span>
        </button>
      )}

      {showCoupons && (
        <div
          className="coupon-list-overlay"
          onClick={() => setShowCoupons(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="coupon-list-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 360,
              maxHeight: '82dvh',
              background: '#fff',
              borderRadius: 22,
              border: '3px solid #1B6B2F',
              boxShadow: '0 6px 0 #145323, 0 24px 50px rgba(0,0,0,0.4)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              padding: '18px 18px 16px',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div style={{ display: 'inline-flex', color: '#1B6B2F', marginBottom: 4 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                  <path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" />
                </svg>
              </div>
              <div className="font-display" style={{ fontSize: 22, color: '#1B6B2F', lineHeight: 1.1 }}>
                ACTIVE REWARDS
              </div>
            </div>

            <div className="modal-scroll" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
              {unredeemedCoupons.map((c, idx) => (
                <div key={c.couponCode || idx} style={{
                  background: '#f0fdf4',
                  border: '1.5px solid #d1fae5',
                  borderRadius: 14,
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#1B6B2F', textTransform: 'uppercase' }}>{c.rewardLabel}</div>
                    <div className="font-display" style={{ fontSize: 22, color: '#1B6B2F', marginTop: 2, letterSpacing: '0.03em' }}>
                      {c.couponCode}
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 600 }}>
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', fontSize: 11, color: '#4b5563', fontWeight: 600, marginBottom: 12 }}>
              Show this coupon at <strong style={{ color: '#111827' }}>Mouzy</strong> Outlet to redeem
            </div>

            <button type="button" className="mz-btn mz-btn-green mz-btn-lg" style={{ width: '100%' }} onClick={() => setShowCoupons(false)}>
              CLOSE
            </button>
          </div>
        </div>
      )}

      {showDailyWinModal && dailyWin && (
        <div
          onClick={() => setShowDailyWinModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 360,
              background: '#fff',
              borderRadius: 22,
              border: '3px solid #1B6B2F',
              boxShadow: '0 6px 0 #145323, 0 24px 50px rgba(0,0,0,0.4)',
              padding: '20px 18px 16px',
              textAlign: 'center',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 4 }}>🏆</div>
            <div className="font-display" style={{ fontSize: 20, color: '#1B6B2F', lineHeight: 1.1 }}>
              DAILY TOPPER #{dailyWin.rank}
            </div>
            <div style={{ fontSize: 12, color: '#4b5563', fontWeight: 600, marginTop: 4 }}>
              {dailyWin.outletName} · {dailyWin.date}
            </div>

            <div
              onClick={() => { navigator.clipboard?.writeText?.(dailyWin.winId); }}
              title="Tap to copy"
              style={{
                margin: '14px 0',
                padding: '12px 14px',
                borderRadius: 14,
                background: '#FFE600',
                border: '2px dashed #1B6B2F',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 800, color: '#145323', letterSpacing: '0.06em' }}>WIN CODE (TAP TO COPY)</div>
              <div className="font-display" style={{ fontSize: 24, color: '#1B6B2F', marginTop: 2, letterSpacing: '0.04em' }}>
                {dailyWin.winId}
              </div>
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 10 }}>
              Daily High Score: <span style={{ color: '#1B6B2F' }}>{Number(dailyWin.dailyHighScore ?? 0).toLocaleString()}</span>
            </div>

            {dailyWin.redeemed ? (
              <div style={{ padding: '8px 12px', borderRadius: 10, background: '#e5e7eb', color: '#4b5563', fontSize: 12, fontWeight: 800, marginBottom: 12 }}>
                REDEEMED
              </div>
            ) : (
              <div style={{ fontSize: 11, color: '#4b5563', fontWeight: 600, marginBottom: 14, lineHeight: 1.4 }}>
                Show this code at <strong>{dailyWin.outletName}</strong> counter to claim your reward
              </div>
            )}

            <button type="button" className="mz-btn mz-btn-green mz-btn-lg" style={{ width: '100%' }} onClick={() => setShowDailyWinModal(false)}>
              CLOSE
            </button>
          </div>
        </div>
      )}

      {showFeedback && (
        <div
          className="feedback-modal-overlay"
          onClick={() => !submittingReview && setShowFeedback(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="feedback-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 380,
              background: '#fff',
              borderRadius: 22,
              padding: '22px 20px',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <button
              type="button"
              onClick={() => !submittingReview && setShowFeedback(false)}
              aria-label="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                background: 'none',
                border: 'none',
                color: '#6b7280',
                fontSize: 18,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800, color: '#1B6B2F', textAlign: 'center' }}>
              How was your experience?
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: 12, color: '#6b7280', textAlign: 'center', lineHeight: 1.4 }}>
              We'd love to hear your thoughts and any improvements you need!
            </p>

            {/* 1-5 Star Rating */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => { setRating(star); setFeedbackError(''); }}
                    style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer' }}
                    aria-label={`${star} star`}
                  >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill={active ? '#FFE600' : '#e5e7eb'} stroke={active ? '#D97706' : '#cbd5e1'} strokeWidth="1.6">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                );
              })}
            </div>

            {feedbackError && (
              <div style={{ textAlign: 'center', color: '#dc2626', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
                {feedbackError}
              </div>
            )}

            <textarea
              rows={3}
              placeholder="Tell us what you loved or what we can do better..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                borderRadius: 12,
                border: '1.5px solid #e5e7eb',
                padding: '10px 12px',
                fontSize: 13,
                outline: 'none',
                resize: 'none',
                marginBottom: 14,
                fontFamily: 'inherit',
              }}
            />

            <button
              type="button"
              disabled={submittingReview}
              className="mz-btn mz-btn-green mz-btn-lg"
              style={{ width: '100%', opacity: submittingReview ? 0.6 : 1 }}
              onClick={async () => {
                if (rating === 0) {
                  setFeedbackError('Please select a star rating.');
                  return;
                }
                setSubmittingReview(true);
                try {
                  let local = {};
                  try { local = JSON.parse(localStorage.getItem('mouzy_player') || '{}'); } catch { /* ignore */ }
                  const gamesPlayed = Number(localStorage.getItem('games_played') || 0);
                  await submitReviewApi({
                    playerId: playerPhone || local.phone || '',
                    playerName: playerName || local.name || 'PLAYER',
                    outlet: local.homeOutlet || local.homeOutletId || '',
                    rating,
                    feedback: feedbackText.trim(),
                    gamesPlayed,
                  });
                  localStorage.setItem('feedbackSubmitted', 'true');
                  setShowFeedback(false);
                  setRating(0);
                  setFeedbackText('');
                  Swal.fire({
                    title: 'Thank You!',
                    text: 'Your feedback has been submitted.',
                    icon: 'success',
                    confirmButtonColor: '#1A6B1A',
                  });
                } catch (err) {
                  setFeedbackError(err.message || 'Could not submit feedback.');
                } finally {
                  setSubmittingReview(false);
                }
              }}
            >
              {submittingReview ? 'SUBMITTING...' : 'SUBMIT FEEDBACK'}
            </button>
          </div>
        </div>
      )}

      {showTokenRules && (
        <div
          onClick={() => setShowTokenRules(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 400,
              background: '#fff',
              borderRadius: 20,
              padding: '22px 20px',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <button
              type="button"
              onClick={() => setShowTokenRules(false)}
              aria-label="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                background: 'none',
                border: 'none',
                color: '#6b7280',
                fontSize: 18,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1B6B2F', fontSize: 20, fontWeight: 700, marginBottom: 14 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <span>Token Rules</span>
            </div>

            <ul style={{ margin: '0 0 18px', paddingLeft: 18, fontSize: 15, color: '#4b5563', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <strong style={{ color: '#111827' }}>Personal Token:</strong> This token links to your account once you start playing, making it exclusively yours to enjoy!
              </li>
              <li>
                <strong style={{ color: '#111827' }}>Play Today:</strong> Be sure to use all your lives today! Tokens automatically expire at midnight (11:59 PM) on the day you first use them.
              </li>
            </ul>

            <button
              type="button"
              className="mz-btn mz-btn-green mz-btn-lg"
              style={{ width: '100%' }}
              onClick={() => setShowTokenRules(false)}
            >
              GOT IT
            </button>
          </div>
        </div>
      )}

      {showPrivacy && (
        <div
          className="coupon-list-overlay"
          onClick={() => setShowPrivacy(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="coupon-list-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 480,
              maxHeight: '85dvh',
              background: '#fff',
              borderRadius: 20,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <div className="modal-header" style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1A6B1A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#1A6B1A' }}>PRIVACY POLICY</h3>
            </div>

          <div className="modal-scroll" style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>1. Data We Collect</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                We collect your Name, Phone number (used as your unique identifier), Game scores &amp; play history, and Device/session info for anti-cheat protection. We do <strong>not</strong> collect passwords, payment details, email addresses, or location data.
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>2. How We Use Your Data</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                Your data is used solely to operate the Mouzy loyalty programme — including leaderboards, points tracking, reward redemptions, and phone verification. We never sell your data or use it for third-party advertising.
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>3. Phone Number &amp; Identity</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                Your phone number acts as your unique profile identifier across all Mouzy outlets so your points and rewards stay linked to your account.
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>4. Data Storage &amp; Security</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                All data is stored securely on <strong>DigitalOcean</strong> cloud servers with encrypted data at rest and in transit (SSL/TLS), role-based access control, and automatic backups.
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>5. Data Sharing</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                We do <strong>not</strong> sell, rent, or share your personal data with any third parties, except our cloud infrastructure provider (DigitalOcean) or legal obligations. Your phone number is never displayed publicly.
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#1A6B1A' }}>6. Data Retention</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
                Your data is retained for as long as you have an active profile in the loyalty programme. Upon deletion request, all associated scores, points, and personal information will be permanently erased within 30 days. You can delete your account from{' '}
                <button
                  type="button"
                  onClick={() => {
                    setShowPrivacy(false);
                    openProfile();
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#dc2626',
                    fontWeight: 800,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  here
                </button>
                .
              </p>
            </div>
          </div>

          <div style={{ padding: '12px 20px 16px', borderTop: '1px solid #e5e7eb' }}>
            <button
              type="button"
              className="close-coupon-btn mz-btn mz-btn-yellow mz-btn-lg"
              style={{ width: '100%' }}
              onClick={() => setShowPrivacy(false)}
            >
              I UNDERSTAND
            </button>
          </div>
        </div>
        </div>
      )
      }

      {
        showProfile && (
          <div
            onClick={() => setShowProfile(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 380,
                background: '#fff',
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
                fontFamily: "'Luckiest Guy', cursive",
                fontWeight: 400,
                letterSpacing: '0.03em',
              }}
            >
              {/* Game-style Green Header with Zuzy Head */}
              <div style={{
                background: 'linear-gradient(135deg, #1B6B2F 0%, #145323 100%)',
                padding: '22px 20px 18px',
                textAlign: 'center',
                position: 'relative',
              }}>
                <button
                  type="button"
                  onClick={() => setShowProfile(false)}
                  aria-label="Close"
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(255,255,255,0.18)',
                    color: '#fff',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
                <div style={{
                  width: 78,
                  height: 78,
                  margin: '0 auto 10px',
                  borderRadius: '50%',
                  background: '#FFE600',
                  border: '3px solid #fff',
                  padding: 4,
                  boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}>
                  <img src="/images/head.webp" alt="Zuzy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div className="font-display" style={{ color: '#fff', fontSize: 22, lineHeight: 1.1 }}>
                  {profileData?.name || playerName || 'PLAYER'}
                </div>
                <div style={{ color: '#FFE600', fontSize: 12, fontWeight: 200, marginTop: 4 }}>
                  {profileLoading ? 'Syncing profile...' : (profileData?.phone || '—')}
                </div>
              </div>

              {/* Profile Details */}
              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
                    border: '1.5px solid #FDE68A',
                    borderRadius: 14,
                    padding: '10px 12px',
                  }}>
                    <div style={{ fontSize: 10, fontWeight: 200, color: '#92400E', textTransform: 'uppercase' }}>Best Score</div>
                    <div style={{ fontFamily: "'Luckiest Guy', cursive", fontWeight: 400, fontSize: 22, color: '#1B6B2F', marginTop: 2, letterSpacing: '0.03em' }}>
                      {Number(profileData?.highScore ?? best ?? 0).toLocaleString()}
                    </div>
                  </div>
                  <div style={{
                    background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                    border: '1.5px solid #BBF7D0',
                    borderRadius: 14,
                    padding: '10px 12px',
                  }}>
                    <div style={{ fontSize: 10, fontWeight: 200, color: '#166534', textTransform: 'uppercase' }}>Total Points</div>
                    <div style={{ fontFamily: "'Luckiest Guy', cursive", fontWeight: 400, fontSize: 22, color: '#1B6B2F', marginTop: 2, letterSpacing: '0.03em' }}>
                      {Number(profileData?.totalScore ?? totalPoints ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 12, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ color: '#6b7280', fontWeight: 200 }}>Home Outlet</span>
                    <span style={{ color: '#111827', fontWeight: 200, textAlign: 'right' }}>
                      {profileData?.homeOutlet || profileData?.homeOutletId || '—'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ color: '#6b7280', fontWeight: 200 }}>Account Created</span>
                    <span style={{ color: '#111827', fontWeight: 200 }}>
                      {profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : '—'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ color: '#6b7280', fontWeight: 200 }}>Total Games</span>
                    <span style={{ color: '#111827', fontWeight: 200 }}>
                      {Number(profileData?.totalGames ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    className="mz-btn mz-btn-yellow mz-btn-lg"
                    style={{ width: '100%' }}
                    onClick={() => setShowProfile(false)}
                  >
                    CLOSE
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: '1.5px solid #fecaca',
                      background: '#fef2f2',
                      color: '#dc2626',
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                      letterSpacing: '0.03em',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                    <span>DELETE MY ACCOUNT</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
