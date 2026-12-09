import { useState } from 'react';
import { useGame } from '../store/useGame';

const ROWS = [
  { rank: 1, name: 'RAIHAN', best: 840, total: '200,774', bg: '#fff8db', badge: '#f5b400' },
  { rank: 2, name: 'PRASANTH', best: 446, total: '14,187', bg: '#f2f4f7', badge: '#b4bcc4' },
  { rank: 3, name: 'KAJA H', best: 292, total: '311', bg: '#fde8df', badge: '#b86b35' },
  { rank: 4, name: 'SOORYA', best: 270, total: '586', bg: '#ffffff', badge: '#e8f2e6' },
  { rank: 5, name: 'JASMINE', best: 249, total: '556', bg: '#ffffff', badge: '#e8f2e6' },
  { rank: 6, name: 'SUBITH', best: 238, total: '238', bg: '#ffffff', badge: '#e8f2e6' },
];

export default function LeaderboardPage() {
  const { playerName, globalRank, best, setScreen } = useGame();
  const [tab, setTab] = useState('outlet');

  return (
    <div className="mz-page-bg">
      <div className="mz-page-card">
        <div className="mz-page-header">
          <button className="mz-back-btn" onClick={() => setScreen('home')}>←</button>
          <div style={{ textAlign: 'center' }}>
            <div className="font-display" style={{ fontSize: 22, lineHeight: 1 }}>TODAY'S RANK</div>
            <div style={{ fontSize: 10, color: '#ffe838', fontWeight: 700, marginTop: 3, display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'Nunito, sans-serif' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <span>PALAKKAD TOWN - DAILY</span>
            </div>
          </div>
          <div style={{ color: '#FEF301', display: 'flex', alignItems: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
        </div>

        <div className="mz-tabs" style={{ padding: 0, gap: 0 }}>
          <button className={`mz-tab ${tab === 'global' ? 'active' : ''}`} style={{ borderRadius: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => setTab('global')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
            <span>GLOBAL</span>
          </button>
          <button className={`mz-tab ${tab === 'outlet' ? 'active' : ''}`} style={{ borderRadius: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => setTab('outlet')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            <span>MY OUTLET</span>
          </button>
        </div>

        <div style={{ background: 'var(--mz-green)', color: '#ffffff', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="font-display" style={{ background: 'var(--mz-yellow)', color: 'var(--mz-text-dark)', padding: '6px 10px', borderRadius: 10, fontSize: 14 }}>
              #---
            </div>
            <div>
              <div style={{ fontSize: 10, opacity: 0.85, fontWeight: 700 }}>YOUR DAILY RANK</div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{playerName}</div>
              <div style={{ fontSize: 10, color: '#ffe838', fontWeight: 700 }}>GLOBAL: #{globalRank} &nbsp; DAILY BEST: {best}</div>
            </div>
          </div>
          <div style={{ fontSize: 22 }}>🏃</div>
        </div>

        {/* Top 3 Podium */}
        <div style={{ background: '#fdfbe6', padding: '12px 14px 0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'end', gap: 8, borderBottom: '1.5px solid var(--mz-border)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18 }}>🥈</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--mz-text-dark)' }}>PRASANTH</div>
            <div className="font-display" style={{ fontSize: 13, color: 'var(--mz-text-dark)' }}>446</div>
            <div style={{ height: 18, background: '#c9d1d9', borderTopLeftRadius: 6, borderTopRightRadius: 6, marginTop: 4 }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20 }}>🥇</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--mz-text-dark)' }}>RAIHAN</div>
            <div className="font-display" style={{ fontSize: 14, color: 'var(--mz-text-dark)' }}>840</div>
            <div style={{ height: 28, background: '#f5b400', borderTopLeftRadius: 6, borderTopRightRadius: 6, marginTop: 4 }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18 }}>🥉</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--mz-text-dark)' }}>KAJA H</div>
            <div className="font-display" style={{ fontSize: 13, color: 'var(--mz-text-dark)' }}>292</div>
            <div style={{ height: 12, background: '#b88565', borderTopLeftRadius: 6, borderTopRightRadius: 6, marginTop: 4 }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 16px', fontSize: 10, fontWeight: 700, color: 'var(--mz-muted)', borderBottom: '1px solid var(--mz-border)' }}>
          <span># &nbsp;&nbsp; NAME</span>
          <span>BEST &nbsp;&nbsp;&nbsp;&nbsp; TOTAL</span>
        </div>

        <div className="mz-scroll">
          {ROWS.map((r) => (
            <div key={r.rank} style={{
              background: r.bg,
              border: '1.5px solid #e4efe0',
              borderRadius: 14,
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="font-display" style={{
                  width: 30, height: 30, borderRadius: 8, background: r.badge,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, color: 'var(--mz-text-dark)',
                }}>
                  {r.rank}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--mz-text-dark)' }}>{r.name}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#3b8c47' }}>{r.best}</span>
                <span className="font-display" style={{ fontSize: 14, color: 'var(--mz-text-dark)', minWidth: 54, textAlign: 'right' }}>{r.total}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '10px 14px 14px', borderTop: '1.5px solid var(--mz-border)' }}>
          <button className="mz-btn mz-btn-yellow mz-btn-lg" onClick={() => setScreen('home')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>BACK TO HOME</span>
          </button>
        </div>
      </div>
    </div>
  );
}
