import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame';
import { fetchLeaderboardApi, fetchSuperAdminOutletsApi } from '../api/mouzy';

const ROWS = [
  { rank: 1, name: 'RAIHAN', best: 840, total: '200,774', bg: '#fff8db', badge: '#f5b400' },
  { rank: 2, name: 'PRASANTH', best: 446, total: '14,187', bg: '#f2f4f7', badge: '#b4bcc4' },
  { rank: 3, name: 'KAJA H', best: 292, total: '311', bg: '#fde8df', badge: '#b86b35' },
  { rank: 4, name: 'SOORYA', best: 270, total: '586', bg: '#ffffff', badge: '#e8f2e6' },
  { rank: 5, name: 'JASMINE', best: 249, total: '556', bg: '#ffffff', badge: '#e8f2e6' },
  { rank: 6, name: 'SUBITH', best: 238, total: '238', bg: '#ffffff', badge: '#e8f2e6' },
];

export default function LeaderboardPage() {
  const { playerName, playerPhone, globalRank, totalPoints, homeOutletId, setScreen } = useGame();
  const [myGlobalRank, setMyGlobalRank] = useState(null);
  const [myOutletRank, setMyOutletRank] = useState(null);
  const playerLocal = (() => {
    try { return JSON.parse(localStorage.getItem('mouzy_player') || '{}'); } catch { return {}; }
  })();
  const outletId = homeOutletId || playerLocal?.homeOutletId || '';
  const [outletName, setOutletName] = useState(playerLocal?.homeOutlet || 'MY OUTLET');

  useEffect(() => {
    if (playerLocal?.homeOutlet || !outletId) return;
    fetchSuperAdminOutletsApi()
      .then((res) => {
        const list = Array.isArray(res?.outlets) ? res.outlets : Array.isArray(res) ? res : [];
        const match = list.find((o) => (o.uniqueId || o.id) === outletId);
        if (match?.name) setOutletName(match.name);
      })
      .catch(() => {});
  }, [outletId]);
  const [tab, setTab] = useState('global');
  const [sortBy, setSortBy] = useState('totalScore');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchLeaderboardApi({ scope: tab, outletId, limit: 50, sortBy, phone: playerPhone || playerLocal?.phone })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data?.leaderboard) ? data.leaderboard : Array.isArray(data?.players) ? data.players : Array.isArray(data) ? data : [];
        const sorted = [...list].sort((a, b) => Number(b[sortBy] ?? 0) - Number(a[sortBy] ?? 0)).slice(0, 50);
        setRows(sorted);
        if (typeof data?.myGlobalRank === 'number') {
          setMyGlobalRank(data.myGlobalRank);
          useGame.setState({ globalRank: data.myGlobalRank });
        } else if (tab === 'global' && typeof data?.myRank === 'number') {
          setMyGlobalRank(data.myRank);
          useGame.setState({ globalRank: data.myRank });
        }
        if (typeof data?.myOutletRank === 'number') {
          setMyOutletRank(data.myOutletRank);
        } else if (tab === 'outlet' && typeof data?.myRank === 'number') {
          setMyOutletRank(data.myRank);
        }
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [tab, outletId, sortBy]);

  return (
    <div className="mz-page-bg">
      <div className="mz-page-card">
        <div className="mz-page-header">
          <button className="mz-back-btn" onClick={() => setScreen('home')} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <div style={{ textAlign: 'center' }}>
            <div className="font-display" style={{ fontSize: 22, lineHeight: 1 }}>LEADERBOARD</div>
            <div style={{ fontSize: 10, color: '#ffe838', fontWeight: 700, marginTop: 3, display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'Nunito, sans-serif' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <span>{tab === 'global' ? 'GLOBAL TOP 50 · TOTAL SCORE' : `${outletName.toUpperCase()} · TOP 50`}</span>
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
          <button
            className={`mz-tab ${tab === 'global' ? 'active' : ''}`}
            style={{
              borderRadius: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: tab === 'global' ? '#FFE600' : '#f3f4f6',
              color: tab === 'global' ? '#1B6B2F' : '#6b7280',
              fontWeight: tab === 'global' ? 800 : 600,
              borderBottom: tab === 'global' ? '3px solid #1B6B2F' : '3px solid transparent',
            }}
            onClick={() => setTab('global')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
            <span>GLOBAL</span>
          </button>
          <button
            className={`mz-tab ${tab === 'outlet' ? 'active' : ''}`}
            style={{
              borderRadius: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: tab === 'outlet' ? '#FFE600' : '#f3f4f6',
              color: tab === 'outlet' ? '#1B6B2F' : '#6b7280',
              fontWeight: tab === 'outlet' ? 800 : 600,
              borderBottom: tab === 'outlet' ? '3px solid #1B6B2F' : '3px solid transparent',
            }}
            onClick={() => setTab('outlet')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            <span>{outletName ? (outletName.length > 10 ? `${outletName.slice(0, 10).toUpperCase()}...` : outletName.toUpperCase()) : 'MY OUTLET'}</span>
          </button>
        </div>

        <div style={{ background: 'var(--mz-green)', color: '#ffffff', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="font-display" style={{ background: 'var(--mz-yellow)', color: 'var(--mz-text-dark)', padding: '6px 10px', borderRadius: 10, fontSize: 14 }}>
              #{tab === 'global' ? (myGlobalRank ?? globalRank ?? '---') : (myOutletRank ?? '---')}
            </div>
            <div>
              <div style={{ fontSize: 10, opacity: 0.85, fontWeight: 700 }}>YOUR {tab === 'global' ? 'GLOBAL' : 'OUTLET'} RANK</div>
              <div style={{ fontFamily: "'Luckiest Guy', cursive", fontWeight: 200, fontSize: 15, letterSpacing: '0.03em' }}>{playerName}</div>
              <div style={{ fontSize: 10, color: '#ffe838', fontWeight: 700 }}>
                GLOBAL: #{myGlobalRank ?? globalRank} &nbsp;·&nbsp; OUTLET: #{myOutletRank ?? '---'} &nbsp;·&nbsp; TOTAL: {Number(totalPoints || 0).toLocaleString()}
              </div>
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

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 16px', fontSize: 10, fontWeight: 700, color: 'var(--mz-muted)', borderBottom: '1px solid var(--mz-border)' }}>
          <span># &nbsp;&nbsp; NAME</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => setSortBy('highScore')}
              style={{
                minWidth: 58,
                textAlign: 'center',
                background: sortBy === 'highScore' ? '#1B6B2F' : '#f3f4f6',
                color: sortBy === 'highScore' ? '#FFE600' : '#4b5563',
                border: sortBy === 'highScore' ? '1.5px solid #1B6B2F' : '1.5px solid #d1d5db',
                borderRadius: 8,
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              BEST {sortBy === 'highScore' ? '▼' : ''}
            </button>
            <button
              type="button"
              onClick={() => setSortBy('totalScore')}
              style={{
                minWidth: 68,
                textAlign: 'center',
                background: sortBy === 'totalScore' ? '#1B6B2F' : '#f3f4f6',
                color: sortBy === 'totalScore' ? '#FFE600' : '#4b5563',
                border: sortBy === 'totalScore' ? '1.5px solid #1B6B2F' : '1.5px solid #d1d5db',
                borderRadius: 8,
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              TOTAL {sortBy === 'totalScore' ? '▼' : ''}
            </button>
          </div>
        </div>

        <div className="mz-scroll">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '24px 0', fontSize: 12, fontWeight: 700, color: 'var(--mz-muted)' }}>
              Loading leaderboard...
            </div>
          ) : rows.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', fontSize: 12, fontWeight: 700, color: 'var(--mz-muted)' }}>
              No players found yet.
            </div>
          ) : (
            rows.map((r, i) => {
              const rank = i + 1;
              const bg = rank === 1 ? '#fff8db' : rank === 2 ? '#f2f4f7' : rank === 3 ? '#fde8df' : '#ffffff';
              const badge = rank === 1 ? '#f5b400' : rank === 2 ? '#b4bcc4' : rank === 3 ? '#b86b35' : '#e8f2e6';
              return (
                <div key={r.id || r.phone || rank} style={{
                  background: bg,
                  border: '1.5px solid #e4efe0',
                  borderRadius: 14,
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="font-display" style={{
                      width: 30, height: 30, borderRadius: 8, background: badge,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, color: 'var(--mz-text-dark)',
                    }}>
                      {rank}
                    </div>
                    <div style={{ fontFamily: "'Luckiest Guy', cursive", fontWeight: 200, fontSize: 14, letterSpacing: '0.03em', color: 'var(--mz-text-dark)' }}>{r.name || 'PLAYER'}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#3b8c47', minWidth: 56, textAlign: 'right' }}>{Number(r.highScore ?? 0).toLocaleString()}</span>
                    <span className="font-display" style={{ fontSize: 14, color: 'var(--mz-text-dark)', minWidth: 74, textAlign: 'right' }}>{Number(r.totalScore ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              );
            })
          )}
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
