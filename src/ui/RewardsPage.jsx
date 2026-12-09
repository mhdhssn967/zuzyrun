import { useState } from 'react';
import { useGame } from '../store/useGame';

const TIERS = [
  { id: 'd5', title: '5%- DISCOUNT', cost: 2500 },
  { id: 'd10', title: '10%- DISCOUNT', cost: 5000 },
  { id: 'd20', title: '20%- DISCOUNT', cost: 10000 },
  { id: 'avil-norm', title: '1 NORMAL AVILMILK', cost: 20000 },
  { id: 'avil-boost', title: '1 BOOST AVILMILK', cost: 30000 },
  { id: 'avil-spec', title: '1 SPECIAL AVILMILK', cost: 40000 },
];

export default function RewardsPage() {
  const { totalPoints, redeemed, redeemReward, setScreen } = useGame();
  const [tab, setTab] = useState('rewards');

  return (
    <div className="mz-page-bg">
      <div className="mz-page-card">
        <div className="mz-page-header">
          <button className="mz-back-btn" onClick={() => setScreen('home')}>←</button>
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
          <button className={`mz-tab ${tab === 'toppers' ? 'active' : ''}`} onClick={() => setTab('toppers')} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
            <span>TOPPERS</span>
          </button>
          <button className={`mz-tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} aria-label="History">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          </button>
        </div>

        <div className="mz-scroll">
          {tab === 'rewards' && TIERS.map((t) => {
            const unlocked = totalPoints >= t.cost;
            const isRedeemed = redeemed.includes(t.id);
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
                      disabled={isRedeemed}
                      onClick={() => redeemReward(t.id, t.cost)}
                      style={{ opacity: isRedeemed ? 0.6 : 1 }}
                    >
                      {isRedeemed ? 'CLAIMED' : 'REDEEM'}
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

          {tab !== 'rewards' && (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--mz-muted)', fontSize: 14, fontWeight: 600 }}>
              {tab === 'toppers' ? 'Toppers rewards refresh weekly!' : (redeemed.length ? `Redeemed ${redeemed.length} reward(s).` : 'No redeemed rewards yet.')}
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
