import { useEffect, useState } from 'react';
import { useGame } from '../store/useGame';
import { fetchSuperAdminOutletsApi, loginPlayer, registerPlayerApi } from '../api/mouzy';

const COUNTRIES = [
  { code: '+91', len: 10, label: 'IN +91' },
  { code: '+966', len: 9, label: 'SA +966' },
  { code: '+971', len: 9, label: 'AE +971' },
  { code: '+974', len: 8, label: 'QA +974' },
];

const OUTLETS = [
  {
    group: '🇮🇳 INDIA',
    items: [
      { id: 'in-ke-parappa', name: 'Mouzy Parappanangadi', place: 'Parappanangadi' },
      { id: 'in-ke-palakkad', name: 'Mouzy Palakkad Town', place: 'Palakkad' },
      { id: 'in-ke-kochi', name: 'Mouzy Kochi Edappally', place: 'Kochi' },
      { id: 'in-ke-kozhikode', name: 'Mouzy Kozhikode Beach', place: 'Kozhikode' },
      { id: 'in-ka-blr', name: 'Mouzy Bengaluru Koramangala', place: 'Bengaluru' },
    ],
  },
  {
    group: '🇦🇪 UAE',
    items: [
      { id: 'uae-ajman', name: 'Mouzy Ajman', place: 'Ajman' },
      { id: 'uae-karama', name: 'Mouzy Al Karama', place: 'Dubai' },
      { id: 'uae-nahda', name: 'Mouzy Al Nahda', place: 'Sharjah' },
      { id: 'uae-qusais', name: 'Mouzy Al Qusais', place: 'Dubai' },
    ],
  },
  {
    group: '🇸🇦 SAUDI ARABIA',
    items: [
      { id: 'sa-riyadh', name: 'Mouzy Riyadh Olaya', place: 'Riyadh' },
      { id: 'sa-jeddah', name: 'Mouzy Jeddah Al Hamra', place: 'Jeddah' },
    ],
  },
  {
    group: '🇶🇦 QATAR',
    items: [
      { id: 'qa-doha', name: 'Mouzy Doha Al Sadd', place: 'Doha' },
    ],
  },
];

export default function NameModal() {
  const registerPlayer = useGame((s) => s.registerPlayer);
  const [step, setStep] = useState(1);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState('');
  const [outletOpen, setOutletOpen] = useState(false);
  const [outletSearch, setOutletSearch] = useState('');
  const [outlet, setOutlet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [outletGroups, setOutletGroups] = useState(OUTLETS);

  useEffect(() => {
    fetchSuperAdminOutletsApi()
      .then((res) => {
        const list = Array.isArray(res?.outlets) ? res.outlets : Array.isArray(res) ? res : [];
        if (!list.length) return;
        const groups = {
          '🇮🇳 INDIA': [],
          '🇦🇪 UAE': [],
          '🇸🇦 SAUDI ARABIA': [],
          '🇶🇦 QATAR': [],
        };
        for (const o of list) {
          const id = o.uniqueId || o.id || '';
          const item = { id, name: o.name, place: o.place || '' };
          if (id.startsWith('uae-')) groups['🇦🇪 UAE'].push(item);
          else if (id.startsWith('sa-')) groups['🇸🇦 SAUDI ARABIA'].push(item);
          else if (id.startsWith('qa-')) groups['🇶🇦 QATAR'].push(item);
          else groups['🇮🇳 INDIA'].push(item);
        }
        const nonEmpty = Object.entries(groups)
          .filter(([, items]) => items.length > 0)
          .map(([group, items]) => ({ group, items }));
        if (nonEmpty.length) setOutletGroups(nonEmpty);
      })
      .catch(() => {});
  }, []);

  const tokenId = new URLSearchParams(window.location.search).get('token') || undefined;
  const fullPhone = `${country.code}${phone}`;
  const step1Valid = phone.length === country.len && agreed && !loading;
  const step2Valid = name.trim().length >= 2 && Boolean(outlet) && !loading;

  const filteredOutlets = outletGroups.map((g) => ({
    ...g,
    items: g.items.filter((o) => o.name.toLowerCase().includes(outletSearch.toLowerCase()) || o.place.toLowerCase().includes(outletSearch.toLowerCase())),
  })).filter((g) => g.items.length > 0);

  const handleStep1 = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await loginPlayer({ phone: fullPhone, outletId: 'in-ke-parappa', tokenId });
      if (data.exists && data.user) {
        registerPlayer(data.user);
      } else {
        setStep(2);
      }
    } catch (e) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async () => {
    if (!outlet) return;
    setError('');
    setLoading(true);
    try {
      const data = await registerPlayerApi({
        phone: fullPhone,
        name: name.trim(),
        homeOutletId: outlet.id,
        outletName: outlet.name,
        outletPlace: outlet.place,
        countryCode: country.code,
        tokenId,
      });
      if (data.user) registerPlayer(data.user);
      else registerPlayer({ phone: fullPhone, name: name.trim(), homeOutletId: outlet.id });
    } catch (e) {
      setError(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#FEF301', zIndex: 1100,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '20px 18px', gap: 22, overflowY: 'auto',
    }}>
      <img src="/images/logo.webp" alt="Mouzy" style={{ width: 135, height: 'auto', objectFit: 'contain' }} />

      <div style={{
        width: '100%', maxWidth: 380, background: '#ffffff',
        border: '3px solid #000000', borderRadius: 24,
        boxShadow: '0 6px 0 #b45309', padding: '24px 20px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        position: 'relative',
      }}>
        {step === 1 && (
          <>
            <div className="font-display" style={{ fontSize: 28, color: '#000000', lineHeight: 1 }}>WELCOME</div>
            <p style={{ fontSize: 12, color: '#4b5563', textAlign: 'center', fontFamily: 'Nunito, sans-serif', fontWeight: 700, lineHeight: 1.4 }}>
              Enter your phone number so we can use it for personalising rewards and tracking your points across all Mouzy outlets.
            </p>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: '#1B6B2F', fontFamily: 'Nunito, sans-serif' }}>MOBILE NUMBER</label>
              <div style={{
                width: '100%', display: 'flex', alignItems: 'center', background: '#f3f4f6',
                border: '2px solid #e5e7eb', borderRadius: 14, overflow: 'hidden',
              }}>
                <select
                  value={country.code}
                  onChange={(e) => {
                    const c = COUNTRIES.find((x) => x.code === e.target.value) || COUNTRIES[0];
                    setCountry(c);
                    setPhone('');
                  }}
                  style={{
                    padding: '12px 10px', border: 'none', borderRight: '1.5px solid #d1d5db',
                    fontFamily: 'Luckiest Guy, cursive', fontSize: 14, background: 'transparent',
                    color: '#111827', outline: 'none', cursor: 'pointer',
                  }}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="00000 00000"
                  value={phone}
                  maxLength={country.len}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  style={{
                    flex: 1, padding: '12px 14px', border: 'none', background: 'transparent',
                    fontFamily: 'Luckiest Guy, cursive', fontSize: 16, letterSpacing: 1,
                    color: '#111827', outline: 'none',
                  }}
                />
              </div>
            </div>

            <label style={{
              width: '100%', display: 'flex', alignItems: 'flex-start', gap: 10,
              fontSize: 11, color: '#4b5563', fontFamily: 'Nunito, sans-serif', fontWeight: 700,
              lineHeight: 1.35, cursor: 'pointer',
            }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                style={{ marginTop: 2, width: 16, height: 16, accentColor: '#1B6B2F', flexShrink: 0 }}
              />
              <span>
                I confirm this is my phone number. This number will be used to track my scores and occasionally send relevant offers from Mouzy outlets. Tick to continue.
              </span>
            </label>

            {error && <div style={{ color: '#dc2626', fontSize: 12, fontWeight: 700, fontFamily: 'Nunito, sans-serif' }}>{error}</div>}
            <button
              className="mz-btn mz-btn-green mz-btn-lg"
              disabled={!step1Valid}
              style={{ opacity: step1Valid ? 1 : 0.55 }}
              onClick={handleStep1}
            >
              {loading ? 'CHECKING...' : 'CONTINUE'}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="font-display" style={{ fontSize: 28, color: '#000000', lineHeight: 1 }}>ALMOST DONE</div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', fontFamily: 'Nunito, sans-serif', letterSpacing: 0.5 }}>
              TELL US YOUR NAME AND OUTLET.
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: '#1B6B2F', fontFamily: 'Nunito, sans-serif' }}>NAME</label>
              <input
                type="text"
                placeholder="ENTER NAME..."
                value={name}
                maxLength={16}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                style={{
                  width: '100%', padding: '12px 14px', borderRadius: 14,
                  border: '2px solid #1B6B2F', background: '#ffffff',
                  fontFamily: 'Luckiest Guy, cursive', fontSize: 16, letterSpacing: 1,
                  color: '#111827', outline: 'none',
                }}
              />
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: '#1B6B2F', fontFamily: 'Nunito, sans-serif' }}>HOME OUTLET</label>
              <button
                type="button"
                onClick={() => setOutletOpen((o) => !o)}
                style={{
                  width: '100%', padding: '12px 14px', borderRadius: 14,
                  border: '2px solid #e5e7eb', background: '#f9fafb',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  fontFamily: 'Luckiest Guy, cursive', fontSize: 15, color: outlet ? '#111827' : '#374151',
                  cursor: 'pointer',
                }}
              >
                <span>{outlet ? outlet.name.toUpperCase() : 'SELECT OUTLET...'}</span>
                <span style={{ fontSize: 12 }}>▼</span>
              </button>

              {outletOpen && (
                <div style={{
                  position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 6,
                  background: '#ffffff', border: '2px solid #000000', borderRadius: 14,
                  boxShadow: '0 10px 28px rgba(0,0,0,0.25)', zIndex: 20, overflow: 'hidden',
                }}>
                  <div style={{ padding: 8, borderBottom: '1px solid #e5e7eb' }}>
                    <input
                      type="text"
                      placeholder="Search outlet..."
                      value={outletSearch}
                      onChange={(e) => setOutletSearch(e.target.value)}
                      autoFocus
                      style={{
                        width: '100%', padding: '8px 10px', borderRadius: 10,
                        border: '1.5px solid #d1d5db', fontSize: 13, fontWeight: 600, outline: 'none',
                      }}
                    />
                  </div>
                  <div style={{ maxHeight: 190, overflowY: 'auto' }}>
                    {filteredOutlets.map((g) => (
                      <div key={g.group}>
                        <div style={{
                          padding: '6px 12px', fontSize: 10, fontWeight: 800,
                          color: '#6b7280', background: '#f3f4f6', fontFamily: 'Nunito, sans-serif',
                        }}>
                          {g.group}
                        </div>
                        {g.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setOutlet(item);
                              setOutletOpen(false);
                              setOutletSearch('');
                            }}
                            style={{
                              width: '100%', textAlign: 'left', padding: '10px 14px',
                              border: 'none', background: '#ffffff', fontSize: 13,
                              fontWeight: 700, color: '#111827', cursor: 'pointer',
                              borderBottom: '1px solid #f3f4f6', fontFamily: 'Nunito, sans-serif',
                            }}
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {error && <div style={{ color: '#dc2626', fontSize: 12, fontWeight: 700, fontFamily: 'Nunito, sans-serif' }}>{error}</div>}
            <button
              className="mz-btn mz-btn-green mz-btn-lg"
              disabled={!step2Valid}
              style={{ opacity: step2Valid ? 1 : 0.55 }}
              onClick={handleStep2}
            >
              {loading ? 'SAVING...' : "LET'S GO!"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
