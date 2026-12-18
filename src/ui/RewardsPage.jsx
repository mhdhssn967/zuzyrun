import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useGame } from '../store/useGame';
import { fetchCampaignWinnersApi, fetchMyCouponsApi, redeemRewardApi } from '../api/mouzy';

const TIERS = [
  { id: 'd5', title: '5%- DISCOUNT', cost: 2500 },
  { id: 'd10', title: '10%- DISCOUNT', cost: 5000 },
  { id: 'd20', title: '20%- DISCOUNT', cost: 10000 },
  { id: 'avil-norm', title: '1 NORMAL AVILMILK', cost: 20000 },
  { id: 'avil-boost', title: '1 BOOST AVILMILK', cost: 30000 },
  { id: 'avil-spec', title: '1 SPECIAL AVILMILK', cost: 40000 },
  { id: 'avil-butter', title: 'BUTTERSCOTCH AVILMILK', cost: 50000 },
  { id: 'avil-dates', title: 'DATES AVILMILK', cost: 60000 },
  { id: 'avil-fruit-nuts', title: 'FRUIT NUTS AVILMILK', cost: 70000 },
  { id: 'avil-royal', title: 'ROYAL AVILMILK', cost: 80000 },
  { id: 'avil-malgoa', title: 'MALGOA AVILMILK', cost: 90000 },
  { id: 'avil-dry-fruit', title: 'DRY FRUIT AVILMILK', cost: 100000 },
];

export default function RewardsPage() {
  const { totalPoints, playerPhone, playerId, coupons, setCoupons, setTotalPoints, setScreen } = useGame();
  const [tab, setTab] = useState('rewards');
  const [redeemingId, setRedeemingId] = useState(null);
  const [campaignWinners, setCampaignWinners] = useState([]);

  useEffect(() => {
    if (tab === 'campaign') {
      fetchCampaignWinnersApi()
        .then((res) => setCampaignWinners(Array.isArray(res?.winners) ? res.winners : []))
        .catch(() => setCampaignWinners([]));
    }
  }, [tab]);

  useEffect(() => {
    if (!playerPhone) return;
    fetchMyCouponsApi(playerPhone)
      .then((res) => {
        const list = Array.isArray(res?.coupons) ? res.coupons : Array.isArray(res) ? res : [];
        setCoupons(list);
      })
      .catch(() => {});
  }, [playerPhone, setCoupons]);

  const handleRedeem = async (t) => {
    const afterPoints = Math.max(0, totalPoints - t.cost);
    const confirm = await Swal.fire({
      title: 'Redeem Reward?',
      html: `
        <div style="font-size:14px;color:#4b5563;margin-bottom:10px;">
          Your total score will be reduced by <strong>${t.cost.toLocaleString()}</strong> points to redeem <strong>${t.title}</strong>.
        </div>
        <div style="font-size:18px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;">
          <span style="color:#1B6B2F;">${totalPoints.toLocaleString()}</span>
          <span style="color:#6b7280;">→</span>
          <span style="color:#dc2626;">${afterPoints.toLocaleString()}</span>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1B6B2F',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Redeem!',
    });
    if (!confirm.isConfirmed) return;
    setRedeemingId(t.id);
    try {
      const res = await redeemRewardApi({
        phone: playerPhone,
        playerId,
        rewardId: t.id,
        rewardLabel: t.title,
        points: t.cost,
      });
      const nextPoints = typeof res.totalScore === 'number' ? res.totalScore : Math.max(0, totalPoints - t.cost);
      setTotalPoints(nextPoints);
      const newCoupon = res.coupon || {
        couponCode: res.couponCode,
        rewardLabel: t.title,
        pointsRequired: t.cost,
        redeemed: false,
        createdAt: new Date().toISOString(),
      };
      setCoupons([newCoupon, ...coupons]);
      await Swal.fire({
        title: 'Redeemed!',
        html: `Your coupon code is <strong style="font-size:20px;color:#1B6B2F">${newCoupon.couponCode}</strong><br/><span style="font-size:12px;color:#6b7280">Show this at the Mouzy counter.</span>`,
        icon: 'success',
        confirmButtonColor: '#1B6B2F',
      });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not redeem reward.', icon: 'error' });
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <div className="mz-page-bg">
      <div className="mz-page-card">
        <div className="mz-page-header">
          <button className="mz-back-btn" onClick={() => setScreen('home')} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <div style={{ textAlign: 'center' }}>
            <div className="font-display" style={{ fontSize: 22, lineHeight: 1 }}>MOUZY REWARDS</div>
            <div style={{ fontSize: 11, color: '#d8f3d4', marginTop: 2 }}>Unlock delicious surprises!</div>
          </div>
          <div style={{ color: '#FEF301', display: 'flex', alignItems: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8v13" />
              <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
              <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
            </svg>
          </div>
        </div>

        <div style={{ padding: '14px 16px', textAlign: 'center', borderBottom: '1.5px solid var(--mz-border)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--mz-muted)', letterSpacing: '0.05em', fontFamily: 'Nunito, sans-serif' }}>YOUR TOTAL POINTS</div>
          <div className="font-display" style={{ fontSize: 30, color: 'var(--mz-green)', marginTop: 2, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#FFE500" stroke="#D4A800" strokeWidth="1.8">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span>{totalPoints.toLocaleString()}</span>
          </div>
        </div>

        <div className="mz-tabs">
          <button className={`mz-tab ${tab === 'rewards' ? 'active' : ''}`} onClick={() => setTab('rewards')} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1z" /></svg>
            <span>REWARDS</span>
          </button>
          <button className={`mz-tab ${tab === 'campaign' ? 'active' : ''}`} onClick={() => setTab('campaign')} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></svg>
            <span>CAMPAIGN</span>
          </button>
        </div>

        <div className="mz-scroll">
          {tab === 'rewards' && TIERS.map((t) => {
            const unlocked = totalPoints >= t.cost;
            const pct = Math.min(100, Math.round((totalPoints / t.cost) * 100));
            return (
              <div key={t.id} style={{
                background: unlocked ? '#f2fbf0' : '#ffffff',
                border: `1.5px solid ${unlocked ? '#8ed081' : '#e5ede2'}`,
                borderRadius: 16,
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 10,
                      background: unlocked ? '#e1f5dd' : '#f4f6f3',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                    }}>
                      {unlocked ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1A6B1A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8aa085" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--mz-text-dark)' }}>{t.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--mz-muted)', fontWeight: 600 }}>{t.cost.toLocaleString()} Points</div>
                    </div>
                  </div>
                  {unlocked && (
                    <button
                      className="mz-btn mz-btn-green mz-btn-sm"
                      disabled={redeemingId === t.id}
                      onClick={() => handleRedeem(t)}
                      style={{ opacity: redeemingId === t.id ? 0.6 : 1 }}
                    >
                      {redeemingId === t.id ? '...' : 'REDEEM'}
                    </button>
                  )}
                </div>
                {!unlocked && (
                  <div style={{ height: 6, borderRadius: 999, background: '#edf2eb', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: '#28a745', borderRadius: 999 }} />
                  </div>
                )}
              </div>
            );
          })}

          {tab === 'rewards' && coupons.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--mz-muted)', letterSpacing: '0.05em' }}>YOUR COUPONS</div>
              {coupons.map((c, idx) => (
                <div key={c.couponCode || idx} style={{
                  background: c.redeemed ? '#f3f4f6' : '#f0fdf4',
                  border: `1.5px solid ${c.redeemed ? '#e5e7eb' : '#bbf7d0'}`,
                  borderRadius: 12,
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#111827' }}>{c.rewardLabel}</div>
                    <div style={{ fontSize: 10, color: '#6b7280' }}>{c.redeemed ? 'Used at counter' : 'Active — show at counter'}</div>
                  </div>
                  <div className="h-card-code font-display" style={{
                    background: c.redeemed ? '#e5e7eb' : '#FFE600',
                    color: '#1B6B2F',
                    padding: '4px 10px',
                    borderRadius: 8,
                    fontSize: 13,
                  }}>
                    {c.couponCode}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab !== 'rewards' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{
                background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                border: '1.5px solid #fde68a',
                borderRadius: 16,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}>
                <img src="/images/coin.webp" alt="Gold Coin" style={{ width: 42, height: 42, objectFit: 'contain', flexShrink: 0 }} />
                <div>
                  <div className="font-display" style={{ fontSize: 16, color: '#1B6B2F', lineHeight: 1.1 }}>
                    CHRISTMAS CAMPAIGN
                  </div>
                  <div style={{ fontSize: 11, color: '#78350f', fontWeight: 600, marginTop: 4, lineHeight: 1.4 }}>
                    From Dec 17–27, one lucky player each day will spot the Golden Coin in-game at Mouzy and win a real Gold Coin! 🪙🏆
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--mz-muted)', letterSpacing: '0.05em', marginTop: 2 }}>
                GOLD COIN WINNERS
              </div>

              {campaignWinners.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--mz-muted)', fontSize: 13, fontWeight: 600 }}>
                  No winners yet — be the first to spot the Gold Coin!
                </div>
              ) : (
                campaignWinners.map((w, idx) => (
                  <div key={w.couponCode || w.date || idx} style={{
                    background: '#f0fdf4',
                    border: '1.5px solid #bbf7d0',
                    borderRadius: 14,
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#111827' }}>{w.playerName || w.claimed_by_name || 'WINNER'}</div>
                      <div style={{ fontSize: 11, color: '#4b5563', fontWeight: 600 }}>{w.outletName || w.outlet_name || w.outletId}</div>
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#1B6B2F', background: '#FFE600', padding: '4px 10px', borderRadius: 8 }}>
                      {w.date}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div style={{ padding: '10px 16px 14px', borderTop: '1.5px solid var(--mz-border)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--mz-muted)' }}>REDEEM POINTS AT THE COUNTER!</div>
          <button className="mz-btn mz-btn-yellow mz-btn-lg" onClick={() => setScreen('home')}>
            BACK TO HOME
          </button>
        </div>
      </div>
    </div>
  );
}
