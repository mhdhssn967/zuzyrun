import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import {
  fetchCampaignWinnersApi,
  fetchSuperAdminCouponsApi,
  fetchSuperAdminPlayerHistory,
  fetchSuperAdminPlayers,
  fetchToppersHistoryApi,
  outletLoginApi,
  redeemCampaignWinnerApi,
  redeemTopperApi,
  verifySuperAdminCouponApi,
} from '../api/mouzy';

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'players', label: 'Players', icon: 'users' },
  { id: 'redeem', label: 'Redeem Points', icon: 'gift' },
];

function MenuIcon({ name }) {
  const p = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (name === 'grid') return <svg {...p}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>;
  if (name === 'users') return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></svg>;
  return <svg {...p}><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" /></svg>;
}

function StatIcon({ name }) {
  const p = { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (name === 'trophy') return <svg {...p}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>;
  if (name === 'star') return <svg {...p}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
  if (name === 'history') return <svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>;
  if (name === 'calendar') return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
  return <svg {...p}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
}

export default function OutletDashboard() {
  const [outletUser, setOutletUser] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('mouzy_outlet_admin') || 'null');
      return u && u.outletId ? u : null;
    } catch {
      return null;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('today');
  const [sortBy, setSortBy] = useState('highScore');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [players, setPlayers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [couponsList, setCouponsList] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponSearch, setCouponSearch] = useState('');
  const [couponTab, setCouponTab] = useState('active');
  const [campaignWinners, setCampaignWinners] = useState([]);
  const [toppersHistory, setToppersHistory] = useState([]);

  const loadPlayers = async (targetPage = page) => {
    if (!outletUser?.outletId) return;
    setLoading(true);
    try {
      const data = await fetchSuperAdminPlayers({
        scope,
        page: targetPage,
        limit: 50,
        search,
        sortBy,
        outlet: outletUser.outletId,
        date: dateFilter,
      });
      setPlayers(Array.isArray(data.players) ? data.players : []);
      setTotal(Number(data.total || 0));
      setTotalPages(Math.max(1, Number(data.totalPages || 1)));
    } catch {
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (outletUser && (tab === 'dashboard' || tab === 'players')) {
      loadPlayers(page);
    }
    if (outletUser && tab === 'redeem') {
      setCouponsLoading(true);
      fetchSuperAdminCouponsApi({ search: couponSearch })
        .then((res) => {
          const list = Array.isArray(res?.coupons) ? res.coupons : Array.isArray(res) ? res : [];
          setCouponsList(list);
        })
        .catch(() => setCouponsList([]))
        .finally(() => setCouponsLoading(false));
      fetchCampaignWinnersApi()
        .then((res) => {
          const all = Array.isArray(res?.winners) ? res.winners : [];
          setCampaignWinners(all.filter((w) => (w.outletId || w.outlet_id) === outletUser.outletId));
        })
        .catch(() => setCampaignWinners([]));
      fetchToppersHistoryApi(outletUser.outletId)
        .then((res) => setToppersHistory(Array.isArray(res?.history) ? res.history : []))
        .catch(() => setToppersHistory([]));
    }
  }, [outletUser, tab, scope, sortBy, dateFilter, page, search, couponSearch]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await outletLoginApi({ email: loginEmail.trim(), password: loginPassword });
      const user = res?.user || res;
      if (!user || !user.outletId) throw new Error('Invalid outlet admin credentials.');
      localStorage.setItem('mouzy_outlet_admin', JSON.stringify(user));
      setOutletUser(user);
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  const openPlayerModal = async (player) => {
    setSelectedPlayer(player);
    if (!player?.id && !player?.phone) return;
    setHistoryLoading(true);
    try {
      const data = await fetchSuperAdminPlayerHistory(player.id || player.phone);
      setSelectedPlayer((prev) => (prev ? { ...prev, ...data } : prev));
    } catch {
      // ignore
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleMarkCouponRedeemed = async (c) => {
    const confirm = await Swal.fire({
      title: 'Redeem Coupon?',
      text: `Mark ${c.couponCode} (${c.rewardLabel}) for ${c.playerName || c.phone} as redeemed?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1B6B2F',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Redeem!',
    });
    if (!confirm.isConfirmed) return;
    try {
      await verifySuperAdminCouponApi({ couponCode: c.couponCode });
      setCouponsList((prev) => prev.map((item) => (item.couponCode === c.couponCode ? { ...item, redeemed: true } : item)));
      Swal.fire({ title: 'Redeemed!', text: `${c.couponCode} marked as redeemed.`, icon: 'success', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not redeem coupon.', icon: 'error' });
    }
  };

  if (!outletUser) {
    return (
      <div className="min-h-screen w-screen bg-[#f9fafb] flex items-center justify-center p-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-white rounded-2xl border border-[#e5e7eb] shadow-lg overflow-hidden">
          <div className="bg-[#1B6B2F] px-6 py-5 flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-xl bg-[#FFE600] flex items-center justify-center p-1.5 shrink-0">
              <img src="/images/logo.webp" alt="Mouzy" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-extrabold text-base leading-tight">Mouzy Outlet</div>
              <div className="text-xs text-[#FFE600] font-semibold">Outlet Admin Sign In</div>
            </div>
          </div>
          <div className="p-6 flex flex-col gap-4">
            {loginError && (
              <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Outlet Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="outlet@mouzy.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
              />
            </div>
            <button type="submit" disabled={loginLoading} className="w-full py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-sm disabled:opacity-50">
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const activeItem = MENU.find((m) => m.id === tab) || MENU[0];
  const SidebarBody = () => (
    <div className="flex h-full w-60 flex-col bg-white border-r border-slate-200">
      <div className="bg-[#1B6B2F] text-white px-4 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#FFE600] flex items-center justify-center p-1 shrink-0">
          <img src="/images/logo.webp" alt="Mouzy" className="w-full h-full object-contain" />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm leading-tight truncate">{outletUser.outletName || outletUser.outletId}</div>
          <div className="text-[11px] opacity-80 truncate">{outletUser.outletId}</div>
        </div>
      </div>
      <nav className="flex-1 p-2.5 flex flex-col gap-1 overflow-y-auto">
        {MENU.map((m) => {
          const active = m.id === tab;
          return (
            <button
              key={m.id}
              onClick={() => { setTab(m.id); setMobileOpen(false); }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] transition ${
                active ? 'bg-[#FFE600] text-[#1B6B2F] font-bold' : 'text-slate-600 hover:bg-[#f3f4f6] font-semibold'
              }`}
            >
              <MenuIcon name={m.icon} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-2.5 border-t border-slate-200">
        <button
          onClick={() => { localStorage.removeItem('mouzy_outlet_admin'); setOutletUser(null); }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 font-bold text-[13px]"
        >
          <span>↪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex w-screen h-[100dvh] bg-[#f9fafb] text-[#111827] overflow-hidden select-text" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      <aside className="hidden md:block shrink-0"><SidebarBody /></aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full"><SidebarBody /></div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 sm:h-16 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="md:hidden w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-base">☰</button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#1B6B2F] truncate">{activeItem.label}</h1>
          </div>
          <button onClick={() => loadPlayers(page)} className="px-3 py-2 rounded-lg bg-[#1B6B2F] text-white font-bold text-xs">
            ↻ Refresh
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col gap-4">
          {tab === 'dashboard' || tab === 'players' ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-base font-extrabold text-slate-900">Outlet Players</div>
                  <div className="text-xs text-slate-500">{total.toLocaleString()} players in {outletUser.outletName || outletUser.outletId}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => { setScope(scope === 'today' ? 'all' : 'today'); setDateFilter(''); setPage(1); }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${scope === 'all' && !dateFilter ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white' : 'border-slate-200 bg-white text-slate-700'}`}
                  >
                    {scope === 'all' && !dateFilter ? 'All Time' : 'Today'}
                  </button>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value); setScope('all'); setPage(1); }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#1B6B2F] outline-none"
                  />
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 outline-none"
                  >
                    <option value="highScore">Sort by: High Score</option>
                    <option value="totalScore">Sort by: Total Score</option>
                    <option value="lastPlayedAt">Sort by: Recent Time</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search name or phone..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-56 outline-none focus:border-[#1B6B2F]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs sm:text-sm min-w-[480px]">
                  <thead>
                    <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                      <th className="py-3 px-4">PLAYER</th>
                      <th className="py-3 px-4">HIGH SCORE</th>
                      <th className="py-3 px-4">TOTAL SCORE</th>
                      <th className="py-3 px-4">LAST PLAYED AT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={4} className="py-8 text-center text-slate-400 text-xs font-semibold">Loading players...</td></tr>
                    ) : players.length === 0 ? (
                      <tr><td colSpan={4} className="py-8 text-center text-slate-400 text-xs font-semibold">No players found.</td></tr>
                    ) : (
                      players.map((r, idx) => {
                        const rank = (page - 1) * 50 + idx + 1;
                        const high = scope === 'today' ? (r.dailyHighScore ?? r.highScore ?? 0) : (r.highScore ?? 0);
                        return (
                          <tr key={r.id || r.phone || rank} onClick={() => openPlayerModal(r)} className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer">
                            <td className="py-3 px-4 flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-md bg-slate-100 inline-flex items-center justify-center font-bold text-xs shrink-0">{rank}</span>
                              <div>
                                <div className="font-bold text-slate-900">{r.name || 'PLAYER'}</div>
                                <div className="text-[11px] text-slate-500">{r.phone}</div>
                              </div>
                            </td>
                            <td className="py-3 px-4"><span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">{Number(high).toLocaleString()}</span></td>
                            <td className="py-3 px-4"><span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">{Number(r.totalScore ?? 0).toLocaleString()}</span></td>
                            <td className="py-3 px-4 text-slate-500 text-xs whitespace-nowrap">{r.lastPlayedAt ? new Date(r.lastPlayedAt).toLocaleString() : '—'}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 text-xs text-slate-500">
                <div>Page <strong>{page}</strong> of <strong>{totalPages}</strong></div>
                <div className="flex gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40">Prev</button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {toppersHistory[0]?.toppers?.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-sm font-extrabold text-[#1B6B2F] mb-2">
                    Yesterday&apos;s Top 3 Daily Winners ({toppersHistory[0].date})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {toppersHistory[0].toppers.map((tp) => (
                      <div key={tp.winId || tp.rank} className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="px-2 py-0.5 rounded-md bg-[#FFE600] text-[#1B6B2F] text-xs font-extrabold">#{tp.rank}</span>
                            <span className="px-3 py-1 rounded-lg bg-[#FFE600] text-[#1B6B2F] text-sm font-extrabold tracking-wide">{tp.winId}</span>
                          </div>
                          <div className="text-xs font-extrabold text-slate-900">{tp.name}</div>
                          <div className="text-[11px] text-slate-500">{tp.phone}</div>
                          <div className="text-[10px] text-slate-500 mt-1">
                            Best: <strong className="text-[#1B6B2F]">{Number(tp.highScore ?? 0).toLocaleString()}</strong> · Total: <strong>{Number(tp.totalScore ?? 0).toLocaleString()}</strong>
                          </div>
                          {tp.tokenId && <div className="text-[10px] text-slate-400">{tp.tokenId}</div>}
                        </div>
                        {tp.redeemed ? (
                          <span className="w-full text-center py-1.5 rounded-lg bg-slate-200 text-slate-600 text-[10px] font-extrabold">REDEEMED</span>
                        ) : (
                          <button
                            type="button"
                            onClick={async () => {
                              await redeemTopperApi({ winId: tp.winId, outletId: outletUser.outletId });
                              const res = await fetchToppersHistoryApi(outletUser.outletId);
                              setToppersHistory(Array.isArray(res?.history) ? res.history : []);
                              Swal.fire({ title: 'Redeemed!', text: `${tp.name}'s daily topper reward redeemed.`, icon: 'success', timer: 1200, showConfirmButton: false });
                            }}
                            className="w-full py-1.5 rounded-lg bg-[#1B6B2F] text-white text-xs font-extrabold"
                          >
                            Redeem
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#FFE600] p-4 shadow-sm">
                <div className="text-sm font-extrabold text-[#1B6B2F] mb-2">Gold Coin Campaign Winners</div>
                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No gold coin winners for your outlet yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      return (
                        <div key={code || w.date} className="rounded-xl border border-[#FFE600] bg-yellow-50/50 p-3 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {w.date}</div>
                          </div>
                          {w.redeemed ? (
                            <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-600 text-[10px] font-extrabold">REDEEMED</span>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                await redeemCampaignWinnerApi({ couponCode: code, date: w.date });
                                setCampaignWinners((prev) => prev.map((x) => ((x.couponCode || x.coupon_code) === code ? { ...x, redeemed: true } : x)));
                                Swal.fire({ title: 'Redeemed!', text: 'Gold coin redeemed.', icon: 'success', timer: 1200, showConfirmButton: false });
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] text-white text-xs font-extrabold"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Search coupon, phone, or name..."
                  value={couponSearch}
                  onChange={(e) => setCouponSearch(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                />
                <div className="flex gap-2">
                  <button onClick={() => setCouponTab('active')} className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold ${couponTab === 'active' ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white' : 'border-slate-200 bg-white text-slate-600'}`}>
                    Active ({couponsList.filter((c) => !c.redeemed).length})
                  </button>
                  <button onClick={() => setCouponTab('redeemed')} className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold ${couponTab === 'redeemed' ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white' : 'border-slate-200 bg-white text-slate-600'}`}>
                    Redeemed ({couponsList.filter((c) => c.redeemed).length})
                  </button>
                </div>
              </div>
              {(() => {
                const filtered = couponsList.filter((c) => !String(c.couponCode || '').startsWith('MZ-GOLD-') && (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                if (couponsLoading) return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                if (filtered.length === 0) return <div className="py-8 text-center text-xs font-semibold text-slate-400">No coupons found.</div>;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {filtered.map((c, idx) => (
                      <div key={c.couponCode || idx} className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'}`}>
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">{c.couponCode}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'}`}>{c.redeemed ? 'REDEEMED' : 'READY'}</span>
                          </div>
                          <div className="font-extrabold text-sm">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        {!c.redeemed && (
                          <button onClick={() => handleMarkCouponRedeemed(c)} className="w-full py-2 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs">
                            Redeem
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}
              </div>
            </div>
          )}
        </main>
      </div>

      {selectedPlayer && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setSelectedPlayer(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#1B6B2F] px-5 py-4 flex items-center justify-between text-white">
              <div>
                <div className="font-extrabold text-base leading-tight">{selectedPlayer.name || 'PLAYER'}</div>
                <div className="text-[#FFE600] text-xs font-semibold">{selectedPlayer.phone}</div>
              </div>
              <button onClick={() => setSelectedPlayer(null)} className="text-white/80 hover:text-white text-lg font-bold">✕</button>
            </div>
            {(() => {
              const scores = Array.isArray(selectedPlayer.scores) ? selectedPlayer.scores : [];
              const totalGames = selectedPlayer.totalGames ?? scores.length;
              const highScore = selectedPlayer.highScore ?? 0;
              const totalScore = selectedPlayer.totalScore ?? 0;
              const bestToday = selectedPlayer.dailyHighScore ?? 0;
              const avgScore = totalGames > 0 ? Math.round(totalScore / totalGames) : 0;
              const stats = [
                { label: 'HIGH SCORE', val: Number(highScore).toLocaleString(), tone: 'yellow', icon: 'trophy' },
                { label: 'TOTAL SCORE', val: Number(totalScore).toLocaleString(), tone: 'mint', icon: 'star' },
                { label: 'TOTAL GAMES', val: Number(totalGames).toLocaleString(), tone: 'mint', icon: 'history' },
                { label: 'GAMES TODAY', val: String(selectedPlayer.gamesToday ?? (bestToday > 0 ? 1 : 0)), tone: 'mint', icon: 'calendar' },
                { label: 'BEST TODAY', val: Number(bestToday).toLocaleString(), tone: 'yellow', icon: 'trophy' },
                { label: 'AVG SCORE', val: Number(avgScore).toLocaleString(), tone: 'mint', icon: 'chart' },
              ];
              return (
                <>
                  <div className="grid grid-cols-3 gap-2.5 p-4 bg-[#f9fafb] border-b border-[#e5e7eb]">
                    {stats.map((st) => (
                      <div key={st.label} className="bg-white rounded-xl p-2.5 border border-[#e5e7eb] flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-[#1B6B2F] shrink-0 ${
                          st.tone === 'yellow' ? 'bg-gradient-to-br from-[#FFE600] to-[#FFD700]' : 'bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9]'
                        }`}><StatIcon name={st.icon} /></div>
                        <div className="min-w-0">
                          <div className="text-[8px] font-bold text-slate-400 truncate">{st.label}</div>
                          <div className="text-xs font-extrabold text-[#111827] truncate">{st.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    {historyLoading ? (
                      <div className="text-center text-xs text-slate-400 py-6">Loading run history...</div>
                    ) : scores.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6">No individual run history available.</div>
                    ) : (
                      (() => {
                        const groups = [];
                        const byDay = new Map();
                        for (const sc of scores) {
                          const d = sc.playedat ? new Date(sc.playedat) : null;
                          const label = d && !isNaN(d)
                            ? d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()
                            : 'EARLIER';
                          if (!byDay.has(label)) {
                            const arr = [];
                            byDay.set(label, arr);
                            groups.push({ label, items: arr });
                          }
                          byDay.get(label).push(sc);
                        }
                        return groups.map((g) => {
                          const dayMax = Math.max(...g.items.map((x) => Number(x.score ?? 0)), 0);
                          return (
                            <div key={g.label} className="space-y-2">
                              <div className="text-[10px] font-extrabold text-slate-400 tracking-wider pt-1">{g.label}</div>
                              {g.items.map((sc, i) => {
                                const val = Number(sc.score ?? 0);
                                const isBest = val === highScore && highScore > 0;
                                const isDailyBest = !isBest && val === dayMax && dayMax > 0;
                                const timeStr = sc.playedat ? new Date(sc.playedat).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
                                return (
                                  <div key={i} className={`rounded-xl p-3 border flex items-center justify-between ${
                                    isBest
                                      ? 'border-[#FFE600] bg-yellow-50/40'
                                      : isDailyBest
                                        ? 'border-[#1B6B2F]/40 bg-[#f0fdf4]'
                                        : 'border-[#e5e7eb] bg-white'
                                  }`}>
                                    <div>
                                      <div className="text-sm font-extrabold text-[#111827]">{val.toLocaleString()}</div>
                                      <div className="text-[10px] text-slate-400">
                                        {timeStr}{sc.tokenId ? ` · ${sc.tokenId}` : ''}
                                      </div>
                                    </div>
                                    {isBest ? (
                                      <span className="px-2 py-0.5 rounded-full bg-[#FFE600] text-[#1B6B2F] text-[10px] font-extrabold">BEST</span>
                                    ) : isDailyBest ? (
                                      <span className="px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B6B2F] text-[10px] font-extrabold">DAILY BEST</span>
                                    ) : null}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        });
                      })()
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
