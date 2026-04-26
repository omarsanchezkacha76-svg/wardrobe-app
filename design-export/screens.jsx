// myCloset — all 6 screens as React components
// Design language: editorial minimalism, luxury fashion
// Palette: #FFF / #F4F4F2 / #0D0D0D / #000 / #999 / #E5E5E5
// Type: Playfair Display (serif) for titles, Inter (sans) for body/UI

const C = {
  bg: '#FFFFFF',
  bg2: '#F4F4F2',
  dark: '#0D0D0D',
  ink: '#000000',
  sub: '#999999',
  line: '#E5E5E5',
};

const SERIF = '"Playfair Display", "Didot", "GFS Didot", "Bodoni 72", "Bodoni MT", Georgia, serif';
const SANS = '"Inter", "Helvetica Neue", "Helvetica", Arial, sans-serif';

// ─────────────────────────────────────────────────────────────
// Iconography — thin line, stroke 1.25px, no fill
// ─────────────────────────────────────────────────────────────
const Icon = {
  search: (s = 18, c = '#000') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  ),
  filter: (s = 18, c = '#000') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  ),
  close: (s = 20, c = '#000') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round">
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  ),
  arrowLeft: (s = 20, c = '#000') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 5l-8 7 8 7" />
    </svg>
  ),
  chevR: (s = 14, c = '#999') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5l7 7-7 7" />
    </svg>
  ),
  cube: (s = 16, c = '#000') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L3 7.5v9L12 21l9-4.5v-9L12 3z" />
      <path d="M3 7.5L12 12l9-4.5M12 12v9" />
    </svg>
  ),
  plus: (s = 18, c = '#fff') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.25" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  // Tab bar icons — line only
  tabCloset: (active) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#000' : '#999'} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16v13H4z" />
      <path d="M4 7l8-4 8 4" />
      <path d="M12 11v5" />
    </svg>
  ),
  tabScan: (active) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#000' : '#999'} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3" />
      <path d="M7 12h10" />
    </svg>
  ),
  tabOutfits: (active) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#000' : '#999'} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="8" height="7" />
      <rect x="13" y="4" width="8" height="7" />
      <rect x="3" y="13" width="8" height="7" />
      <rect x="13" y="13" width="8" height="7" />
    </svg>
  ),
  tabProfile: (active) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#000' : '#999'} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4.5 5-6 8-6s6.5 1.5 8 6" />
    </svg>
  ),
};

// ─────────────────────────────────────────────────────────────
// Garment placeholder — clean 3:4 photo substitute (no real product shots)
// Subtle striped cream/ivory with a hand-drawn silhouette hint
// ─────────────────────────────────────────────────────────────
const GARMENTS = [
  { id: 'g1', name: 'Camiseta de algodón',     brand: 'Atelier Nord',     cat: 'TOPS',        tone: '#EEEBE6', silhouette: 'tee' },
  { id: 'g2', name: 'Pantalón recto lino',     brand: 'Maison Vert',      cat: 'PANTALONES',  tone: '#E8E5DE', silhouette: 'trouser' },
  { id: 'g3', name: 'Vestido midi satén',      brand: 'Lune & Co.',       cat: 'VESTIDOS',    tone: '#EFECE7', silhouette: 'dress' },
  { id: 'g4', name: 'Blusa seda cuello alto',  brand: 'Studio Blanc',     cat: 'TOPS',        tone: '#F1EEE9', silhouette: 'blouse' },
  { id: 'g5', name: 'Abrigo lana oversize',    brand: 'Hestia',           cat: 'TOPS',        tone: '#E5E2DC', silhouette: 'coat' },
  { id: 'g6', name: 'Falda plisada midi',      brand: 'Atelier Nord',     cat: 'VESTIDOS',    tone: '#EBE8E2', silhouette: 'skirt' },
  { id: 'g7', name: 'Jeans tiro alto',         brand: 'Form Denim',       cat: 'PANTALONES',  tone: '#E9E6DF', silhouette: 'jean' },
  { id: 'g8', name: 'Botín piel cuero',        brand: 'Ferro Studio',     cat: 'CALZADO',     tone: '#E7E4DD', silhouette: 'boot' },
];

function Silhouette({ type, tone = '#EEEBE6' }) {
  // Plain placeholder: ivory background + faint label. No decorative SVG illustration.
  return (
    <div style={{
      width: '100%', aspectRatio: '3 / 4', background: tone,
      position: 'relative', overflow: 'hidden',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start',
    }}>
      {/* subtle vertical stripes to hint at fabric */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.015) 0 1px, transparent 1px 6px)',
      }} />
      {/* simple garment silhouette */}
      <SilhouetteShape type={type} />
      <div style={{
        position: 'absolute', left: 10, bottom: 8,
        fontFamily: SANS, fontSize: 9, letterSpacing: '0.18em',
        color: 'rgba(0,0,0,0.28)', textTransform: 'uppercase',
      }}>
        {type}
      </div>
    </div>
  );
}

function SilhouetteShape({ type }) {
  // Very simple primitive silhouettes: box-ish SVG with minimal line to suggest garment type
  const props = { fill: 'rgba(0,0,0,0.07)', stroke: 'rgba(0,0,0,0.18)', strokeWidth: 0.6 };
  const wrap = (children) => (
    <svg viewBox="0 0 100 133" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {children}
    </svg>
  );
  switch (type) {
    case 'tee':
      return wrap(<path {...props} d="M30 40 L25 30 L40 22 Q50 28 60 22 L75 30 L70 40 L65 42 L65 100 L35 100 L35 42 Z" />);
    case 'blouse':
      return wrap(<path {...props} d="M32 42 L27 30 L42 22 Q50 32 58 22 L73 30 L68 42 L66 44 L66 108 L34 108 L34 44 Z" />);
    case 'coat':
      return wrap(<path {...props} d="M28 40 L22 28 L40 20 Q50 26 60 20 L78 28 L72 40 L72 115 L28 115 Z M50 28 L50 110" />);
    case 'dress':
      return wrap(<path {...props} d="M36 30 Q50 26 64 30 L66 44 L70 110 L30 110 L34 44 Z" />);
    case 'skirt':
      return wrap(<path {...props} d="M36 50 L64 50 L72 110 L28 110 Z M40 55 L38 108 M50 55 L50 108 M60 55 L62 108" />);
    case 'trouser':
      return wrap(<path {...props} d="M36 30 L64 30 L66 60 L62 115 L52 115 L50 65 L48 115 L38 115 L34 60 Z" />);
    case 'jean':
      return wrap(<path {...props} d="M36 28 L64 28 L66 58 L62 118 L52 118 L50 63 L48 118 L38 118 L34 58 Z" />);
    case 'boot':
      return wrap(<path {...props} d="M40 40 L56 40 L56 80 L70 88 L70 100 L30 100 L30 88 L40 82 Z" />);
    default:
      return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Tab bar — bottom navigation, 4 items
// ─────────────────────────────────────────────────────────────
function TabBar({ active, onChange }) {
  const tabs = [
    { id: 'closet',  label: 'ARMARIO',  icon: Icon.tabCloset },
    { id: 'scan',    label: 'ESCANEAR', icon: Icon.tabScan },
    { id: 'outfits', label: 'OUTFITS',  icon: Icon.tabOutfits },
    { id: 'profile', label: 'PERFIL',   icon: Icon.tabProfile },
  ];
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0,
      borderTop: `1px solid ${C.line}`, background: '#fff',
      paddingTop: 10, paddingBottom: 28, // home-indicator safe area
      display: 'flex', justifyContent: 'space-around',
      zIndex: 30,
    }}>
      {tabs.map(t => {
        const on = t.id === active;
        return (
          <button key={t.id} onClick={() => onChange && onChange(t.id)} style={{
            background: 'none', border: 'none', padding: '2px 6px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
            cursor: 'pointer',
          }}>
            {t.icon(on)}
            <span style={{
              fontFamily: SANS, fontSize: 9, letterSpacing: '0.18em', fontWeight: 400,
              color: on ? '#000' : '#999',
            }}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Status bar (simple, minimal) — 44px tall
function StatusBar({ dark = false }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div style={{
      height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 28px', fontFamily: SANS, fontSize: 14, fontWeight: 600, color: c,
      position: 'relative', zIndex: 40,
    }}>
      <span>9:41</span>
      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <svg width="17" height="10" viewBox="0 0 17 10" fill={c}>
          <rect x="0" y="6" width="3" height="4" rx="0.5"/>
          <rect x="4.5" y="4" width="3" height="6" rx="0.5"/>
          <rect x="9" y="2" width="3" height="8" rx="0.5"/>
          <rect x="13.5" y="0" width="3" height="10" rx="0.5"/>
        </svg>
        <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
          <rect x="0.5" y="0.5" width="18" height="10" rx="2" stroke={c} strokeOpacity="0.5"/>
          <rect x="2" y="2" width="15" height="7" rx="1" fill={c}/>
          <path d="M20 3v5c0.7-0.3 1.2-1 1.2-2.5S20.7 3.3 20 3z" fill={c} fillOpacity="0.5"/>
        </svg>
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 1 — ARMARIO (Closet)
// ─────────────────────────────────────────────────────────────
function ClosetScreen({ onOpenItem, onTab, active }) {
  const cats = ['TODO', 'TOPS', 'PANTALONES', 'VESTIDOS', 'CALZADO', 'ACCESORIOS'];
  const [cat, setCat] = React.useState('TODO');
  const items = cat === 'TODO' ? GARMENTS : GARMENTS.filter(g => g.cat === cat);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <StatusBar />

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 22px 14px', position: 'relative',
      }}>
        <button style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer' }}>
          {Icon.filter(20, '#000')}
        </button>
        <div style={{
          fontFamily: SERIF, fontSize: 24, fontWeight: 400, letterSpacing: '-0.01em',
          color: C.ink,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <img src={(window.__resources && window.__resources.logo) || "assets/mycloset_logo.png"} alt=""
            style={{ width: 22, height: 22, objectFit: 'contain', filter: 'invert(1)' }} />
          <span style={{ fontStyle: 'italic' }}>myCloset</span>
        </div>
        <button style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer' }}>
          {Icon.search(20, '#000')}
        </button>
      </div>

      {/* Category filter chips */}
      <div style={{
        display: 'flex', gap: 22, padding: '4px 22px 12px',
        overflowX: 'auto', whiteSpace: 'nowrap',
        borderBottom: `1px solid ${C.line}`,
      }} className="no-scrollbar">
        {cats.map(k => {
          const on = k === cat;
          return (
            <button key={k} onClick={() => setCat(k)} style={{
              background: 'none', border: 'none', padding: '6px 0',
              borderBottom: on ? '1px solid #000' : '1px solid transparent',
              fontFamily: SANS, fontSize: 10.5, letterSpacing: '0.18em', fontWeight: 400,
              color: on ? '#000' : '#999', cursor: 'pointer',
            }}>{k}</button>
          );
        })}
      </div>

      {/* Counter */}
      <div style={{
        display: 'flex', justifyContent: 'flex-end',
        padding: '14px 22px 12px',
        fontFamily: SANS, fontSize: 11, color: C.sub, letterSpacing: '0.04em',
      }}>
        {items.length === 1 ? '1 prenda' : `${items.length} prendas`}
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 22px 100px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 14, rowGap: 28 }}>
          {items.map(it => (
            <button key={it.id} onClick={() => onOpenItem && onOpenItem(it)} style={{
              background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer',
            }}>
              <Silhouette type={it.silhouette} tone={it.tone} />
              <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 12, color: '#000', lineHeight: 1.35 }}>
                {it.name}
              </div>
              <div style={{ marginTop: 2, fontFamily: SANS, fontSize: 11, color: C.sub }}>
                {it.brand}
              </div>
            </button>
          ))}
        </div>
      </div>

      <TabBar active={active} onChange={onTab} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 2 — SCANNER (camera overlay)
// ─────────────────────────────────────────────────────────────
function ScannerScreen({ onCancel, onDetected, onTab, active }) {
  const [progress, setProgress] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => {
      setProgress(p => {
        if (p >= 1) {
          clearInterval(t);
          setTimeout(() => onDetected && onDetected(), 350);
          return 1;
        }
        return p + 0.012;
      });
    }, 40);
    return () => clearInterval(t);
  }, [onDetected]);

  const FRAME_W = 240, FRAME_H = 320, CORNER = 22, STROKE = 1.25;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', color: '#fff', overflow: 'hidden' }}>
      {/* faux camera — subtle gradient + grain */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(circle at 50% 45%, #1a1a1a 0%, #000 70%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay',
        backgroundImage: 'repeating-conic-gradient(from 0deg at 50% 50%, #fff 0 2deg, transparent 2deg 8deg)',
      }} />
      {/* simulated label silhouette through viewfinder */}
      <div style={{
        position: 'absolute', left: '50%', top: '44%', transform: 'translate(-50%,-50%)',
        width: 140, height: 90, background: 'rgba(255,255,255,0.05)',
        border: '0.5px solid rgba(255,255,255,0.08)',
      }} />

      <div style={{ position: 'relative', zIndex: 5 }}>
        <StatusBar dark />
      </div>

      {/* Cancel */}
      <button onClick={onCancel} style={{
        position: 'absolute', top: 52, left: 22, zIndex: 10,
        background: 'none', border: 'none', padding: 6, cursor: 'pointer',
        fontFamily: SERIF, fontSize: 28, color: '#fff', fontWeight: 300, lineHeight: 1,
      }}>×</button>

      {/* Scan frame */}
      <div style={{
        position: 'absolute', left: '50%', top: '44%', transform: 'translate(-50%,-50%)',
        width: FRAME_W, height: FRAME_H, pointerEvents: 'none',
      }}>
        {/* 4 corners */}
        {[
          { t: 0, l: 0, b: null, r: null, rot: 0 },
          { t: 0, l: null, b: null, r: 0, rot: 90 },
          { t: null, l: null, b: 0, r: 0, rot: 180 },
          { t: null, l: 0, b: 0, r: null, rot: 270 },
        ].map((p, i) => (
          <svg key={i} width={CORNER} height={CORNER} style={{
            position: 'absolute', top: p.t, left: p.l, bottom: p.b, right: p.r,
            transform: `rotate(${p.rot}deg)`,
          }}>
            <path d={`M0 ${CORNER} L0 0 L${CORNER} 0`} stroke="#fff" strokeWidth={STROKE} fill="none" />
          </svg>
        ))}
      </div>

      {/* Label under frame */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: '73%',
        textAlign: 'center',
        fontFamily: SANS, fontSize: 11, letterSpacing: '0.22em', color: '#fff', fontWeight: 300,
      }}>
        APUNTA A LA ETIQUETA
      </div>

      {/* Progress bar */}
      <div style={{
        position: 'absolute', left: '50%', top: '76%', transform: 'translateX(-50%)',
        width: FRAME_W, height: 1, background: 'rgba(255,255,255,0.15)',
      }}>
        <div style={{
          height: '100%', width: `${progress * 100}%`, background: '#fff',
          transition: 'width 40ms linear',
        }} />
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 'calc(76% + 14px)',
        textAlign: 'center',
        fontFamily: SANS, fontSize: 9.5, letterSpacing: '0.26em', color: 'rgba(255,255,255,0.45)', fontWeight: 300,
      }}>
        BUSCANDO
      </div>

      {/* Footer wordmark */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 110,
        textAlign: 'center',
        fontFamily: SERIF, fontStyle: 'italic', fontSize: 15,
        color: 'rgba(255,255,255,0.3)', letterSpacing: '0.01em',
      }}>
        myCloset
      </div>

      <TabBar active={active} onChange={onTab} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 3 — SCAN RESULT
// ─────────────────────────────────────────────────────────────
function ScanResultScreen({ onBack, onOpen3D, onAdd, onTab, active }) {
  const item = {
    brand: 'ATELIER NORD',
    name: 'Camisa de popelín',
    cat: 'Camiseta · Talla M',
    tone: '#EFECE7',
    silhouette: 'blouse',
  };
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <StatusBar />

      {/* Top bar with back */}
      <div style={{
        position: 'absolute', top: 44, left: 0, right: 0, zIndex: 15,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 22px',
      }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer' }}>
          {Icon.arrowLeft(20, '#000')}
        </button>
        <span style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.22em', color: '#999' }}>
          RESULTADO
        </span>
        <span style={{ width: 32 }} />
      </div>

      {/* Product image — 60% */}
      <div style={{ height: '60%', background: item.tone, position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Silhouette type={item.silhouette} tone={item.tone} />
        </div>
      </div>

      {/* Detail */}
      <div style={{ flex: 1, padding: '20px 22px 100px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontFamily: SANS, fontSize: 10.5, letterSpacing: '0.22em', color: C.sub }}>
          {item.brand}
        </div>
        <div style={{
          marginTop: 8, fontFamily: SERIF, fontSize: 26, color: '#000',
          fontWeight: 400, lineHeight: 1.15, letterSpacing: '-0.01em',
        }}>
          {item.name}
        </div>
        <div style={{ marginTop: 8, fontFamily: SANS, fontSize: 12, color: C.sub }}>
          {item.cat}
        </div>

        <div style={{ height: 1, background: C.line, margin: '18px 0 16px' }} />

        {/* 3D button — bordered */}
        <button onClick={onOpen3D} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          border: '1px solid #000', background: 'transparent',
          padding: '14px 16px', cursor: 'pointer',
          fontFamily: SANS, fontSize: 11, letterSpacing: '0.22em', color: '#000', fontWeight: 400,
        }}>
          {Icon.cube(14, '#000')}
          VER EN 3D
        </button>

        {/* Primary */}
        <button onClick={onAdd} style={{
          marginTop: 10,
          border: 'none', background: '#000', color: '#fff',
          padding: '16px 16px', cursor: 'pointer',
          fontFamily: SANS, fontSize: 11, letterSpacing: '0.22em', fontWeight: 500,
        }}>
          AÑADIR AL ARMARIO
        </button>

        {/* Tertiary */}
        <button style={{
          marginTop: 14, background: 'none', border: 'none', padding: 6, cursor: 'pointer',
          fontFamily: SANS, fontSize: 12, color: '#000', textDecoration: 'underline', textUnderlineOffset: 3,
        }}>
          No es esta prenda
        </button>
      </div>

      <TabBar active={active} onChange={onTab} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 4 — 3D VIEWER
// ─────────────────────────────────────────────────────────────
function ThreeDViewer({ onBack, onTab, active }) {
  const [angle, setAngle] = React.useState(0); // 0=front, 1=side, 2=back
  const [rot, setRot] = React.useState(0);
  const dragRef = React.useRef(null);

  React.useEffect(() => {
    const el = dragRef.current;
    if (!el) return;
    let startX = 0; let startRot = 0; let dragging = false;
    const down = e => {
      dragging = true; startX = (e.touches ? e.touches[0].clientX : e.clientX); startRot = rot;
    };
    const move = e => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      setRot(startRot + (x - startX) * 0.6);
    };
    const up = () => { dragging = false; };
    el.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    el.addEventListener('touchstart', down);
    window.addEventListener('touchmove', move);
    window.addEventListener('touchend', up);
    return () => {
      el.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      el.removeEventListener('touchstart', down);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
  }, [rot]);

  // Derive a wireframe-ish 3D look with CSS transforms — three "layers"
  const appliedRot = rot + (angle === 1 ? 90 : angle === 2 ? 180 : 0);

  return (
    <div style={{ position: 'absolute', inset: 0, background: C.dark, color: '#fff', overflow: 'hidden' }}>
      <StatusBar dark />

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 22px 14px',
      }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer' }}>
          {Icon.arrowLeft(20, '#fff')}
        </button>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, color: '#fff' }}>
          Camisa de popelín
        </div>
        <button style={{
          background: 'none', border: 'none', padding: 6, cursor: 'pointer',
          fontFamily: SANS, fontSize: 10.5, letterSpacing: '0.22em', color: '#fff',
        }}>GUARDAR</button>
      </div>

      {/* 3D stage */}
      <div ref={dragRef} style={{
        position: 'absolute', left: 0, right: 0, top: '17%', bottom: '24%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        perspective: '900px', cursor: 'grab', userSelect: 'none',
      }}>
        {/* floating shadow */}
        <div style={{
          position: 'absolute', bottom: '18%', left: '50%', transform: 'translateX(-50%)',
          width: 180, height: 14, borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)',
          filter: 'blur(4px)',
        }} />

        {/* 3D blouse silhouette — stacked depth slabs with transforms */}
        <div style={{
          width: 180, height: 240,
          transformStyle: 'preserve-3d', transform: `rotateY(${appliedRot}deg) rotateX(-6deg)`,
          animation: 'floaty 3.6s ease-in-out infinite',
        }}>
          {[0, 1, 2, 3, 4].map(z => (
            <svg key={z} viewBox="0 0 100 133" style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              transform: `translateZ(${(z - 2) * 6}px)`,
              opacity: 0.85 - Math.abs(z - 2) * 0.15,
            }}>
              <path
                d="M32 42 L27 30 L42 22 Q50 32 58 22 L73 30 L68 42 L66 44 L66 108 L34 108 L34 44 Z"
                fill="none" stroke="#fff" strokeWidth="0.6" strokeOpacity="0.75"
              />
            </svg>
          ))}
          {/* solid fill backing */}
          <svg viewBox="0 0 100 133" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'translateZ(-14px)' }}>
            <path
              d="M32 42 L27 30 L42 22 Q50 32 58 22 L73 30 L68 42 L66 44 L66 108 L34 108 L34 44 Z"
              fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.4"
            />
          </svg>
        </div>
        <style>{`@keyframes floaty { 0%,100% { transform: translateY(0);} 50% { transform: translateY(-6px);} }`}</style>
      </div>

      {/* Drag hint */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: '60%',
        textAlign: 'center',
        fontFamily: SANS, fontSize: 10, letterSpacing: '0.26em',
        color: 'rgba(255,255,255,0.4)', fontWeight: 300, pointerEvents: 'none',
      }}>
        ARRASTRA PARA ROTAR
      </div>

      {/* Angle thumbnails */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 110,
        display: 'flex', justifyContent: 'center', gap: 12,
      }}>
        {['FRONTAL', 'LATERAL', 'TRASERO'].map((lbl, i) => {
          const on = i === angle;
          return (
            <button key={lbl} onClick={() => { setAngle(i); setRot(0); }} style={{
              background: 'transparent', border: on ? '1px solid #fff' : '1px solid rgba(255,255,255,0.18)',
              width: 72, height: 86, padding: 0, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
              paddingTop: 6, paddingBottom: 6,
            }}>
              <svg viewBox="0 0 100 133" width="40" height="54">
                <path
                  d="M32 42 L27 30 L42 22 Q50 32 58 22 L73 30 L68 42 L66 44 L66 108 L34 108 L34 44 Z"
                  fill="none" stroke={on ? '#fff' : 'rgba(255,255,255,0.35)'} strokeWidth="0.8"
                  transform={i === 1 ? 'scale(0.5,1) translate(50,0)' : i === 2 ? 'scale(-1,1) translate(-100,0)' : ''}
                />
              </svg>
              <span style={{
                fontFamily: SANS, fontSize: 8.5, letterSpacing: '0.22em',
                color: on ? '#fff' : 'rgba(255,255,255,0.5)',
              }}>{lbl}</span>
            </button>
          );
        })}
      </div>

      {/* Dark-themed tab bar variant */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        borderTop: `1px solid rgba(255,255,255,0.08)`, background: C.dark,
        paddingTop: 10, paddingBottom: 28,
        display: 'flex', justifyContent: 'space-around',
      }}>
        {[
          { id: 'closet',  label: 'ARMARIO' },
          { id: 'scan',    label: 'ESCANEAR' },
          { id: 'outfits', label: 'OUTFITS' },
          { id: 'profile', label: 'PERFIL' },
        ].map(t => (
          <button key={t.id} onClick={() => onTab && onTab(t.id)} style={{
            background: 'none', border: 'none', padding: '2px 6px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
            cursor: 'pointer',
          }}>
            {t.id === 'closet' && Icon.tabCloset(false)}
            {t.id === 'scan' && Icon.tabScan(false)}
            {t.id === 'outfits' && Icon.tabOutfits(false)}
            {t.id === 'profile' && Icon.tabProfile(false)}
            <span style={{
              fontFamily: SANS, fontSize: 9, letterSpacing: '0.18em',
              color: 'rgba(255,255,255,0.4)',
            }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 5 — OUTFITS
// ─────────────────────────────────────────────────────────────
function OutfitsScreen({ onTab, active }) {
  const outfits = [
    { id: 'o1', date: '24 abr 2026', pieces: 3, items: [{ t: 'blouse', tn: '#EFECE7' }, { t: 'trouser', tn: '#E8E5DE' }, { t: 'boot', tn: '#E7E4DD' }] },
    { id: 'o2', date: '22 abr 2026', pieces: 3, items: [{ t: 'tee', tn: '#EEEBE6' }, { t: 'jean', tn: '#E9E6DF' }, { t: 'boot', tn: '#E7E4DD' }] },
    { id: 'o3', date: '19 abr 2026', pieces: 3, items: [{ t: 'coat', tn: '#E5E2DC' }, { t: 'dress', tn: '#EFECE7' }, { t: 'boot', tn: '#E7E4DD' }] },
    { id: 'o4', date: '14 abr 2026', pieces: 3, items: [{ t: 'blouse', tn: '#F1EEE9' }, { t: 'skirt', tn: '#EBE8E2' }, { t: 'boot', tn: '#E7E4DD' }] },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <StatusBar />

      <div style={{ padding: '20px 22px 10px' }}>
        <div style={{
          fontFamily: SERIF, fontSize: 34, fontWeight: 400, color: '#000',
          letterSpacing: '-0.02em', lineHeight: 1,
        }}>Outfits</div>
        <div style={{ marginTop: 6, fontFamily: SANS, fontSize: 12, color: C.sub }}>
          12 looks guardados
        </div>
      </div>

      <div style={{ height: 1, background: C.line, margin: '12px 22px 0' }} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px 120px' }}>
        {outfits.map((o, i) => (
          <div key={o.id} style={{ marginBottom: 28 }}>
            <div style={{
              width: '100%', aspectRatio: '16 / 9', background: C.bg2,
              display: 'flex',
            }}>
              {o.items.map((it, j) => (
                <div key={j} style={{
                  flex: 1, borderLeft: j === 0 ? 'none' : `1px solid ${C.line}`,
                  background: it.tn, position: 'relative', overflow: 'hidden',
                }}>
                  <SilhouetteShape type={it.t} />
                </div>
              ))}
            </div>
            <div style={{
              marginTop: 10,
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              fontFamily: SANS, fontSize: 11, color: C.sub,
            }}>
              <span style={{ letterSpacing: '0.02em' }}>{o.date}</span>
              <span style={{ letterSpacing: '0.18em' }}>{o.pieces} PRENDAS</span>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button style={{
        position: 'absolute', right: 22, bottom: 110, zIndex: 20,
        width: 48, height: 48, borderRadius: '50%', background: '#000', color: '#fff',
        border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 6px 22px rgba(0,0,0,0.18)',
      }}>
        {Icon.plus(18, '#fff')}
      </button>

      <TabBar active={active} onChange={onTab} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN 6 — PROFILE
// ─────────────────────────────────────────────────────────────
function ProfileScreen({ onTab, active }) {
  const rows = [
    'Mis tallas',
    'Estilo preferido',
    'Marcas favoritas',
    'Historial de escaneos',
    'Ajustes',
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>
      <StatusBar />

      <div style={{ padding: '20px 22px 20px' }}>
        <div style={{
          fontFamily: SERIF, fontSize: 34, fontWeight: 400, color: '#000',
          letterSpacing: '-0.02em', lineHeight: 1,
        }}>Perfil</div>
      </div>

      <div style={{ height: 1, background: C.line }} />

      {/* User block */}
      <div style={{ padding: '28px 22px 30px', display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: '#000',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontFamily: SERIF, fontStyle: 'italic', fontSize: 26, fontWeight: 400,
        }}>E</div>
        <div>
          <div style={{
            fontFamily: SERIF, fontSize: 20, color: '#000', fontWeight: 400,
            letterSpacing: '-0.01em',
          }}>Elena Vargas</div>
          <div style={{ marginTop: 4, fontFamily: SANS, fontSize: 12, color: C.sub }}>
            elena.vargas@mail.com
          </div>
        </div>
      </div>

      <div style={{ height: 1, background: C.line }} />

      {/* Section label */}
      <div style={{
        padding: '22px 22px 10px',
        fontFamily: SANS, fontSize: 10, letterSpacing: '0.22em', color: C.sub,
      }}>
        CUENTA
      </div>

      {/* List */}
      <div style={{ padding: '0 22px', flex: 1, overflowY: 'auto' }}>
        {rows.map((r, i) => (
          <div key={r} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '18px 0',
            borderBottom: i < rows.length - 1 ? `1px solid ${C.line}` : 'none',
            fontFamily: SANS, fontSize: 14, color: '#000',
          }}>
            <span>{r}</span>
            {Icon.chevR(14, '#999')}
          </div>
        ))}

        <div style={{ height: 32 }} />

        <div style={{
          fontFamily: SANS, fontSize: 10, letterSpacing: '0.22em', color: C.sub,
          padding: '8px 0 10px',
        }}>
          SESIÓN
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 0',
          fontFamily: SANS, fontSize: 14, color: '#000',
        }}>
          <span>Cerrar sesión</span>
          {Icon.chevR(14, '#999')}
        </div>

        <div style={{ height: 80 }} />
        <div style={{
          fontFamily: SERIF, fontStyle: 'italic', fontSize: 13,
          color: C.sub, textAlign: 'center', padding: '16px 0',
        }}>
          myCloset · v1.0
        </div>
      </div>

      <TabBar active={active} onChange={onTab} />
    </div>
  );
}

// Expose
Object.assign(window, {
  ClosetScreen, ScannerScreen, ScanResultScreen, ThreeDViewer, OutfitsScreen, ProfileScreen,
  TabBar, StatusBar, Icon, C, SERIF, SANS, GARMENTS,
});
