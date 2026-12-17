import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import TokenGenerator from './TokenGenerator';
import {
  createSuperAdminOutletApi,
  deleteSuperAdminOutletApi,
  fetchCampaignScheduleApi,
  fetchCampaignWinnersApi,
  fetchSuperAdminCouponsApi,
  fetchSuperAdminOutletsApi,
  fetchSuperAdminPlayerHistory,
  fetchSuperAdminPlayers,
  fetchSuperAdminReviewsApi,
  fetchSuperAdminStatsApi,
  fetchTokenHistoryApi,
  redeemCampaignWinnerApi,
  saveCampaignScheduleApi,
  superAdminLoginApi,
  updateSuperAdminOutletApi,
  verifySuperAdminCouponApi,
} from '../api/mouzy';

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'outlets', label: 'Manage Outlets', icon: 'store' },
  { id: 'players', label: 'Player Data', icon: 'users' },
  { id: 'coupons', label: 'Redeem Coupons', icon: 'gift' },
  { id: 'tokens', label: 'QR Tokens', icon: 'ticket' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'reviews', label: 'Reviews', icon: 'msg' },
  { id: 'suspicious', label: 'Suspicious Accounts', icon: 'warn' },
  { id: 'poster', label: 'Promo Poster', icon: 'cloud' },
];

const KPIS = [
  { label: 'TOTAL PLAYERS', val: '244,826', tone: 'mint', icon: 'users' },
  { label: 'ACTIVE PLAYERS', val: '210,719', tone: 'yellow', icon: 'star' },
  { label: 'TOTAL GAMES PLAYED', val: '761,566', tone: 'mint', icon: 'history' },
  { label: 'NEW USERS TODAY', val: '212', tone: 'yellow', icon: 'userPlus' },
  { label: 'PLAYERS TODAY', val: '340', tone: 'mint', icon: 'calendar' },
  { label: 'GAMES PLAYED TODAY', val: '841', tone: 'yellow', icon: 'trophy' },
  { label: 'REPEAT PLAYERS TODAY', val: '139', tone: 'mint', icon: 'repeat' },
  { label: 'RECENT ACTIVITY', val: '03:26 PM', tone: 'yellow', icon: 'clock' },
  { label: 'FIFA EVENT USERS', val: '37,559', tone: 'mint', icon: 'globe' },
];

const SAMPLE_ROWS = [
  { rank: 1, name: 'THARUN', phone: '+918015586103', outlet: 'Madurai', high: '1,272', total: '5,474', time: '12/16/2026, 3:00:28 PM' },
  { rank: 2, name: 'MUHAMMAD IRSHAD', phone: '+917012802115', outlet: 'Mouzy Nadapuram', high: '805', total: '15,137', time: '12/16/2026, 2:43:56 PM' },
  { rank: 3, name: 'SAPPUUUU', phone: '+917025832235', outlet: 'Mouzy Kanhangad', high: '771', total: '40,659', time: '12/16/2026, 2:46:48 PM' },
  { rank: 4, name: 'FAHMINN', phone: '+919847581642', outlet: 'Mouzy Malappuram', high: '638', total: '7,538', time: '12/16/2026, 1:39:24 PM' },
];

function KpiIcon({ name }) {
  const p = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'users': return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'star': return <svg {...p}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
    case 'history': return <svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>;
    case 'userPlus': return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>;
    case 'calendar': return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'trophy': return <svg {...p}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>;
    case 'repeat': return <svg {...p}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>;
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    default: return <svg {...p}><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>;
  }
}

function MenuIcon({ name }) {
  const p = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'grid': return <svg {...p}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>;
    case 'store': return <svg {...p}><path d="M3 9l2-5h14l2 5" /><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9" /><path d="M9 21V13h6v8" /></svg>;
    case 'users': return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'gift': return <svg {...p}><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" /></svg>;
    case 'ticket': return <svg {...p}><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /></svg>;
    case 'chart': return <svg {...p}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
    case 'msg': return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case 'warn': return <svg {...p}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
    default: return <svg {...p}><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9" /><path d="M12 12v9" /><path d="m8 17 4 4 4-4" /></svg>;
  }
}

export default function SuperAdminDashboard() {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('mouzy_superadmin') || 'null');
      return u && u.role === 'SUPERADMIN' ? u : null;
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
  const [outletFilter, setOutletFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [players, setPlayers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [outlets, setOutlets] = useState([]);
  const [outletsLoading, setOutletsLoading] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState(null);
  const [savingOutlet, setSavingOutlet] = useState(false);
  const [newOutlet, setNewOutlet] = useState(null);
  const [creatingOutlet, setCreatingOutlet] = useState(false);

  const handleCreateOutlet = async (e) => {
    e.preventDefault();
    if (!newOutlet) return;
    setCreatingOutlet(true);
    try {
      const res = await createSuperAdminOutletApi(newOutlet);
      const created = res?.outlet || {
        uniqueId: newOutlet.uniqueId,
        name: newOutlet.name,
        place: newOutlet.place,
        email: newOutlet.email,
        status: 'active',
      };
      setOutlets((prev) => [created, ...prev]);
      setNewOutlet(null);
      Swal.fire({ title: 'Registered!', text: `${created.name} added.`, icon: 'success', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not register outlet.', icon: 'error' });
    } finally {
      setCreatingOutlet(false);
    }
  };
  const [couponsList, setCouponsList] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponSearch, setCouponSearch] = useState('');
  const [couponTab, setCouponTab] = useState('active');
  const [campaignWinners, setCampaignWinners] = useState([]);
  const [campaignSchedule, setCampaignSchedule] = useState([]);
  const [schedDate, setSchedDate] = useState('2026-12-17');
  const [schedOutletId, setSchedOutletId] = useState('');
  const [schedSaving, setSchedSaving] = useState(false);
  const [showTokenGen, setShowTokenGen] = useState(false);
  const [tokenHistory, setTokenHistory] = useState([]);
  const [tokenHistoryLoading, setTokenHistoryLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewScope, setReviewScope] = useState('all');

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

  const handleSaveOutlet = async (e) => {
    e.preventDefault();
    if (!editingOutlet) return;
    setSavingOutlet(true);
    try {
      const uid = editingOutlet.uniqueId || editingOutlet.id;
      await updateSuperAdminOutletApi(uid, {
        name: editingOutlet.name,
        place: editingOutlet.place,
        email: editingOutlet.email,
      });
      setOutlets((prev) => prev.map((o) => ((o.uniqueId || o.id) === uid ? { ...o, ...editingOutlet } : o)));
      setEditingOutlet(null);
      Swal.fire({ title: 'Updated!', text: 'Outlet details saved.', icon: 'success', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not update outlet.', icon: 'error' });
    } finally {
      setSavingOutlet(false);
    }
  };

  const handleDeleteOutlet = async (o) => {
    const uid = o.uniqueId || o.id;
    const confirm = await Swal.fire({
      title: 'Delete Outlet?',
      text: `Are you sure you want to delete ${o.name} (${uid})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    });
    if (!confirm.isConfirmed) return;
    try {
      await deleteSuperAdminOutletApi(uid);
      setOutlets((prev) => prev.filter((item) => (item.uniqueId || item.id) !== uid));
      Swal.fire({ title: 'Deleted!', text: 'Outlet removed.', icon: 'success', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ title: 'Error', text: err.message || 'Could not delete outlet.', icon: 'error' });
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
      // keep summary fields if history endpoint isn't live yet
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadPlayers = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSuperAdminPlayers({ scope, page: targetPage, limit: 50, search, sortBy, outlet: outletFilter, date: dateFilter });
      setPlayers(Array.isArray(data.players) ? data.players : []);
      setTotal(Number(data.total || 0));
      setTotalPages(Math.max(1, Number(data.totalPages || 1)));
    } catch (err) {
      setError(err.message || 'Failed to load players');
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminUser && tab === 'dashboard') {
      loadPlayers(page);
      fetchSuperAdminStatsApi().then((res) => setStats(res?.stats || res)).catch(() => {});
      if (outlets.length === 0) {
        fetchSuperAdminOutletsApi()
          .then((res) => {
            const list = Array.isArray(res?.outlets) ? res.outlets : Array.isArray(res) ? res : [];
            setOutlets(list);
          })
          .catch(() => {});
      }
    }
    if (adminUser && tab === 'outlets') {
      setOutletsLoading(true);
      fetchSuperAdminOutletsApi()
        .then((res) => {
          const list = Array.isArray(res?.outlets) ? res.outlets : Array.isArray(res) ? res : [];
          setOutlets(list);
        })
        .catch(() => setOutlets([]))
        .finally(() => setOutletsLoading(false));
    }
    if (adminUser && tab === 'coupons') {
      setCouponsLoading(true);
      fetchSuperAdminCouponsApi({ search: couponSearch })
        .then((res) => {
          const list = Array.isArray(res?.coupons) ? res.coupons : Array.isArray(res) ? res : [];
          setCouponsList(list);
        })
        .catch(() => setCouponsList([]))
        .finally(() => setCouponsLoading(false));
      fetchCampaignWinnersApi()
        .then((res) => setCampaignWinners(Array.isArray(res?.winners) ? res.winners : []))
        .catch(() => setCampaignWinners([]));
      fetchCampaignScheduleApi()
        .then((res) => setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []))
        .catch(() => setCampaignSchedule([]));
      if (outlets.length === 0) {
        fetchSuperAdminOutletsApi()
          .then((res) => {
            const list = Array.isArray(res?.outlets) ? res.outlets : Array.isArray(res) ? res : [];
            setOutlets(list);
          })
          .catch(() => {});
      }
    }
    if (adminUser && tab === 'tokens') {
      setTokenHistoryLoading(true);
      fetchTokenHistoryApi()
        .then((res) => {
          const list = Array.isArray(res?.history) ? res.history : Array.isArray(res) ? res : [];
          setTokenHistory(list);
        })
        .catch(() => setTokenHistory([]))
        .finally(() => setTokenHistoryLoading(false));
    }
    if (adminUser && tab === 'reviews') {
      setReviewsLoading(true);
      fetchSuperAdminReviewsApi({ scope: reviewScope })
        .then((res) => {
          const list = Array.isArray(res?.reviews) ? res.reviews : Array.isArray(res) ? res : [];
          setReviews([...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
        })
        .catch(() => setReviews([]))
        .finally(() => setReviewsLoading(false));
    }
  }, [adminUser, tab, scope, sortBy, outletFilter, dateFilter, page, search, couponSearch, reviewScope]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await superAdminLoginApi({ email: loginEmail.trim(), password: loginPassword });
      const user = res?.user || res;
      if (!user || user.role !== 'SUPERADMIN') {
        throw new Error('Access denied: SuperAdmin role required.');
      }
      localStorage.setItem('mouzy_superadmin', JSON.stringify(user));
      setAdminUser(user);
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  if (!adminUser) {
    return (
      <div className="min-h-screen w-screen bg-[#f9fafb] font-sans flex items-center justify-center p-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
        <form onSubmit={handleAdminLogin} className="w-full max-w-sm bg-white rounded-2xl border border-[#e5e7eb] shadow-lg overflow-hidden">
          <div className="bg-[#1B6B2F] px-6 py-5 flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-xl bg-[#FFE600] flex items-center justify-center p-1.5 shrink-0">
              <img src="/images/logo.webp" alt="Mouzy" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-extrabold text-base leading-tight">Mouzy SuperAdmin</div>
              <div className="text-xs text-[#FFE600] font-semibold">Sign in to continue</div>
            </div>
          </div>
          <div className="p-6 flex flex-col gap-4">
            {loginError && (
              <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email / Username</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="ashar@mouzy.in"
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
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-sm transition disabled:opacity-50"
            >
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
        <div>
          <div className="font-bold text-sm leading-tight">Mouzy SuperAdmin</div>
          <div className="text-[11px] opacity-80">v 1.0.2</div>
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
          onClick={() => {
            localStorage.removeItem('mouzy_superadmin');
            setAdminUser(null);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 font-bold text-[13px]"
        >
          <span>↪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex w-screen h-[100dvh] bg-[#f9fafb] font-sans text-[#111827] overflow-hidden select-text" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block shrink-0">
        <SidebarBody />
      </aside>

      {/* Mobile / POS Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 sm:h-16 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-base"
              aria-label="Open menu"
            >
              ☰
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#1B6B2F] truncate">{activeItem.label}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => loadPlayers(page)}
              disabled={loading}
              className="px-2.5 sm:px-3.5 py-2 rounded-lg border border-[#e5e7eb] bg-[#E8F5E9] text-[#1B6B2F] font-bold text-xs disabled:opacity-50"
            >
              ↻ <span className="hidden sm:inline">{loading ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>
            <button className="px-2.5 sm:px-3.5 py-2 rounded-lg bg-[#1B6B2F] text-white font-bold text-xs">
              ⬇ <span className="hidden sm:inline">Export Master Data</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col gap-4 sm:gap-5">
          {tab === 'dashboard' ? (
            <>
              <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
                {[
                  { label: 'TOTAL PLAYERS', val: stats ? Number(stats.totalPlayers ?? 0).toLocaleString() : '—', tone: 'mint', icon: 'users' },
                  { label: 'ACTIVE PLAYERS', val: stats ? Number(stats.activePlayers ?? 0).toLocaleString() : '—', tone: 'yellow', icon: 'star' },
                  { label: 'TOTAL GAMES PLAYED', val: stats ? Number(stats.totalGamesPlayed ?? 0).toLocaleString() : '—', tone: 'mint', icon: 'history' },
                  { label: 'NEW USERS TODAY', val: stats ? Number(stats.newUsersToday ?? 0).toLocaleString() : '—', tone: 'yellow', icon: 'userPlus' },
                  { label: 'PLAYERS TODAY', val: stats ? Number(stats.playersToday ?? 0).toLocaleString() : '—', tone: 'mint', icon: 'calendar' },
                  { label: 'GAMES PLAYED TODAY', val: stats ? Number(stats.gamesPlayedToday ?? 0).toLocaleString() : '—', tone: 'yellow', icon: 'trophy' },
                  { label: 'REPEAT PLAYERS TODAY', val: stats ? Number(stats.repeatPlayersToday ?? 0).toLocaleString() : '—', tone: 'mint', icon: 'repeat' },
                  { label: 'RECENT ACTIVITY', val: stats?.recentActivity || '—', tone: 'yellow', icon: 'clock' },
                  { label: 'FIFA EVENT USERS', val: stats ? Number(stats.eventUsers ?? stats.fifaEventUsers ?? 0).toLocaleString() : '—', tone: 'mint', icon: 'globe' },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="bg-white rounded-2xl p-2.5 sm:p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3.5"
                  >
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-full flex items-center justify-center font-extrabold text-sm sm:text-base shrink-0 text-[#1B6B2F] ${
                      k.tone === 'yellow'
                        ? 'bg-gradient-to-br from-[#FFE600] to-[#FFD700]'
                        : 'bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9]'
                    }`}>
                      <KpiIcon name={k.icon} />
                    </div>
                    <div className="min-w-0 w-full">
                      <div className="text-[9px] sm:text-[10px] font-bold text-slate-500 tracking-wide truncate">{k.label}</div>
                      <div className="text-sm sm:text-xl font-extrabold text-[#1B6B2F] mt-0.5 truncate">{k.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="text-base font-extrabold text-slate-900">Recent Player Activity</div>
                    <div className="text-xs text-slate-500">Monitoring data across all outlets</div>
                  </div>
                  <input
                    type="text"
                    placeholder="Search name, phone, or outlet..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-64 outline-none focus:border-[#1B6B2F]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <select
                    value={outletFilter}
                    onChange={(e) => { setOutletFilter(e.target.value); setPage(1); }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 outline-none w-full sm:w-auto"
                  >
                    <option value="all">All Outlets</option>
                    {outlets.map((o) => (
                      <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => { setScope(scope === 'today' ? 'all' : 'today'); setDateFilter(''); setPage(1); }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                      scope === 'all' && !dateFilter
                        ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    All Time
                  </button>
                  <button
                    onClick={() => { setScope('today'); setDateFilter(''); setPage(1); }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                      scope === 'today' && !dateFilter
                        ? 'border-[#1B6B2F] bg-[#E8F5E9] text-[#1B6B2F]'
                        : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    Today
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
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[540px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">PLAYER INFO</th>
                        <th className="py-3 px-5">OUTLET</th>
                        <th className="py-3 px-5">HIGH SCORE</th>
                        <th className="py-3 px-5">TOTAL SCORE</th>
                        <th className="py-3 px-5">LAST PLAYED AT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400 text-xs font-semibold">
                            Loading players...
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-red-500 text-xs font-semibold">
                            {error}
                          </td>
                        </tr>
                      ) : players.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400 text-xs font-semibold">
                            {scope === 'today' ? 'No players have played today yet.' : 'No players found.'}
                          </td>
                        </tr>
                      ) : tab === 'outlets' ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-base font-extrabold text-[#1B6B2F]">Registered Outlets</div>
                  <div className="text-xs text-slate-500">Add and manage your branch locations</div>
                </div>
                <button
                  type="button"
                  onClick={() => setNewOutlet({ name: '', place: '', uniqueId: '', email: '', password: '' })}
                  className="px-4 py-2 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs self-start sm:self-auto"
                >
                  + Register New Outlet
                </button>
              </div>
              {outletsLoading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  Loading outlets...
                </div>
              ) : outlets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  No outlets found.
                </div>
              ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
                  {outlets.map((o) => (
                    <div
                      key={o.uniqueId || o.id}
                      className="bg-white rounded-2xl border border-[#1B6B2F]/40 p-4 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-[#1B6B2F]">
                            <MenuIcon name="store" />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Edit outlet"
                              onClick={() => setEditingOutlet({ ...o })}
                              className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-[#1B6B2F] flex items-center justify-center text-xs"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              title="Delete outlet"
                              onClick={() => handleDeleteOutlet(o)}
                              className="w-7 h-7 rounded-lg bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 flex items-center justify-center text-xs"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                        <div className="font-extrabold text-sm text-[#111827] leading-snug">{o.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{o.place || '—'}</div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">{o.email || '—'}</div>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100">
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">ID</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{o.uniqueId || o.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        players.map((r, idx) => {
                          const rank = (page - 1) * 50 + idx + 1;
                          const high = scope === 'today' ? (r.dailyHighScore ?? r.highScore ?? 0) : (r.highScore ?? 0);
                          const totalScore = r.totalScore ?? 0;
                          const lastPlayed = r.lastPlayedAt ? new Date(r.lastPlayedAt).toLocaleString() : '—';
                          return (
                            <tr
                              key={r.id || r.phone || rank}
                              onClick={() => openPlayerModal(r)}
                              className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                            >
                              <td className="py-3 px-2 flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-md bg-slate-100 inline-flex items-center justify-center font-bold text-xs shrink-0">
                                  {rank}
                                </span>
                                <div>
                                  <div className="font-bold text-slate-900">{r.name || 'PLAYER'}</div>
                                  <div className="text-[11px] text-slate-500">{r.phone}</div>
                                </div>
                              </td>
                              <td className="py-3 px-2 text-slate-700 font-semibold">{r.homeOutlet || r.homeOutletId || '—'}</td>
                              <td className="py-3 px-2">
                                <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                  {Number(high).toLocaleString()}
                                </span>
                              </td>
                              <td className="py-3 px-2">
                                <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                  {Number(totalScore).toLocaleString()}
                                </span>
                              </td>
                              <td className="py-3 px-2 text-slate-500 text-xs whitespace-nowrap">{lastPlayed}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 mt-2 border-t border-slate-100 text-xs text-slate-500">
                  <div>
                    Page <span className="font-bold text-slate-800">{page}</span> of{' '}
                    <span className="font-bold text-slate-800">{totalPages}</span> ({total.toLocaleString()} players)
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1 || loading}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages || loading}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : tab === 'outlets' ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-base font-extrabold text-[#1B6B2F]">Registered Outlets</div>
                  <div className="text-xs text-slate-500">Add and manage your branch locations</div>
                </div>
                <button
                  type="button"
                  onClick={() => setNewOutlet({ name: '', place: '', uniqueId: '', email: '', password: '' })}
                  className="px-4 py-2 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs self-start sm:self-auto"
                >
                  + Register New Outlet
                </button>
              </div>
              {outletsLoading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  Loading outlets...
                </div>
              ) : outlets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  No outlets found.
                </div>
              ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
                  {outlets.map((o) => (
                    <div
                      key={o.uniqueId || o.id}
                      className="bg-white rounded-2xl border border-[#1B6B2F]/40 p-4 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-[#1B6B2F]">
                            <MenuIcon name="store" />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Edit outlet"
                              onClick={() => setEditingOutlet({ ...o })}
                              className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-[#1B6B2F] flex items-center justify-center text-xs"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              title="Delete outlet"
                              onClick={() => handleDeleteOutlet(o)}
                              className="w-7 h-7 rounded-lg bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 flex items-center justify-center text-xs"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                        <div className="font-extrabold text-sm text-[#111827] leading-snug">{o.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{o.place || '—'}</div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">{o.email || '—'}</div>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100">
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">ID</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{o.uniqueId || o.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center text-slate-500">
              <div className="text-lg font-extrabold text-[#146c24] mb-1.5">{activeItem.label}</div>
              <div className="text-sm">Ready to wire to backend endpoints.</div>
            </div>
          )}
        </main>
      </div>

      {showTokenGen && (
        <TokenGenerator
          onClose={() => setShowTokenGen(false)}
          onSuccess={(batch) => {
            setTokenHistory((prev) => [{ setName: batch.set, pages: batch.pages, coupons: batch.coupons, createdAt: new Date().toISOString() }, ...prev]);
          }}
        />
      )}

      {newOutlet && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setNewOutlet(null)}>
          <form
            onSubmit={handleCreateOutlet}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="bg-[#1B6B2F] px-5 py-4 flex items-center justify-between text-white">
              <div className="font-extrabold text-base">Register New Outlet</div>
              <button type="button" onClick={() => setNewOutlet(null)} className="text-white/80 hover:text-white text-lg font-bold">✕</button>
            </div>
            <div className="p-5 flex flex-col gap-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Outlet Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mouzy Kochi"
                    value={newOutlet.name}
                    onChange={(e) => setNewOutlet({ ...newOutlet, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Place</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lulu Mall"
                    value={newOutlet.place}
                    onChange={(e) => setNewOutlet({ ...newOutlet, place: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Unique Outlet ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. in-ke-kochi"
                  value={newOutlet.uniqueId}
                  onChange={(e) => setNewOutlet({ ...newOutlet, uniqueId: e.target.value.trim().toLowerCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Login Email</label>
                <input
                  type="email"
                  required
                  placeholder="outlet@mouzy.com"
                  value={newOutlet.email}
                  onChange={(e) => setNewOutlet({ ...newOutlet, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newOutlet.password}
                  onChange={(e) => setNewOutlet({ ...newOutlet, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setNewOutlet(null)}
                  className="py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingOutlet}
                  className="py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs disabled:opacity-50"
                >
                  {creatingOutlet ? 'Registering...' : 'Register Outlet'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {editingOutlet && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setEditingOutlet(null)}>
          <form
            onSubmit={handleSaveOutlet}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="bg-[#1B6B2F] px-5 py-4 flex items-center justify-between text-white">
              <div className="font-extrabold text-base">Edit Outlet Details</div>
              <button type="button" onClick={() => setEditingOutlet(null)} className="text-white/80 hover:text-white text-lg font-bold">✕</button>
            </div>
            <div className="p-5 flex flex-col gap-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Outlet Name</label>
                  <input
                    type="text"
                    required
                    value={editingOutlet.name || ''}
                    onChange={(e) => setEditingOutlet({ ...editingOutlet, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Place</label>
                  <input
                    type="text"
                    required
                    value={editingOutlet.place || ''}
                    onChange={(e) => setEditingOutlet({ ...editingOutlet, place: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Unique Outlet ID (Uneditable)</label>
                <input
                  type="text"
                  disabled
                  value={editingOutlet.uniqueId || editingOutlet.id || ''}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Login Email</label>
                <input
                  type="email"
                  required
                  value={editingOutlet.email || ''}
                  onChange={(e) => setEditingOutlet({ ...editingOutlet, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#1B6B2F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOutlet(null)}
                  className="py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingOutlet}
                  className="py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs disabled:opacity-50"
                >
                  {savingOutlet ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {selectedPlayer && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3" onClick={() => setSelectedPlayer(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-[#1B6B2F] px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-white font-extrabold text-base leading-tight">{selectedPlayer.name || 'PLAYER'}</div>
                <div className="text-[#FFE600] text-xs font-semibold">Player Insights</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold">
                  ⚠ Flag Suspicious
                </button>
                <button onClick={() => setSelectedPlayer(null)} className="text-white/80 hover:text-white text-lg font-bold px-1">
                  ✕
                </button>
              </div>
            </div>

            {/* 6 Stat Cards */}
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
                { label: 'AVG SCORE', val: Number(avgScore).toLocaleString(), tone: 'mint', icon: 'repeat' },
              ];
              return (
                <>
                  <div className="grid grid-cols-3 gap-2.5 p-4 bg-[#f9fafb] border-b border-[#e5e7eb]">
                    {stats.map((st) => (
                      <div key={st.label} className="bg-white rounded-xl p-2.5 border border-[#e5e7eb] flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-[#1B6B2F] shrink-0 ${
                          st.tone === 'yellow' ? 'bg-gradient-to-br from-[#FFE600] to-[#FFD700]' : 'bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9]'
                        }`}><KpiIcon name={st.icon} /></div>
                        <div className="min-w-0">
                          <div className="text-[8px] font-bold text-slate-400 truncate">{st.label}</div>
                          <div className="text-xs font-extrabold text-[#111827] truncate">{st.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Score History */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    {historyLoading ? (
                      <div className="text-center text-xs text-slate-400 py-6">Loading run history...</div>
                    ) : scores.length === 0 ? (
                      <div className="text-center text-xs text-slate-400 py-6">No individual run history available.</div>
                    ) : tab === 'outlets' ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-base font-extrabold text-[#1B6B2F]">Registered Outlets</div>
                  <div className="text-xs text-slate-500">Add and manage your branch locations</div>
                </div>
                <button
                  type="button"
                  onClick={() => setNewOutlet({ name: '', place: '', uniqueId: '', email: '', password: '' })}
                  className="px-4 py-2 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs self-start sm:self-auto"
                >
                  + Register New Outlet
                </button>
              </div>
              {outletsLoading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  Loading outlets...
                </div>
              ) : outlets.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-400">
                  No outlets found.
                </div>
              ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
                  {outlets.map((o) => (
                    <div
                      key={o.uniqueId || o.id}
                      className="bg-white rounded-2xl border border-[#1B6B2F]/40 p-4 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-[#1B6B2F]">
                            <MenuIcon name="store" />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Edit outlet"
                              onClick={() => setEditingOutlet({ ...o })}
                              className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-[#1B6B2F] flex items-center justify-center text-xs"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              title="Delete outlet"
                              onClick={() => handleDeleteOutlet(o)}
                              className="w-7 h-7 rounded-lg bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 flex items-center justify-center text-xs"
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                        <div className="font-extrabold text-sm text-[#111827] leading-snug">{o.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{o.place || '—'}</div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">{o.email || '—'}</div>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100">
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">ID</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{o.uniqueId || o.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'coupons' ? (
            <div className="flex flex-col gap-4">
              {/* Top: Campaign Winners & Schedule */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold text-[#1B6B2F]">Gold Coin Campaign (Dec 17–27 · 11:30 AM – 9:00 PM)</div>
                    <div className="text-xs text-slate-500">Schedule 1 outlet per day &amp; redeem gold coin winners</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={schedDate}
                      min="2026-12-17"
                      max="2026-12-27"
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1B6B2F] outline-none"
                    />
                    <select
                      value={schedOutletId}
                      onChange={(e) => setSchedOutletId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">Select Outlet...</option>
                      {outlets.map((o) => (
                        <option key={o.uniqueId || o.id} value={o.uniqueId || o.id}>{o.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!schedOutletId || schedSaving}
                      onClick={async () => {
                        setSchedSaving(true);
                        try {
                          await saveCampaignScheduleApi({ date: schedDate, outletId: schedOutletId, startTime: '11:30', endTime: '21:00' });
                          const res = await fetchCampaignScheduleApi();
                          setCampaignSchedule(Array.isArray(res?.schedule) ? res.schedule : []);
                          Swal.fire({ title: 'Scheduled!', text: `${schedDate} assigned.`, icon: 'success', timer: 1200, showConfirmButton: false });
                        } catch (err) {
                          Swal.fire({ title: 'Error', text: err.message || 'Could not save schedule.', icon: 'error' });
                        } finally {
                          setSchedSaving(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#1B6B2F] text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      {schedSaving ? '...' : 'Set Day'}
                    </button>
                  </div>
                </div>

                {campaignSchedule.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {campaignSchedule.map((s) => (
                      <div key={s.date} className="px-3 py-1.5 rounded-xl bg-[#f9fafb] border border-slate-200 text-[11px] font-bold text-slate-700">
                        <span className="text-[#1B6B2F]">{s.date}</span> · {s.outletName || s.outlet_name || s.outletId || s.outlet_id}
                        {(s.claimedByPhone || s.claimed_by_phone) ? ' ✅' : ''}
                      </div>
                    ))}
                  </div>
                )}

                {campaignWinners.length === 0 ? (
                  <div className="text-xs text-slate-400 font-semibold">No campaign winners yet.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaignWinners.map((w) => {
                      const code = w.couponCode || w.coupon_code;
                      const name = w.playerName || w.claimed_by_name || 'WINNER';
                      const phone = w.phone || w.claimed_by_phone;
                      const outlet = w.outletName || w.outlet_name || w.outletId || w.outlet_id;
                      return (
                        <div key={code || w.date} className="rounded-2xl border border-[#FFE600] bg-yellow-50/50 p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1B6B2F]">{code}</div>
                            <div className="text-xs font-bold text-slate-900 mt-0.5">{name}</div>
                            <div className="text-[10px] text-slate-500">{phone} · {outlet} ({w.date})</div>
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

              {/* Below: Searchable User Coupons */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-slate-900">User Coupons</div>
                  <div className="text-xs text-slate-500">Search by coupon ID, phone number, or name</div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <input
                    type="text"
                    placeholder="Search coupon, phone, or name..."
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-full sm:w-72 outline-none focus:border-[#1B6B2F]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCouponTab('active')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'active'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Active ({couponsList.filter((c) => !c.redeemed).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCouponTab('redeemed')}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                        couponTab === 'redeemed'
                          ? 'border-[#1B6B2F] bg-[#1B6B2F] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Redeemed ({couponsList.filter((c) => c.redeemed).length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredCoupons = couponsList.filter((c) => (couponTab === 'active' ? !c.redeemed : !!c.redeemed));
                  if (couponsLoading) {
                    return <div className="py-8 text-center text-xs font-semibold text-slate-400">Loading coupons...</div>;
                  }
                  if (filteredCoupons.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs font-semibold text-slate-400">
                        {couponTab === 'active' ? 'No active coupons found.' : 'No redeemed coupons found.'}
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filteredCoupons.map((c, idx) => (
                      <div
                        key={c.couponCode || idx}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                          c.redeemed ? 'bg-slate-50 border-slate-200' : 'bg-[#f0fdf4] border-[#bbf7d0]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-[#FFE600] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs tracking-wide">
                              {c.couponCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.redeemed ? 'bg-slate-200 text-slate-600' : 'bg-[#1B6B2F] text-white'
                            }`}>
                              {c.redeemed ? 'REDEEMED' : 'READY'}
                            </span>
                          </div>
                          <div className="font-extrabold text-sm text-[#111827]">{c.rewardLabel}</div>
                          <div className="text-xs font-bold text-slate-700 mt-1">{c.playerName || 'PLAYER'}</div>
                          <div className="text-[11px] text-slate-500">{c.phone}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </span>
                          {!c.redeemed && (
                            <button
                              type="button"
                              onClick={() => handleMarkCouponRedeemed(c)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs"
                            >
                              Redeem
                            </button>
                          )}
                        </div>
                      </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : tab === 'tokens' ? (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#1B6B2F]">QR Token Management</div>
                  <div className="text-xs text-slate-500">Generate global game access tokens without outlet restrictions</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTokenGen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1B6B2F] hover:bg-[#145323] text-white font-extrabold text-xs inline-flex items-center gap-2 self-start sm:self-auto"
                >
                  <KpiIcon name="trophy" />
                  <span>Generate Bulk Tokens</span>
                </button>
              </div>

              {/* Center Info Card */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 sm:p-12 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] text-[#1B6B2F] flex items-center justify-center mb-3">
                  <KpiIcon name="trophy" />
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">Create New Game Tokens</div>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Each token allows one game session (3 lives). You can generate multiple tokens at once and download them as high-quality QR code images in a ZIP file. These tokens are global and not tied to any specific outlet.
                </p>
              </div>

              {/* Generation History */}
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <div className="text-base font-extrabold text-[#111827]">Generation History</div>
                  <div className="text-xs text-slate-500">Past token printing events</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] text-[#9ca3af] text-[10px] font-bold uppercase tracking-[0.1em] text-left">
                        <th className="py-3 px-5">SET NAME</th>
                        <th className="py-3 px-5">PAGES</th>
                        <th className="py-3 px-5">COUPONS</th>
                        <th className="py-3 px-5">GENERATED TIME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenHistoryLoading ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            Loading generation history...
                          </td>
                        </tr>
                      ) : tokenHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs font-semibold text-slate-400">
                            No token batches generated yet.
                          </td>
                        </tr>
                      ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
                        tokenHistory.map((row, idx) => (
                          <tr key={row.id || row.setName || idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3.5 px-5 font-bold text-[#111827]">{row.setName || row.set}</td>
                            <td className="py-3.5 px-5 text-slate-600 font-semibold">{row.pages}</td>
                            <td className="py-3.5 px-5">
                              <span className="bg-[#E8F5E9] text-[#1B6B2F] px-2.5 py-1 rounded-lg font-extrabold text-xs">
                                {row.coupons}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-slate-500 text-xs whitespace-nowrap">
                              {row.createdAt ? new Date(row.createdAt).toLocaleString() : (row.time || '—')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : tab === 'reviews' ? (
            <div className="flex flex-col gap-5">
              {/* Header + KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-[#111827]">Player Reviews &amp; Feedback</div>
                  <div className="text-xs text-slate-500">Insights and suggestions from your players</div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-white border border-[#e5e7eb] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setReviewScope('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'today' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewScope('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${reviewScope === 'all' ? 'bg-[#1B6B2F] text-white' : 'text-slate-600'}`}
                    >
                      All Time
                    </button>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">TOTAL REVIEWS</div>
                    <div className="text-sm font-extrabold text-[#111827]">{reviews.length.toLocaleString()}</div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] rounded-xl px-3.5 py-2">
                    <div className="text-[9px] font-bold text-slate-400 uppercase">AVG RATING</div>
                    <div className="text-sm font-extrabold text-[#111827]">
                      {reviews.length ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0'}{' '}
                      <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              {(() => {
                const totalRev = reviews.length;
                const avg = totalRev ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalRev).toFixed(1) : '0.0';
                return (
                  <div className="bg-white rounded-2xl border border-[#e5e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-[#1B6B2F]">{avg}</div>
                      <div className="text-xs font-bold text-slate-700 mt-2">
                        Average rating across {totalRev.toLocaleString()} feedbacks
                      </div>
                    </div>
                    <div className="md:col-span-2 flex flex-col gap-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Number(r.rating) === star).length;
                        const pct = totalRev ? Math.round((count / totalRev) * 100) : 0;
                        const barColor = star >= 4 ? 'bg-[#1B6B2F]' : star === 3 ? 'bg-[#FFE600]' : 'bg-red-500';
                        return (
                          <div key={star} className="flex items-center gap-3 text-xs">
                            <span className="w-7 font-bold text-slate-700">{star} ★</span>
                            <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-28 text-right text-[11px] font-semibold text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Reviews Grid */}
              {reviewsLoading ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  Loading reviews...
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e7eb] p-8 text-center text-xs font-semibold text-slate-400">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reviews.map((rv, idx) => (
                    <div key={rv.id || idx} className="bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-sm flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1B6B2F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {(rv.playerName || 'P')[0]}
                            </div>
                            <div className="min-w-0">
                              <div className="font-extrabold text-xs text-[#111827] truncate">{rv.playerName || 'PLAYER'}</div>
                              <div className="text-[10px] text-slate-400 truncate">{rv.outlet || '—'}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                            {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-sm ${s <= Number(rv.rating) ? 'text-[#FFE600]' : 'text-slate-200'}`}>★</span>
                          ))}
                        </div>
                        {rv.feedback && (
                          <div className="bg-slate-50 rounded-xl p-2.5 text-xs text-slate-700 leading-relaxed">
                            {rv.feedback}
                          </div>
                        )}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{rv.playerId || '—'}</span>
                        <span>Games: {rv.gamesPlayed ?? 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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

            {/* Footer */}
            <div className="p-4 border-t border-[#e5e7eb] flex items-center gap-2.5 bg-white">
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(selectedPlayer, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${(selectedPlayer.name || 'player').toLowerCase().replace(/\s+/g, '_')}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#FFE600] text-[#1B6B2F] font-extrabold text-xs"
              >
                ⬇ Download JSON
              </button>
              <button
                onClick={() => setSelectedPlayer(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#e5e7eb] bg-white text-slate-700 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
