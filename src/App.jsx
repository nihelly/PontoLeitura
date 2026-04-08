/**
 * PontoLeitura — App.jsx
 * SPA completa: Home, Catálogo, Produto, Carrinho, Checkout,
 * Autenticação, Perfil e todas as funcionalidades.
 *
 * Dependências necessárias:
 *   npm install @supabase/supabase-js zustand react-router-dom
 *               @tanstack/react-query react-hook-form @hookform/resolvers zod
 *               sonner qrcode.react
 *
 * Adicione no index.html <head>:
 *   <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Lora:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
 */

import React, {
  useState, useEffect, useRef, useCallback, createContext, useContext,
} from 'react';

// ─── SUPABASE ────────────────────────────────────────────────────────────────
// Instale: npm install @supabase/supabase-js
// e configure seu .env com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
let supabase = null;
try {
  const { createClient } = await import('@supabase/supabase-js');
  supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL || '',
    import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  );
} catch {
  // Supabase não disponível — app roda com dados mock
}

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const CSS = `
  :root {
    --cream:      #faf8f4;
    --cream-dark: #f0ebe0;
    --ink:        #1a1612;
    --ink-muted:  #5a5248;
    --ink-light:  #9a8f85;
    --navy:       #1a3557;
    --navy-mid:   #2563a8;
    --navy-light: #d6e8f7;
    --terra:      #b55332;
    --terra-light:#f5e8e2;
    --gold:       #c9922a;
    --gold-light: #fdf3e0;
    --green:      #2d6a4f;
    --green-light:#d8ede5;
    --border:     rgba(26,22,18,.1);
    --shadow-sm:  0 1px 4px rgba(26,22,18,.08);
    --shadow-md:  0 4px 16px rgba(26,22,18,.12);
    --shadow-lg:  0 8px 32px rgba(26,22,18,.16);
    --radius:     8px;
    --radius-lg:  14px;
    --radius-xl:  20px;
    --font-display: 'Playfair Display', Georgia, serif;
    --font-body:    'Lora', Georgia, serif;
    --font-ui:      'DM Sans', system-ui, sans-serif;
    --transition:   .2s cubic-bezier(.4,0,.2,1);
  }
  [data-theme="dark"] {
    --cream:      #1a1612;
    --cream-dark: #221e19;
    --ink:        #f0ebe0;
    --ink-muted:  #b8a898;
    --ink-light:  #7a6e64;
    --navy-light: #12243a;
    --terra-light:#2d1a12;
    --gold-light: #2a1e08;
    --green-light:#0d2219;
    --border:     rgba(240,235,224,.1);
    --shadow-sm:  0 1px 4px rgba(0,0,0,.3);
    --shadow-md:  0 4px 16px rgba(0,0,0,.4);
    --shadow-lg:  0 8px 32px rgba(0,0,0,.5);
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { font-size: 16px; scroll-behavior: smooth; }
  body {
    font-family: var(--font-ui);
    background: var(--cream);
    color: var(--ink);
    line-height: 1.6;
    transition: background var(--transition), color var(--transition);
    overflow-x: hidden;
  }
  h1,h2,h3,h4 { font-family: var(--font-display); font-weight: 600; line-height: 1.25; }
  p { font-family: var(--font-body); }
  a { color: inherit; text-decoration: none; }
  button { cursor: pointer; border: none; background: none; font-family: var(--font-ui); }
  img { max-width: 100%; display: block; }
  input, select, textarea {
    font-family: var(--font-ui);
    font-size: 14px;
    border: 1.5px solid var(--border);
    border-radius: var(--radius);
    background: var(--cream);
    color: var(--ink);
    padding: 10px 14px;
    width: 100%;
    transition: border-color var(--transition), box-shadow var(--transition);
    outline: none;
  }
  input:focus, select:focus, textarea:focus {
    border-color: var(--navy-mid);
    box-shadow: 0 0 0 3px var(--navy-light);
  }
  input::placeholder { color: var(--ink-light); }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  /* Animations */
  @keyframes fadeIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }
  @keyframes slideIn { from { transform:translateX(100%) } to { transform:none } }
  @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.5 } }
  @keyframes spin { to { transform:rotate(360deg) } }
  @keyframes shimmer {
    0% { background-position: -200% 0 }
    100% { background-position: 200% 0 }
  }
  @keyframes bounceIn {
    0% { transform:scale(0); opacity:0 }
    60% { transform:scale(1.2) }
    100% { transform:scale(1); opacity:1 }
  }
  @keyframes countdown {
    from { stroke-dashoffset: 0 }
    to   { stroke-dashoffset: 220 }
  }

  .animate-fade { animation: fadeIn .35s ease both; }
  .animate-spin { animation: spin 1s linear infinite; }

  /* Utilities */
  .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
`;

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: '1', name: 'Romance', slug: 'romance', icon: '♡' },
  { id: '2', name: 'Ficção Científica', slug: 'ficcao-cientifica', icon: '◎' },
  { id: '3', name: 'Autoajuda', slug: 'autoajuda', icon: '✦' },
  { id: '4', name: 'Suspense', slug: 'suspense', icon: '◈' },
  { id: '5', name: 'História', slug: 'historia', icon: '◉' },
  { id: '6', name: 'Infantil', slug: 'infantil', icon: '✿' },
  { id: '7', name: 'Filosofia', slug: 'filosofia', icon: '◇' },
  { id: '8', name: 'Poesia', slug: 'poesia', icon: '❧' },
];

const BOOKS = [
  { id: '1', title: 'A Paixão Segundo G.H.', slug: 'a-paixao-segundo-gh', author: 'Clarice Lispector', publisher: 'Rocco', category: 'romance', price: 39.90, originalPrice: 59.90, cover: null, isBestseller: true, isFirstOffer: false, stock: 15, description: 'Uma das obras mais intensas de Clarice Lispector, narrada em primeira pessoa pela personagem G.H., que vivencia uma transformação existencial ao confrontar uma barata em seu apartamento. Um mergulho profundo na consciência humana.', rating: 4.8, reviews: 312 },
  { id: '2', title: 'Dom Casmurro', slug: 'dom-casmurro', author: 'Machado de Assis', publisher: 'Companhia das Letras', category: 'romance', price: 29.90, originalPrice: null, cover: null, isBestseller: true, isFirstOffer: true, stock: 40, description: 'O ciúme obsessivo de Bentinho por Capitu é um dos temas mais debatidos da literatura brasileira. Será que Capitu traiu Dom Casmurro? Uma das maiores obras do Realismo brasileiro.', rating: 4.9, reviews: 1240 },
  { id: '3', title: 'O Guia do Mochileiro das Galáxias', slug: 'guia-mochileiro-galaxias', author: 'Douglas Adams', publisher: 'Arqueiro', category: 'ficcao-cientifica', price: 44.90, originalPrice: 55.00, cover: null, isBestseller: true, isFirstOffer: false, stock: 22, description: 'Uma aventura cômica pelo universo após a Terra ser demolida para dar lugar a uma autoestrada intergaláctica. Humor e filosofia de forma magistral.', rating: 4.7, reviews: 876 },
  { id: '4', title: 'Neuromancer', slug: 'neuromancer', author: 'William Gibson', publisher: 'Aleph', category: 'ficcao-cientifica', price: 49.90, originalPrice: null, cover: null, isBestseller: false, isFirstOffer: true, stock: 18, description: 'O romance fundador do cyberpunk. Case, um hacker contratado por uma inteligência artificial misteriosa para realizar o maior golpe cibernético de todos os tempos.', rating: 4.5, reviews: 534 },
  { id: '5', title: 'O Poder do Hábito', slug: 'poder-do-habito', author: 'Charles Duhigg', publisher: 'Objetiva', category: 'autoajuda', price: 54.90, originalPrice: 69.90, cover: null, isBestseller: true, isFirstOffer: false, stock: 30, description: 'Por que fazemos o que fazemos? Jornalista do New York Times revela a ciência por trás da formação dos hábitos e como podemos mudá-los.', rating: 4.6, reviews: 2100 },
  { id: '6', title: 'Sapiens', slug: 'sapiens', author: 'Yuval Noah Harari', publisher: 'Companhia das Letras', category: 'historia', price: 59.90, originalPrice: 79.90, cover: null, isBestseller: true, isFirstOffer: false, stock: 25, description: 'Uma breve história da humanidade, desde os primeiros humanos na África até o mundo globalizado de hoje. Uma obra que mudou a forma como pensamos sobre nossa espécie.', rating: 4.8, reviews: 3560 },
  { id: '7', title: 'O Assassinato no Expresso do Oriente', slug: 'assassinato-expresso-oriente', author: 'Agatha Christie', publisher: 'Globo', category: 'suspense', price: 34.90, originalPrice: null, cover: null, isBestseller: false, isFirstOffer: true, stock: 20, description: 'Hércule Poirot, o famoso detetive belga, viaja no Expresso do Oriente quando um misterioso assassinato acontece no meio da noite. Todos são suspeitos.', rating: 4.9, reviews: 892 },
  { id: '8', title: 'O Pequeno Príncipe', slug: 'o-pequeno-principe', author: 'Antoine de Saint-Exupéry', publisher: 'Agir', category: 'infantil', price: 24.90, originalPrice: 35.00, cover: null, isBestseller: true, isFirstOffer: false, stock: 50, description: 'Um dos livros mais vendidos da história. A história de um príncipe que viaja de planeta em planeta e aprende sobre amor, amizade e o que realmente importa na vida.', rating: 4.9, reviews: 5430 },
  { id: '9', title: 'Assim Falou Zaratustra', slug: 'assim-falou-zaratustra', author: 'Friedrich Nietzsche', publisher: 'Martin Claret', category: 'filosofia', price: 42.90, originalPrice: null, cover: null, isBestseller: false, isFirstOffer: false, stock: 12, description: 'A obra mais famosa de Nietzsche, apresentando os conceitos do super-homem, a vontade de poder e o eterno retorno através da figura do profeta Zaratustra.', rating: 4.6, reviews: 445 },
  { id: '10', title: 'Poemas de Amor', slug: 'poemas-de-amor', author: 'Pablo Neruda', publisher: 'L&PM', category: 'poesia', price: 27.90, originalPrice: 38.00, cover: null, isBestseller: false, isFirstOffer: true, stock: 28, description: 'Uma seleção dos mais belos poemas de amor do Nobel chileno Pablo Neruda, incluindo os inconfundíveis versos dos Vinte poemas de amor e uma canção desesperada.', rating: 4.8, reviews: 723 },
  { id: '11', title: 'Grande Sertão: Veredas', slug: 'grande-sertao-veredas', author: 'João Guimarães Rosa', publisher: 'Nova Fronteira', category: 'romance', price: 65.90, originalPrice: 85.00, cover: null, isBestseller: true, isFirstOffer: false, stock: 8, description: 'Considerado o maior romance da literatura brasileira. O jagunço Riobaldo narra sua vida e seu pacto com o diabo no sertão mineiro.', rating: 4.7, reviews: 987 },
  { id: '12', title: 'Fundação', slug: 'fundacao', author: 'Isaac Asimov', publisher: 'Aleph', category: 'ficcao-cientifica', price: 52.90, originalPrice: null, cover: null, isBestseller: true, isFirstOffer: false, stock: 19, description: 'O primeiro volume da épica saga de Asimov sobre o fim de um império galáctico e os esforços para preservar o conhecimento humano.', rating: 4.8, reviews: 1543 },
];

const BOOK_COLORS = [
  ['#1a3557','#d6e8f7'], ['#b55332','#f5e8e2'], ['#2d6a4f','#d8ede5'],
  ['#6b3d8a','#ede0f7'], ['#c9922a','#fdf3e0'], ['#1a5f7a','#daf0f7'],
  ['#7a3b1e','#f5e0d5'], ['#3d5a2a','#e5f0d5'], ['#4a3b8a','#e5e0f7'],
  ['#8a3b5f','#f7e0ec'], ['#1a4d3a','#d5f0e5'], ['#5a3b1a','#f0e5d5'],
];

// ─── CONTEXTS ────────────────────────────────────────────────────────────────
const ThemeCtx = createContext(null);
const CartCtx  = createContext(null);
const AuthCtx  = createContext(null);
const NavCtx   = createContext(null);

// ─── THEME PROVIDER ───────────────────────────────────────────────────────────
function ThemeProvider({ children }) {
  const [theme, setTheme]    = useState(() => localStorage.getItem('pl-theme') || 'light');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('pl-font') || 'md');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pl-theme', theme);
  }, [theme]);

  useEffect(() => {
    const sizes = { sm: '14px', md: '16px', lg: '18px' };
    document.documentElement.style.fontSize = sizes[fontSize] || '16px';
    localStorage.setItem('pl-font', fontSize);
  }, [fontSize]);

  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <ThemeCtx.Provider value={{ theme, toggle, fontSize, setFontSize }}>
      {children}
    </ThemeCtx.Provider>
  );
}

// ─── CART PROVIDER ────────────────────────────────────────────────────────────
function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pl-cart') || '[]'); } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    localStorage.setItem('pl-cart', JSON.stringify(items));
  }, [items]);

  const add = useCallback((book, qty = 1) => {
    setItems(prev => {
      const ex = prev.find(i => i.book.id === book.id);
      if (ex) return prev.map(i => i.book.id === book.id ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { book, quantity: qty }];
    });
    setLastAdded(book.id);
    setTimeout(() => setLastAdded(null), 1000);
  }, []);

  const remove = useCallback((id) => setItems(prev => prev.filter(i => i.book.id !== id)), []);
  const update = useCallback((id, qty) => {
    if (qty <= 0) { remove(id); return; }
    setItems(prev => prev.map(i => i.book.id === id ? { ...i, quantity: qty } : i));
  }, [remove]);

  const clear = useCallback(() => setItems([]), []);
  const total = items.reduce((s, i) => s + i.book.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartCtx.Provider value={{ items, add, remove, update, clear, total, count, isOpen, setIsOpen, lastAdded }}>
      {children}
    </CartCtx.Provider>
  );
}

// ─── AUTH PROVIDER ────────────────────────────────────────────────────────────
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Restaurar sessão mock
    const saved = localStorage.getItem('pl-user');
    if (saved) try { setUser(JSON.parse(saved)); } catch {}

    // Supabase listener
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) setUser(data.session.user);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
        setUser(session?.user || null);
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user);
        return data.user;
      } else {
        // Mock login
        const u = { id: 'mock-1', email, user_metadata: { full_name: email.split('@')[0] } };
        setUser(u);
        localStorage.setItem('pl-user', JSON.stringify(u));
        return u;
      }
    } finally { setLoading(false); }
  };

  const register = async (email, password, name) => {
    setLoading(true);
    try {
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) throw error;
        setUser(data.user);
        return data.user;
      } else {
        const u = { id: 'mock-1', email, user_metadata: { full_name: name } };
        setUser(u);
        localStorage.setItem('pl-user', JSON.stringify(u));
        return u;
      }
    } finally { setLoading(false); }
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('pl-user');
  };

  const resetPassword = async (email) => {
    if (supabase) return supabase.auth.resetPasswordForEmail(email);
    return { error: null };
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout, resetPassword }}>
      {children}
    </AuthCtx.Provider>
  );
}

// ─── NAV PROVIDER ─────────────────────────────────────────────────────────────
function NavProvider({ children }) {
  const [page, setPage]   = useState('home');
  const [params, setParams] = useState({});
  const [history, setHistory] = useState([{ page: 'home', params: {} }]);

  const navigate = useCallback((to, p = {}) => {
    setPage(to);
    setParams(p);
    setHistory(prev => [...prev, { page: to, params: p }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const back = useCallback(() => {
    setHistory(prev => {
      if (prev.length <= 1) return prev;
      const next = [...prev];
      next.pop();
      const last = next[next.length - 1];
      setPage(last.page);
      setParams(last.params);
      return next;
    });
  }, []);

  return (
    <NavCtx.Provider value={{ page, params, navigate, back }}>
      {children}
    </NavCtx.Provider>
  );
}

// ─── HOOKS ────────────────────────────────────────────────────────────────────
const useTheme = () => useContext(ThemeCtx);
const useCart  = () => useContext(CartCtx);
const useAuth  = () => useContext(AuthCtx);
const useNav   = () => useContext(NavCtx);

// ─── TOAST ───────────────────────────────────────────────────────────────────
const toastCtx = createContext(null);
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return (
    <toastCtx.Provider value={add}>
      {children}
      <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: t.type === 'error' ? 'var(--terra)' : t.type === 'warning' ? 'var(--gold)' : 'var(--green)',
            color: '#fff', padding:'12px 18px', borderRadius:12, boxShadow:'var(--shadow-lg)',
            fontSize:14, fontFamily:'var(--font-ui)', animation:'fadeIn .25s ease',
            display:'flex', alignItems:'center', gap:10, minWidth:220, maxWidth:360,
          }}>
            <span>{t.type === 'error' ? '✕' : t.type === 'warning' ? '!' : '✓'}</span>
            {t.msg}
          </div>
        ))}
      </div>
    </toastCtx.Provider>
  );
}
const useToast = () => useContext(toastCtx);

// ─── UI COMPONENTS ────────────────────────────────────────────────────────────

function Btn({ children, variant = 'primary', size = 'md', style: s = {}, ...props }) {
  const styles = {
    primary:   { background:'var(--navy)', color:'#fff' },
    secondary: { background:'transparent', color:'var(--ink)', border:'1.5px solid var(--border)' },
    terra:     { background:'var(--terra)', color:'#fff' },
    ghost:     { background:'transparent', color:'var(--ink-muted)' },
    danger:    { background:'#c0392b', color:'#fff' },
  };
  const sizes = {
    sm: { padding:'7px 14px', fontSize:13 },
    md: { padding:'10px 20px', fontSize:14 },
    lg: { padding:'14px 28px', fontSize:15 },
  };
  return (
    <button
      style={{
        fontFamily:'var(--font-ui)', fontWeight:500, borderRadius:'var(--radius)',
        border:'none', cursor:'pointer', transition:'all var(--transition)',
        display:'inline-flex', alignItems:'center', gap:8,
        ...styles[variant], ...sizes[size], ...s,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.opacity = '.88';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.opacity = '1';
        e.currentTarget.style.transform = 'none';
      }}
      {...props}
    >
      {children}
    </button>
  );
}

function Badge({ children, color = 'navy' }) {
  const map = {
    navy:  ['var(--navy-light)','var(--navy)'],
    terra: ['var(--terra-light)','var(--terra)'],
    gold:  ['var(--gold-light)','var(--gold)'],
    green: ['var(--green-light)','var(--green)'],
  };
  const [bg, fg] = map[color] || map.navy;
  return (
    <span style={{
      background:bg, color:fg, fontSize:11, fontWeight:600, fontFamily:'var(--font-ui)',
      padding:'3px 9px', borderRadius:20, letterSpacing:'.3px',
    }}>{children}</span>
  );
}

function Spinner() {
  return (
    <div style={{
      width:24, height:24, border:'2.5px solid var(--border)',
      borderTopColor:'var(--navy)', borderRadius:'50%',
      animation:'spin 1s linear infinite',
    }} />
  );
}

function Skeleton({ h = 20, w = '100%', radius = 6 }) {
  return (
    <div style={{
      height:h, width:w, borderRadius:radius,
      background:'linear-gradient(90deg, var(--cream-dark) 25%, var(--cream) 50%, var(--cream-dark) 75%)',
      backgroundSize:'200% 100%',
      animation:'shimmer 1.4s infinite',
    }} />
  );
}

function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position:'fixed', inset:0, background:'rgba(26,22,18,.6)', zIndex:1000,
        display:'flex', alignItems:'center', justifyContent:'center', padding:16,
        backdropFilter:'blur(2px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background:'var(--cream)', borderRadius:'var(--radius-xl)', padding:'28px 32px',
          width:'100%', maxWidth:500, animation:'fadeIn .2s ease', position:'relative',
          boxShadow:'var(--shadow-lg)', maxHeight:'90vh', overflowY:'auto',
        }}
      >
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h3 style={{ fontSize:20 }}>{title}</h3>
          <button onClick={onClose} style={{
            width:32, height:32, borderRadius:'50%', border:'none', background:'var(--cream-dark)',
            cursor:'pointer', fontSize:16, display:'flex', alignItems:'center', justifyContent:'center',
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, error, ...props }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={{ fontSize:13, fontWeight:500, color:'var(--ink-muted)', display:'block', marginBottom:5 }}>{label}</label>}
      <input {...props} style={{
        border: error ? '1.5px solid var(--terra)' : '1.5px solid var(--border)',
        ...props.style,
      }} />
      {error && <span style={{ fontSize:12, color:'var(--terra)', marginTop:4, display:'block' }}>{error}</span>}
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={{ fontSize:13, fontWeight:500, color:'var(--ink-muted)', display:'block', marginBottom:5 }}>{label}</label>}
      <select {...props}>{children}</select>
    </div>
  );
}

// ─── BOOK COVER (gerado por CSS) ──────────────────────────────────────────────
function BookCover({ book, size = 'md' }) {
  const idx = parseInt(book.id) % BOOK_COLORS.length;
  const [bg, fg] = BOOK_COLORS[idx];
  const dims = { sm:[90,130], md:[140,200], lg:[200,290], xl:[260,380] }[size] || [140,200];
  return (
    <div style={{
      width:dims[0], height:dims[1], borderRadius:4, background:bg,
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      padding:12, position:'relative', overflow:'hidden', flexShrink:0,
      boxShadow:'3px 4px 12px rgba(0,0,0,.25)',
    }}>
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:'40%',
        background:'rgba(255,255,255,.06)',
      }} />
      <div style={{
        width:'100%', height:2, background:fg, opacity:.3,
        marginBottom:8,
      }} />
      <p style={{
        color:fg, fontSize: size === 'sm' ? 9 : size === 'xl' ? 14 : 11,
        fontFamily:'var(--font-display)', textAlign:'center', fontWeight:600,
        lineHeight:1.3, opacity:.9, wordBreak:'break-word',
      }}>{book.title}</p>
      <p style={{
        color:fg, fontSize: size === 'sm' ? 8 : 10, opacity:.65,
        fontFamily:'var(--font-ui)', textAlign:'center', marginTop:6,
      }}>{book.author}</p>
      <div style={{
        position:'absolute', bottom:0, left:0, right:0, height:4, background:fg, opacity:.25,
      }} />
    </div>
  );
}

// ─── BOOK CARD ────────────────────────────────────────────────────────────────
function BookCard({ book, layout = 'grid' }) {
  const { add, lastAdded } = useCart();
  const { navigate } = useNav();
  const toast = useToast();
  const isAdded = lastAdded === book.id;
  const discount = book.originalPrice
    ? Math.round((1 - book.price / book.originalPrice) * 100)
    : null;

  const handleAdd = (e) => {
    e.stopPropagation();
    add(book);
    toast(`"${book.title}" adicionado ao carrinho!`);
  };

  if (layout === 'list') {
    return (
      <div
        onClick={() => navigate('product', { book })}
        style={{
          display:'flex', gap:16, padding:'16px 0', borderBottom:'1px solid var(--border)',
          cursor:'pointer', transition:'background var(--transition)',
        }}
        onMouseEnter={e => e.currentTarget.style.paddingLeft = '8px'}
        onMouseLeave={e => e.currentTarget.style.paddingLeft = '0'}
      >
        <BookCover book={book} size="sm" />
        <div style={{ flex:1 }}>
          <h4 style={{ fontSize:16, marginBottom:4 }}>{book.title}</h4>
          <p style={{ fontSize:13, color:'var(--ink-muted)', marginBottom:8 }}>{book.author} · {book.publisher}</p>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:18, fontWeight:600, color:'var(--navy)' }}>
              R$ {book.price.toFixed(2).replace('.',',')}
            </span>
            {book.originalPrice && (
              <span style={{ fontSize:13, color:'var(--ink-light)', textDecoration:'line-through' }}>
                R$ {book.originalPrice.toFixed(2).replace('.',',')}
              </span>
            )}
          </div>
        </div>
        <Btn variant="terra" size="sm" onClick={handleAdd}>+ Carrinho</Btn>
      </div>
    );
  }

  return (
    <div
      onClick={() => navigate('product', { book })}
      style={{
        background:'var(--cream)', borderRadius:'var(--radius-lg)',
        border:'1px solid var(--border)', overflow:'hidden',
        cursor:'pointer', transition:'all var(--transition)',
        animation:'fadeIn .3s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'none';
      }}
    >
      <div style={{
        display:'flex', justifyContent:'center', padding:'20px 20px 0',
        background:'var(--cream-dark)', position:'relative',
      }}>
        <BookCover book={book} size="md" />
        {discount && (
          <div style={{
            position:'absolute', top:10, right:10,
            background:'var(--terra)', color:'#fff',
            fontSize:11, fontWeight:700, padding:'4px 8px', borderRadius:20,
          }}>−{discount}%</div>
        )}
        {book.isFirstOffer && (
          <div style={{
            position:'absolute', top:10, left:10,
            background:'var(--gold)', color:'#fff',
            fontSize:10, fontWeight:700, padding:'3px 8px', borderRadius:20,
          }}>1ª COMPRA</div>
        )}
      </div>
      <div style={{ padding:'14px 16px 16px' }}>
        <h4 style={{ fontSize:14, marginBottom:3, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
          {book.title}
        </h4>
        <p style={{ fontSize:12, color:'var(--ink-muted)', marginBottom:10 }}>{book.author}</p>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:17, fontWeight:600, color:'var(--navy)' }}>
              R$ {book.price.toFixed(2).replace('.',',')}
            </div>
            {book.originalPrice && (
              <div style={{ fontSize:11, color:'var(--ink-light)', textDecoration:'line-through' }}>
                R$ {book.originalPrice.toFixed(2).replace('.',',')}
              </div>
            )}
          </div>
          <button
            onClick={handleAdd}
            style={{
              background: isAdded ? 'var(--green)' : 'var(--navy)',
              color:'#fff', border:'none', borderRadius:'var(--radius)',
              padding:'8px 14px', fontSize:12, fontWeight:500, cursor:'pointer',
              transition:'all var(--transition)',
              transform: isAdded ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            {isAdded ? '✓ Ok!' : '+ Carrinho'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header() {
  const { theme, toggle } = useTheme();
  const { count, setIsOpen } = useCart();
  const { user, logout } = useAuth();
  const { navigate } = useNav();
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef();

  useEffect(() => {
    if (search.length < 2) { setSuggestions([]); return; }
    const q = search.toLowerCase();
    setSuggestions(
      BOOKS.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q)
      ).slice(0, 5)
    );
  }, [search]);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search) {
      navigate('catalog', { search });
      setSearch('');
      setSuggestions([]);
    }
  };

  return (
    <header style={{
      background:'var(--cream)', borderBottom:'1px solid var(--border)',
      position:'sticky', top:0, zIndex:100,
      boxShadow:'var(--shadow-sm)',
    }}>
      {/* Top bar */}
      <div style={{
        background:'var(--navy)', color:'#fff',
        fontSize:12, textAlign:'center', padding:'6px',
        fontFamily:'var(--font-ui)',
      }}>
        Frete grátis para compras acima de R$ 99 · Parcele em até 12x sem juros
      </div>

      {/* Main nav */}
      <div style={{
        maxWidth:1280, margin:'0 auto', padding:'12px 24px',
        display:'flex', alignItems:'center', gap:16,
      }}>
        {/* Logo */}
        <button onClick={() => navigate('home')} style={{
          fontFamily:'var(--font-display)', fontSize:22, fontWeight:700,
          color:'var(--navy)', background:'none', border:'none', cursor:'pointer',
          whiteSpace:'nowrap',
        }}>
          Ponto<span style={{ color:'var(--terra)' }}>Leitura</span>
        </button>

        {/* Search */}
        <div style={{ flex:1, position:'relative', maxWidth:560 }} ref={searchRef}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            placeholder="Buscar por título, autor ou editora..."
            style={{ paddingRight:40 }}
          />
          <span style={{
            position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
            color:'var(--ink-light)', fontSize:18, pointerEvents:'none',
          }}>⌕</span>

          {suggestions.length > 0 && (
            <div style={{
              position:'absolute', top:'calc(100% + 4px)', left:0, right:0,
              background:'var(--cream)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', boxShadow:'var(--shadow-lg)',
              overflow:'hidden', zIndex:200,
            }}>
              {suggestions.map(b => (
                <div
                  key={b.id}
                  onClick={() => { navigate('product', { book: b }); setSearch(''); setSuggestions([]); }}
                  style={{
                    display:'flex', gap:12, padding:'10px 14px', cursor:'pointer',
                    borderBottom:'1px solid var(--border)', transition:'background var(--transition)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-dark)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <BookCover book={b} size="sm" />
                  <div>
                    <div style={{ fontSize:13, fontWeight:500 }}>{b.title}</div>
                    <div style={{ fontSize:12, color:'var(--ink-muted)' }}>{b.author}</div>
                    <div style={{ fontSize:13, color:'var(--navy)', fontWeight:600 }}>
                      R$ {b.price.toFixed(2).replace('.',',')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={toggle} style={{
            width:38, height:38, borderRadius:'50%', border:'1px solid var(--border)',
            background:'transparent', cursor:'pointer', fontSize:18,
            display:'flex', alignItems:'center', justifyContent:'center',
            color:'var(--ink)',
          }}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>

          {user ? (
            <div style={{ position:'relative' }}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                  display:'flex', alignItems:'center', gap:8, padding:'7px 12px',
                  border:'1px solid var(--border)', borderRadius:20, background:'transparent',
                  cursor:'pointer', fontSize:13, color:'var(--ink)',
                }}
              >
                <div style={{
                  width:26, height:26, borderRadius:'50%', background:'var(--navy)',
                  color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:12, fontWeight:600,
                }}>
                  {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
                </div>
                {(user.user_metadata?.full_name || user.email || '').split(/[ @]/)[0]}
              </button>
              {menuOpen && (
                <div style={{
                  position:'absolute', right:0, top:'calc(100%+4px)', marginTop:4,
                  background:'var(--cream)', border:'1px solid var(--border)',
                  borderRadius:'var(--radius-lg)', boxShadow:'var(--shadow-lg)',
                  minWidth:180, overflow:'hidden', zIndex:300, animation:'fadeIn .15s ease',
                }}>
                  {[
                    ['Meu Perfil', () => { navigate('profile'); setMenuOpen(false); }],
                    ['Meus Pedidos', () => { navigate('profile', { tab:'orders' }); setMenuOpen(false); }],
                    ['Configurações', () => { navigate('profile', { tab:'settings' }); setMenuOpen(false); }],
                    ['Sair', async () => { await logout(); setMenuOpen(false); }],
                  ].map(([label, fn]) => (
                    <button key={label} onClick={fn} style={{
                      display:'block', width:'100%', textAlign:'left',
                      padding:'11px 16px', fontSize:14, color:'var(--ink)',
                      background:'none', border:'none', cursor:'pointer',
                      borderBottom:'1px solid var(--border)', fontFamily:'var(--font-ui)',
                      transition:'background var(--transition)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-dark)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >{label}</button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Btn onClick={() => navigate('auth')} size="sm">Entrar</Btn>
          )}

          <button
            onClick={() => setIsOpen(true)}
            style={{
              position:'relative', width:42, height:42, borderRadius:'var(--radius)',
              border:'1px solid var(--border)', background:'transparent', cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:20,
              color:'var(--ink)',
            }}
          >
            🛒
            {count > 0 && (
              <div style={{
                position:'absolute', top:-6, right:-6,
                background:'var(--terra)', color:'#fff',
                width:20, height:20, borderRadius:'50%',
                fontSize:11, fontWeight:700,
                display:'flex', alignItems:'center', justifyContent:'center',
                animation: 'bounceIn .3s ease',
              }}>{count}</div>
            )}
          </button>
        </div>
      </div>

      {/* Category nav */}
      <nav style={{
        maxWidth:1280, margin:'0 auto', padding:'0 24px 10px',
        display:'flex', gap:4, overflowX:'auto',
      }}>
        {[
          ['Catálogo', () => navigate('catalog')],
          ...CATEGORIES.map(c => [c.name, () => navigate('catalog', { category: c.slug })]),
          ['Mais Vendidos', () => navigate('catalog', { filter: 'bestseller' })],
          ['Ofertas 1ª Compra', () => navigate('catalog', { filter: 'firstoffer' })],
        ].map(([label, fn]) => (
          <button key={label} onClick={fn} style={{
            padding:'6px 14px', borderRadius:20, border:'1px solid transparent',
            background:'none', cursor:'pointer', fontSize:13, whiteSpace:'nowrap',
            color:'var(--ink-muted)', fontFamily:'var(--font-ui)',
            transition:'all var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--ink)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.color = 'var(--ink-muted)'; }}
          >{label}</button>
        ))}
      </nav>
    </header>
  );
}

// ─── CART DRAWER ──────────────────────────────────────────────────────────────
function CartDrawer() {
  const { items, remove, update, total, count, isOpen, setIsOpen } = useCart();
  const { navigate } = useNav();
  const { user } = useAuth();

  const handleCheckout = () => {
    setIsOpen(false);
    if (!user) { navigate('auth', { redirect: 'checkout' }); return; }
    navigate('checkout-address');
  };

  return (
    <>
      {isOpen && (
        <div onClick={() => setIsOpen(false)} style={{
          position:'fixed', inset:0, background:'rgba(26,22,18,.5)', zIndex:500,
          backdropFilter:'blur(1px)',
        }} />
      )}
      <div style={{
        position:'fixed', top:0, right:0, bottom:0, width:'min(420px, 100vw)',
        background:'var(--cream)', zIndex:600,
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition:'transform .3s cubic-bezier(.4,0,.2,1)',
        display:'flex', flexDirection:'column',
        boxShadow:'-8px 0 32px rgba(0,0,0,.15)',
      }}>
        {/* Header */}
        <div style={{
          padding:'20px 24px', borderBottom:'1px solid var(--border)',
          display:'flex', justifyContent:'space-between', alignItems:'center',
        }}>
          <h3 style={{ fontSize:20 }}>Carrinho <span style={{ fontSize:14, color:'var(--ink-muted)', fontFamily:'var(--font-ui)' }}>({count})</span></h3>
          <button onClick={() => setIsOpen(false)} style={{
            width:32, height:32, borderRadius:'50%', border:'none',
            background:'var(--cream-dark)', cursor:'pointer', fontSize:16,
          }}>✕</button>
        </div>

        {/* Items */}
        <div style={{ flex:1, overflowY:'auto', padding:'16px 24px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px 0', color:'var(--ink-muted)' }}>
              <div style={{ fontSize:48, marginBottom:16 }}>📚</div>
              <p style={{ fontFamily:'var(--font-body)' }}>Seu carrinho está vazio</p>
              <Btn variant="secondary" size="sm" style={{ marginTop:16 }} onClick={() => { setIsOpen(false); navigate('catalog'); }}>
                Ver catálogo
              </Btn>
            </div>
          ) : items.map(({ book, quantity }) => (
            <div key={book.id} style={{
              display:'flex', gap:14, padding:'14px 0',
              borderBottom:'1px solid var(--border)', animation:'fadeIn .2s ease',
            }}>
              <BookCover book={book} size="sm" />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:500, marginBottom:2, lineHeight:1.3 }}>{book.title}</div>
                <div style={{ fontSize:12, color:'var(--ink-muted)', marginBottom:10 }}>{book.author}</div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <button onClick={() => update(book.id, quantity - 1)} style={{
                      width:26, height:26, borderRadius:6, border:'1px solid var(--border)',
                      background:'var(--cream-dark)', cursor:'pointer', fontSize:16,
                      display:'flex', alignItems:'center', justifyContent:'center',
                    }}>−</button>
                    <span style={{ fontSize:13, fontWeight:500, minWidth:20, textAlign:'center' }}>{quantity}</span>
                    <button onClick={() => update(book.id, quantity + 1)} style={{
                      width:26, height:26, borderRadius:6, border:'1px solid var(--border)',
                      background:'var(--cream-dark)', cursor:'pointer', fontSize:16,
                      display:'flex', alignItems:'center', justifyContent:'center',
                    }}>+</button>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:15, fontWeight:600, color:'var(--navy)' }}>
                      R$ {(book.price * quantity).toFixed(2).replace('.',',')}
                    </div>
                    <button onClick={() => remove(book.id)} style={{
                      fontSize:11, color:'var(--terra)', background:'none', border:'none', cursor:'pointer',
                    }}>remover</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding:'20px 24px', borderTop:'1px solid var(--border)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ color:'var(--ink-muted)', fontSize:14 }}>Subtotal</span>
              <span style={{ fontSize:14 }}>R$ {total.toFixed(2).replace('.',',')}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}>
              <span style={{ color:'var(--ink-muted)', fontSize:14 }}>Frete</span>
              <span style={{ fontSize:14, color:'var(--green)' }}>{total >= 99 ? 'Grátis' : 'R$ 14,90'}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:20, fontSize:18, fontWeight:600 }}>
              <span>Total</span>
              <span style={{ color:'var(--navy)' }}>
                R$ {(total >= 99 ? total : total + 14.9).toFixed(2).replace('.',',')}
              </span>
            </div>
            <Btn variant="terra" style={{ width:'100%', justifyContent:'center' }} onClick={handleCheckout}>
              Finalizar Compra →
            </Btn>
          </div>
        )}
      </div>
    </>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer() {
  const { navigate } = useNav();
  return (
    <footer style={{
      background:'var(--navy)', color:'rgba(255,255,255,.85)',
      marginTop:80, padding:'60px 24px 30px',
    }}>
      <div style={{ maxWidth:1280, margin:'0 auto' }}>
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))',
          gap:40, marginBottom:48,
        }}>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:700, marginBottom:12 }}>
              Ponto<span style={{ color:'var(--terra)' }}>Leitura</span>
            </div>
            <p style={{ fontSize:13, lineHeight:1.7, fontFamily:'var(--font-body)', opacity:.7 }}>
              O seu espaço para descobrir, colecionar e se apaixonar por livros.
              Desde clássicos à novidades.
            </p>
            <div style={{ display:'flex', gap:12, marginTop:16 }}>
              {['Instagram','Facebook','Twitter','YouTube'].map(r => (
                <span key={r} style={{
                  width:32, height:32, borderRadius:6, border:'1px solid rgba(255,255,255,.2)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:13, cursor:'pointer', opacity:.7,
                }}>
                  {r[0]}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontWeight:600, marginBottom:14, fontSize:14 }}>Navegação</div>
            {['Catálogo', 'Mais Vendidos', 'Ofertas 1ª Compra', 'Dicas de Livros', 'Quem Somos'].map(l => (
              <div key={l} style={{ marginBottom:8 }}>
                <button onClick={() => navigate('catalog')} style={{
                  background:'none', border:'none', color:'rgba(255,255,255,.65)',
                  fontSize:13, cursor:'pointer', padding:0, fontFamily:'var(--font-ui)',
                  transition:'color var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.65)'}
                >{l}</button>
              </div>
            ))}
          </div>

          <div>
            <div style={{ fontWeight:600, marginBottom:14, fontSize:14 }}>Categorias</div>
            {CATEGORIES.slice(0, 6).map(c => (
              <div key={c.id} style={{ marginBottom:8 }}>
                <button onClick={() => navigate('catalog', { category: c.slug })} style={{
                  background:'none', border:'none', color:'rgba(255,255,255,.65)',
                  fontSize:13, cursor:'pointer', padding:0, fontFamily:'var(--font-ui)',
                  transition:'color var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.65)'}
                >{c.icon} {c.name}</button>
              </div>
            ))}
          </div>

          <div>
            <div style={{ fontWeight:600, marginBottom:14, fontSize:14 }}>Contato</div>
            {[
              ['✉', 'contato@pontoleitura.com.br'],
              ['📞', '(11) 4002-8922'],
              ['📍', 'Rua das Letras, 42 — São Paulo, SP'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display:'flex', gap:8, marginBottom:10, fontSize:13, color:'rgba(255,255,255,.7)' }}>
                <span>{icon}</span><span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          borderTop:'1px solid rgba(255,255,255,.1)', paddingTop:24,
          display:'flex', justifyContent:'space-between', alignItems:'center',
          flexWrap:'wrap', gap:12, fontSize:12, color:'rgba(255,255,255,.45)',
        }}>
          <span>© {new Date().getFullYear()} PontoLeitura. Todos os direitos reservados.</span>
          <div style={{ display:'flex', gap:20 }}>
            {['Política de Privacidade', 'Termos de Uso', 'Trocas e Devoluções'].map(l => (
              <span key={l} style={{ cursor:'pointer' }}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE: HOME ───────────────────────────────────────────────────────────────
function HomePage() {
  const { navigate } = useNav();
  const bestsellers  = BOOKS.filter(b => b.isBestseller).slice(0, 4);
  const firstOffers  = BOOKS.filter(b => b.isFirstOffer).slice(0, 4);
  const tips         = BOOKS.slice(4, 8);

  return (
    <main style={{ maxWidth:1280, margin:'0 auto', padding:'0 24px' }}>
      {/* Hero Banner */}
      <section style={{
        background:'linear-gradient(135deg, var(--navy) 0%, #0f2340 100%)',
        borderRadius:'var(--radius-xl)', padding:'60px 48px',
        marginTop:32, marginBottom:40, position:'relative', overflow:'hidden',
        color:'#fff',
      }}>
        <div style={{
          position:'absolute', right:-20, top:-20,
          width:300, height:300, borderRadius:'50%',
          background:'rgba(255,255,255,.04)',
        }} />
        <div style={{
          position:'absolute', right:60, bottom:-40,
          width:200, height:200, borderRadius:'50%',
          background:'rgba(181,83,50,.15)',
        }} />
        <Badge color="terra">Novidade da semana</Badge>
        <h1 style={{ fontSize:'clamp(28px,4vw,52px)', fontFamily:'var(--font-display)', marginTop:12, maxWidth:600, lineHeight:1.15 }}>
          Descubra seu próximo livro favorito
        </h1>
        <p style={{ fontSize:16, fontFamily:'var(--font-body)', opacity:.75, marginTop:12, maxWidth:500, lineHeight:1.7 }}>
          Milhares de títulos, entrega rápida e preços especiais para quem ama ler.
          Sua próxima grande leitura está aqui.
        </p>
        <div style={{ display:'flex', gap:12, marginTop:28 }}>
          <Btn variant="terra" size="lg" onClick={() => navigate('catalog')}>
            Explorar Catálogo
          </Btn>
          <button onClick={() => navigate('catalog', { filter: 'firstoffer' })} style={{
            padding:'14px 24px', borderRadius:'var(--radius)', border:'1.5px solid rgba(255,255,255,.3)',
            color:'rgba(255,255,255,.9)', background:'transparent', cursor:'pointer',
            fontSize:15, fontFamily:'var(--font-ui)', fontWeight:500,
            transition:'all var(--transition)',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            Oferta de Estreia →
          </button>
        </div>
      </section>

      {/* Promo banners */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:16, marginBottom:56 }}>
        {[
          ['var(--terra-light)', 'var(--terra)', '📚', 'Frete Grátis', 'Em compras acima de R$ 99', () => navigate('catalog')],
          ['var(--gold-light)', 'var(--gold)', '⭐', 'Clube de Leitura', 'Dicas exclusivas todo mês', () => navigate('catalog')],
          ['var(--green-light)', 'var(--green)', '🔄', 'Trocas Grátis', 'Não gostou? Devolvemos', () => navigate('catalog')],
        ].map(([bg, color, icon, title, sub, fn]) => (
          <div key={title} onClick={fn} style={{
            background:bg, borderRadius:'var(--radius-lg)', padding:'20px 24px',
            cursor:'pointer', transition:'transform var(--transition)',
            display:'flex', gap:16, alignItems:'center',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'none'}
          >
            <span style={{ fontSize:32 }}>{icon}</span>
            <div>
              <div style={{ fontWeight:600, fontSize:15, color }}>{title}</div>
              <div style={{ fontSize:13, color:'var(--ink-muted)', marginTop:2 }}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bestsellers */}
      <Section title="Mais Vendidos" sub="Os livros que todo mundo está lendo" onMore={() => navigate('catalog', { filter:'bestseller' })}>
        <BookGrid books={bestsellers} />
      </Section>

      {/* First offer */}
      <Section title="Oferta de 1ª Compra" sub="Preços especiais para novos leitores" onMore={() => navigate('catalog', { filter:'firstoffer' })}>
        <BookGrid books={firstOffers} />
      </Section>

      {/* Dicas */}
      <Section title="Dicas de Leitura" sub="Seleção especial da nossa equipe" onMore={() => navigate('catalog')}>
        <BookGrid books={tips} />
      </Section>

      {/* Quem Somos */}
      <section style={{
        background:'var(--cream-dark)', borderRadius:'var(--radius-xl)',
        padding:'48px', marginBottom:40,
        display:'grid', gridTemplateColumns:'1fr 1fr', gap:40, alignItems:'center',
      }}>
        <div>
          <Badge color="green">Quem somos</Badge>
          <h2 style={{ fontSize:32, marginTop:12, marginBottom:16 }}>
            Uma livraria feita por quem ama livros
          </h2>
          <p style={{ fontFamily:'var(--font-body)', lineHeight:1.8, color:'var(--ink-muted)', marginBottom:16 }}>
            Nascemos da paixão pela leitura e pelo desejo de conectar pessoas a histórias que transformam vidas.
            Somos mais do que uma livraria — somos um ponto de encontro para leitores apaixonados.
          </p>
          <p style={{ fontFamily:'var(--font-body)', lineHeight:1.8, color:'var(--ink-muted)' }}>
            Com mais de 50.000 títulos, oferecemos desde os clássicos da literatura até as novidades mais aguardadas,
            sempre com preços justos e entrega rápida.
          </p>
          <Btn variant="primary" style={{ marginTop:24 }} onClick={() => navigate('catalog')}>
            Conhecer o catálogo
          </Btn>
        </div>
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 1fr', gap:16,
        }}>
          {[
            ['50.000+', 'Títulos no catálogo'],
            ['2M+', 'Clientes satisfeitos'],
            ['15 anos', 'De história literária'],
            ['4.9 ★', 'Avaliação média'],
          ].map(([n, l]) => (
            <div key={l} style={{
              background:'var(--cream)', borderRadius:'var(--radius-lg)',
              padding:'20px', textAlign:'center',
              border:'1px solid var(--border)',
            }}>
              <div style={{ fontSize:28, fontWeight:700, fontFamily:'var(--font-display)', color:'var(--navy)' }}>{n}</div>
              <div style={{ fontSize:12, color:'var(--ink-muted)', marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Section({ title, sub, onMore, children }) {
  return (
    <section style={{ marginBottom:56 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:24 }}>
        <div>
          <h2 style={{ fontSize:26, marginBottom:4 }}>{title}</h2>
          {sub && <p style={{ fontSize:14, color:'var(--ink-muted)', fontFamily:'var(--font-body)' }}>{sub}</p>}
        </div>
        {onMore && (
          <button onClick={onMore} style={{
            fontSize:13, color:'var(--navy)', background:'none', border:'none',
            cursor:'pointer', fontFamily:'var(--font-ui)', fontWeight:500,
            borderBottom:'1px solid var(--navy)',
          }}>
            Ver todos →
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function BookGrid({ books, loading }) {
  if (loading) return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:20 }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{ borderRadius:'var(--radius-lg)', overflow:'hidden', border:'1px solid var(--border)' }}>
          <Skeleton h={200} radius={0} />
          <div style={{ padding:'14px 16px' }}>
            <Skeleton h={16} w="80%" />
            <div style={{ height:8 }} />
            <Skeleton h={12} w="60%" />
          </div>
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:20 }}>
      {books.map(b => <BookCard key={b.id} book={b} />)}
    </div>
  );
}

// ─── PAGE: CATALOG ────────────────────────────────────────────────────────────
function CatalogPage() {
  const { params } = useNav();
  const [searchVal, setSearchVal] = useState(params.search || '');
  const [selectedCat, setSelectedCat] = useState(params.category || '');
  const [selectedFilter, setSelectedFilter] = useState(params.filter || '');
  const [sortBy, setSortBy] = useState('relevance');
  const [layout, setLayout] = useState('grid');
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  const filtered = BOOKS.filter(b => {
    const q = searchVal.toLowerCase();
    const matchSearch = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.publisher.toLowerCase().includes(q);
    const matchCat = !selectedCat || b.category === selectedCat;
    const matchFilter = !selectedFilter || (selectedFilter === 'bestseller' ? b.isBestseller : b.isFirstOffer);
    return matchSearch && matchCat && matchFilter;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return 0;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => { setPage(1); }, [searchVal, selectedCat, selectedFilter, sortBy]);

  return (
    <main style={{ maxWidth:1280, margin:'0 auto', padding:'32px 24px' }}>
      <h1 style={{ fontSize:32, marginBottom:6 }}>Catálogo</h1>
      <p style={{ color:'var(--ink-muted)', marginBottom:28, fontFamily:'var(--font-body)' }}>
        {filtered.length} livro{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
      </p>

      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:32, alignItems:'start' }}>
        {/* Sidebar */}
        <aside>
          <div style={{ background:'var(--cream-dark)', borderRadius:'var(--radius-lg)', padding:20, marginBottom:16 }}>
            <div style={{ fontWeight:600, marginBottom:12, fontSize:14 }}>Buscar</div>
            <input
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              placeholder="Título, autor, editora..."
            />
          </div>

          <div style={{ background:'var(--cream-dark)', borderRadius:'var(--radius-lg)', padding:20, marginBottom:16 }}>
            <div style={{ fontWeight:600, marginBottom:12, fontSize:14 }}>Categorias</div>
            <div
              onClick={() => setSelectedCat('')}
              style={{
                padding:'7px 10px', borderRadius:'var(--radius)', cursor:'pointer',
                fontSize:13, marginBottom:4, fontWeight: !selectedCat ? 600 : 400,
                background: !selectedCat ? 'var(--navy-light)' : 'transparent',
                color: !selectedCat ? 'var(--navy)' : 'var(--ink)',
                transition:'all var(--transition)',
              }}
            >Todas as categorias</div>
            {CATEGORIES.map(c => (
              <div key={c.id}
                onClick={() => setSelectedCat(c.slug)}
                style={{
                  padding:'7px 10px', borderRadius:'var(--radius)', cursor:'pointer',
                  fontSize:13, marginBottom:4, fontWeight: selectedCat === c.slug ? 600 : 400,
                  background: selectedCat === c.slug ? 'var(--navy-light)' : 'transparent',
                  color: selectedCat === c.slug ? 'var(--navy)' : 'var(--ink)',
                  transition:'all var(--transition)',
                }}
              >{c.icon} {c.name}</div>
            ))}
          </div>

          <div style={{ background:'var(--cream-dark)', borderRadius:'var(--radius-lg)', padding:20 }}>
            <div style={{ fontWeight:600, marginBottom:12, fontSize:14 }}>Filtros</div>
            {[
              ['', 'Todos'],
              ['bestseller', '⭐ Mais vendidos'],
              ['firstoffer', '🎁 Oferta 1ª Compra'],
            ].map(([val, label]) => (
              <div key={val}
                onClick={() => setSelectedFilter(val)}
                style={{
                  padding:'7px 10px', borderRadius:'var(--radius)', cursor:'pointer',
                  fontSize:13, marginBottom:4, fontWeight: selectedFilter === val ? 600 : 400,
                  background: selectedFilter === val ? 'var(--navy-light)' : 'transparent',
                  color: selectedFilter === val ? 'var(--navy)' : 'var(--ink)',
                  transition:'all var(--transition)',
                }}
              >{label}</div>
            ))}
          </div>
        </aside>

        {/* Main */}
        <div>
          {/* Controls */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <Select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width:'auto' }}>
              <option value="relevance">Relevância</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
              <option value="title">A–Z</option>
            </Select>
            <div style={{ display:'flex', gap:6 }}>
              {['grid','list'].map(v => (
                <button key={v} onClick={() => setLayout(v)} style={{
                  width:36, height:36, borderRadius:'var(--radius)', border:'1px solid var(--border)',
                  background: layout === v ? 'var(--navy)' : 'transparent',
                  color: layout === v ? '#fff' : 'var(--ink)',
                  cursor:'pointer', fontSize:16, display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  {v === 'grid' ? '⊞' : '☰'}
                </button>
              ))}
            </div>
          </div>

          {/* Books */}
          {paginated.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 0', color:'var(--ink-muted)' }}>
              <div style={{ fontSize:48, marginBottom:16 }}>🔍</div>
              <p>Nenhum livro encontrado com esses filtros.</p>
            </div>
          ) : layout === 'grid' ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:20 }}>
              {paginated.map(b => <BookCard key={b.id} book={b} />)}
            </div>
          ) : (
            <div>{paginated.map(b => <BookCard key={b.id} book={b} layout="list" />)}</div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display:'flex', justifyContent:'center', gap:8, marginTop:40 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{
                padding:'8px 16px', borderRadius:'var(--radius)', border:'1px solid var(--border)',
                background:'transparent', cursor: page === 1 ? 'not-allowed' : 'pointer',
                color: page === 1 ? 'var(--ink-light)' : 'var(--ink)',
              }}>←</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} style={{
                  width:36, height:36, borderRadius:'var(--radius)',
                  border:'1px solid var(--border)',
                  background: page === p ? 'var(--navy)' : 'transparent',
                  color: page === p ? '#fff' : 'var(--ink)',
                  cursor:'pointer', fontWeight: page === p ? 600 : 400,
                }}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{
                padding:'8px 16px', borderRadius:'var(--radius)', border:'1px solid var(--border)',
                background:'transparent', cursor: page === totalPages ? 'not-allowed' : 'pointer',
                color: page === totalPages ? 'var(--ink-light)' : 'var(--ink)',
              }}>→</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// ─── PAGE: PRODUCT ────────────────────────────────────────────────────────────
function ProductPage() {
  const { params } = useNav();
  const { add } = useCart();
  const { navigate } = useNav();
  const toast = useToast();
  const book = params.book || BOOKS[0];
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const similar = BOOKS.filter(b => b.category === book.category && b.id !== book.id).slice(0, 4);

  const handleAdd = () => {
    add(book, qty);
    toast(`${qty}x "${book.title}" adicionado!`);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const discount = book.originalPrice ? Math.round((1 - book.price / book.originalPrice) * 100) : null;

  return (
    <main style={{ maxWidth:1280, margin:'0 auto', padding:'32px 24px' }}>
      <button onClick={() => navigate('catalog')} style={{
        background:'none', border:'none', cursor:'pointer', color:'var(--ink-muted)',
        fontSize:14, marginBottom:24, fontFamily:'var(--font-ui)', display:'flex', alignItems:'center', gap:6,
      }}>← Voltar ao catálogo</button>

      <div style={{
        display:'grid', gridTemplateColumns:'auto 1fr', gap:48,
        marginBottom:64,
      }}>
        {/* Cover */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
          <BookCover book={book} size="xl" />
          <div style={{ display:'flex', gap:8 }}>
            {book.isBestseller && <Badge color="terra">Mais Vendido</Badge>}
            {book.isFirstOffer && <Badge color="gold">Oferta 1ª Compra</Badge>}
          </div>
        </div>

        {/* Info */}
        <div>
          <p style={{ fontSize:13, color:'var(--ink-muted)', marginBottom:6, fontFamily:'var(--font-ui)', textTransform:'uppercase', letterSpacing:1 }}>
            {CATEGORIES.find(c => c.slug === book.category)?.name || book.category}
          </p>
          <h1 style={{ fontSize:'clamp(24px,3vw,36px)', marginBottom:8, lineHeight:1.2 }}>{book.title}</h1>
          <p style={{ fontSize:16, color:'var(--ink-muted)', fontFamily:'var(--font-body)', marginBottom:4 }}>
            por <strong style={{ color:'var(--ink)' }}>{book.author}</strong>
          </p>
          <p style={{ fontSize:14, color:'var(--ink-muted)', marginBottom:20 }}>
            Editora: {book.publisher}
          </p>

          {/* Rating */}
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
            <div style={{ display:'flex', gap:2 }}>
              {[1,2,3,4,5].map(s => (
                <span key={s} style={{ color: s <= Math.round(book.rating) ? '#c9922a' : 'var(--border)', fontSize:18 }}>★</span>
              ))}
            </div>
            <span style={{ fontSize:14, fontWeight:600 }}>{book.rating}</span>
            <span style={{ fontSize:13, color:'var(--ink-muted)' }}>({book.reviews} avaliações)</span>
          </div>

          {/* Price */}
          <div style={{ marginBottom:28 }}>
            {book.originalPrice && (
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                <span style={{ fontSize:14, color:'var(--ink-light)', textDecoration:'line-through' }}>
                  R$ {book.originalPrice.toFixed(2).replace('.',',')}
                </span>
                <Badge color="terra">−{discount}% OFF</Badge>
              </div>
            )}
            <div style={{ fontSize:36, fontWeight:700, color:'var(--navy)', fontFamily:'var(--font-display)' }}>
              R$ {book.price.toFixed(2).replace('.',',')}
            </div>
            <div style={{ fontSize:13, color:'var(--ink-muted)', marginTop:4 }}>
              ou 12x de R$ {(book.price / 12).toFixed(2).replace('.',',')} sem juros
            </div>
          </div>

          {/* Qty + add */}
          <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:0, border:'1.5px solid var(--border)', borderRadius:'var(--radius)' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{
                width:40, height:44, border:'none', background:'transparent', cursor:'pointer',
                fontSize:20, color:'var(--ink)',
              }}>−</button>
              <span style={{ width:36, textAlign:'center', fontSize:15, fontWeight:500 }}>{qty}</span>
              <button onClick={() => setQty(q => Math.min(book.stock, q + 1))} style={{
                width:40, height:44, border:'none', background:'transparent', cursor:'pointer',
                fontSize:20, color:'var(--ink)',
              }}>+</button>
            </div>
            <Btn variant="terra" size="lg" onClick={handleAdd} style={{
              flex:1, justifyContent:'center',
              background: added ? 'var(--green)' : 'var(--terra)',
            }}>
              {added ? '✓ Adicionado ao carrinho!' : '+ Adicionar ao carrinho'}
            </Btn>
          </div>

          <Btn variant="secondary" style={{ width:'100%', justifyContent:'center' }} onClick={() => {
            add(book, qty);
            navigate('checkout-address');
          }}>
            Comprar agora
          </Btn>

          {/* Info pills */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginTop:24 }}>
            {['Frete grátis acima de R$ 99', 'Devoluição gratuita', '12x sem juros', 'Estoque: ' + book.stock].map(l => (
              <span key={l} style={{
                fontSize:12, padding:'5px 12px', borderRadius:20,
                border:'1px solid var(--border)', color:'var(--ink-muted)',
              }}>{l}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        background:'var(--cream-dark)', borderRadius:'var(--radius-xl)',
        padding:'32px', marginBottom:48,
      }}>
        <h3 style={{ fontSize:20, marginBottom:16 }}>Sobre o livro</h3>
        <p style={{ fontFamily:'var(--font-body)', lineHeight:1.9, fontSize:15, color:'var(--ink-muted)' }}>
          {book.description}
        </p>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <Section title="Você também pode gostar" onMore={() => navigate('catalog')}>
          <BookGrid books={similar} />
        </Section>
      )}
    </main>
  );
}

// ─── PAGE: AUTH ───────────────────────────────────────────────────────────────
function AuthPage() {
  const { login, register, resetPassword, loading } = useAuth();
  const { navigate, params } = useNav();
  const toast = useToast();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'' });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.email.match(/^[^@]+@[^@]+\.[^@]+$/)) e.email = 'Email inválido';
    if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    if (mode === 'register') {
      if (!form.name.trim()) e.name = 'Nome obrigatório';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Senhas não conferem';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (mode === 'forgot') {
      const { error } = await resetPassword(form.email);
      if (!error) { toast('Email de recuperação enviado!'); setMode('login'); }
      else toast('Erro ao enviar email.', 'error');
      return;
    }
    if (!validate()) return;
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast('Bem-vindo de volta!');
      } else {
        await register(form.email, form.password, form.name);
        toast('Conta criada com sucesso!');
      }
      navigate(params.redirect || 'home');
    } catch (err) {
      toast(err.message || 'Erro na autenticação.', 'error');
    }
  };

  return (
    <main style={{
      minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center',
      padding:'32px 24px',
    }}>
      <div style={{
        width:'100%', maxWidth:420,
        background:'var(--cream)', border:'1px solid var(--border)',
        borderRadius:'var(--radius-xl)', padding:'40px 36px',
        boxShadow:'var(--shadow-md)', animation:'fadeIn .3s ease',
      }}>
        {/* Tabs */}
        <div style={{ display:'flex', gap:0, marginBottom:32, borderBottom:'2px solid var(--border)', paddingBottom:0 }}>
          {[['login','Entrar'],['register','Criar conta']].map(([m, l]) => (
            <button key={m} onClick={() => { setMode(m); setErrors({}); }} style={{
              flex:1, padding:'10px 0', border:'none', background:'none', cursor:'pointer',
              fontSize:14, fontFamily:'var(--font-ui)', fontWeight: mode === m ? 600 : 400,
              color: mode === m ? 'var(--navy)' : 'var(--ink-muted)',
              borderBottom: mode === m ? '2px solid var(--navy)' : '2px solid transparent',
              marginBottom:-2, transition:'all var(--transition)',
            }}>{l}</button>
          ))}
        </div>

        {mode === 'forgot' ? (
          <>
            <h2 style={{ fontSize:22, marginBottom:8 }}>Recuperar senha</h2>
            <p style={{ fontSize:13, color:'var(--ink-muted)', marginBottom:20, fontFamily:'var(--font-body)' }}>
              Digite seu email e enviaremos um link de recuperação.
            </p>
            <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} error={errors.email} />
            <Btn variant="primary" style={{ width:'100%', justifyContent:'center', marginTop:8 }} onClick={handleSubmit} disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar link'}
            </Btn>
            <button onClick={() => setMode('login')} style={{
              display:'block', width:'100%', textAlign:'center', marginTop:14,
              fontSize:13, color:'var(--ink-muted)', background:'none', border:'none',
              cursor:'pointer', fontFamily:'var(--font-ui)',
            }}>← Voltar ao login</button>
          </>
        ) : (
          <>
            {mode === 'register' && <Input label="Nome completo" value={form.name} onChange={e => set('name', e.target.value)} error={errors.name} />}
            <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} error={errors.email} />
            <Input label="Senha" type="password" value={form.password} onChange={e => set('password', e.target.value)} error={errors.password} />
            {mode === 'register' && <Input label="Confirmar senha" type="password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} error={errors.confirmPassword} />}

            <Btn variant="terra" style={{ width:'100%', justifyContent:'center', marginTop:8 }} onClick={handleSubmit} disabled={loading}>
              {loading ? <Spinner /> : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </Btn>

            {mode === 'login' && (
              <button onClick={() => setMode('forgot')} style={{
                display:'block', width:'100%', textAlign:'center', marginTop:14,
                fontSize:13, color:'var(--navy)', background:'none', border:'none',
                cursor:'pointer', fontFamily:'var(--font-ui)',
              }}>Esqueci minha senha</button>
            )}
          </>
        )}
      </div>
    </main>
  );
}

// ─── PAGE: CHECKOUT — ADDRESS ─────────────────────────────────────────────────
function CheckoutAddressPage() {
  const { navigate } = useNav();
  const { user } = useAuth();
  const { items, total } = useCart();
  const [form, setForm] = useState({ fullName:'', cpf:'', phone:'', street:'', number:'', complement:'', neighborhood:'', city:'', state:'', zipCode:'', reference:'', comment:'' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user) navigate('auth', { redirect: 'checkout-address' });
    if (items.length === 0) navigate('home');
  }, [user, items]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const masks = {
    cpf: v => v.replace(/\D/g,'').slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})\.(\d{3})(\d)/,'$1.$2.$3').replace(/\.(\d{3})(\d)/,'.$1-$2'),
    phone: v => v.replace(/\D/g,'').slice(0,11).replace(/(\d{2})(\d)/,'($1) $2').replace(/(\d{5})(\d)/,'$1-$2'),
    zipCode: v => v.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d)/,'$1-$2'),
  };

  const handleChange = (k, v) => {
    set(k, masks[k] ? masks[k](v) : v);
  };

  const validate = () => {
    const e = {};
    const req = ['fullName','cpf','phone','street','city','state','zipCode'];
    req.forEach(k => { if (!form[k].trim()) e[k] = 'Campo obrigatório'; });
    if (form.cpf.replace(/\D/g,'').length !== 11) e.cpf = 'CPF inválido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) return;
    navigate('checkout-payment', { address: form });
  };

  const STATES = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

  return (
    <main style={{ maxWidth:900, margin:'0 auto', padding:'32px 24px' }}>
      <CheckoutProgress step={1} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:32 }}>
        {/* Form */}
        <div style={{ background:'var(--cream)', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', padding:'32px' }}>
          <h2 style={{ fontSize:24, marginBottom:24 }}>Endereço de entrega</h2>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div style={{ gridColumn:'1/-1' }}>
              <Input label="Nome completo *" value={form.fullName} onChange={e => handleChange('fullName', e.target.value)} error={errors.fullName} />
            </div>
            <Input label="CPF *" value={form.cpf} onChange={e => handleChange('cpf', e.target.value)} placeholder="000.000.000-00" error={errors.cpf} />
            <Input label="Telefone *" value={form.phone} onChange={e => handleChange('phone', e.target.value)} placeholder="(11) 99999-0000" error={errors.phone} />
            <Input label="CEP *" value={form.zipCode} onChange={e => handleChange('zipCode', e.target.value)} placeholder="00000-000" error={errors.zipCode} />
            <div />
            <div style={{ gridColumn:'1/-1' }}>
              <Input label="Rua / Avenida *" value={form.street} onChange={e => handleChange('street', e.target.value)} error={errors.street} />
            </div>
            <Input label="Número *" value={form.number} onChange={e => handleChange('number', e.target.value)} />
            <Input label="Complemento" value={form.complement} onChange={e => handleChange('complement', e.target.value)} />
            <Input label="Bairro" value={form.neighborhood} onChange={e => handleChange('neighborhood', e.target.value)} />
            <Input label="Cidade *" value={form.city} onChange={e => handleChange('city', e.target.value)} error={errors.city} />
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:13, fontWeight:500, color:'var(--ink-muted)', display:'block', marginBottom:5 }}>Estado *</label>
              <select value={form.state} onChange={e => handleChange('state', e.target.value)} style={{ borderColor: errors.state ? 'var(--terra)' : '' }}>
                <option value="">Selecione...</option>
                {STATES.map(s => <option key={s}>{s}</option>)}
              </select>
              {errors.state && <span style={{ fontSize:12, color:'var(--terra)' }}>Campo obrigatório</span>}
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <Input label="Ponto de referência" value={form.reference} onChange={e => handleChange('reference', e.target.value)} placeholder="Ex: próximo ao mercado" />
            </div>
            <div style={{ gridColumn:'1/-1', marginBottom:0 }}>
              <label style={{ fontSize:13, fontWeight:500, color:'var(--ink-muted)', display:'block', marginBottom:5 }}>Comentário para o entregador</label>
              <textarea value={form.comment} onChange={e => handleChange('comment', e.target.value)} rows={2} style={{ resize:'none' }} placeholder="Instruções adicionais..." />
            </div>
          </div>

          <Btn variant="terra" size="lg" style={{ marginTop:24, width:'100%', justifyContent:'center' }} onClick={handleContinue}>
            Continuar para pagamento →
          </Btn>
        </div>

        {/* Summary */}
        <OrderSummary items={items} total={total} />
      </div>
    </main>
  );
}

// ─── PAGE: CHECKOUT — PAYMENT ─────────────────────────────────────────────────
function CheckoutPaymentPage() {
  const { navigate, params } = useNav();
  const { items, total, clear } = useCart();
  const [method, setMethod] = useState('credit');
  const [cardForm, setCardForm] = useState({ name:'', number:'', expiry:'', cvv:'', installments:'1' });
  const [pixPaid, setPixPaid] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900);
  const toast = useToast();

  useEffect(() => {
    if (method !== 'pix') return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(interval); return 0; }
        return t - 1;
      });
      // Simular confirmação após 8 segundos
    }, 1000);
    const timeout = setTimeout(() => {
      setPixPaid(true);
      setTimeout(() => handleConfirm('pix'), 1000);
    }, 8000);
    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [method]);

  const maskCard = v => v.replace(/\D/g,'').slice(0,16).replace(/(\d{4})/g,'$1 ').trim();
  const maskExpiry = v => v.replace(/\D/g,'').slice(0,4).replace(/(\d{2})(\d)/,'$1/$2');

  const handleConfirm = async (pm = method) => {
    try {
      if (supabase) {
        // Salvar pedido real
      }
      const orderId = 'PL' + Date.now().toString().slice(-6);
      clear();
      navigate('checkout-confirmation', { orderId, total, address: params.address, method: pm });
    } catch {
      toast('Erro ao processar pagamento.', 'error');
    }
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2,'0');
  const secs = String(timeLeft % 60).padStart(2,'0');
  const pixCode = 'pontoLeitura|' + total.toFixed(2) + '|PIX|MOCK123456789';

  return (
    <main style={{ maxWidth:900, margin:'0 auto', padding:'32px 24px' }}>
      <CheckoutProgress step={2} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:32 }}>
        <div style={{ background:'var(--cream)', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', padding:'32px' }}>
          <h2 style={{ fontSize:24, marginBottom:24 }}>Forma de pagamento</h2>

          {/* Method tabs */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:28 }}>
            {[['credit','💳 Crédito'],['debit','💳 Débito'],['pix','⚡ PIX']].map(([m, l]) => (
              <button key={m} onClick={() => setMethod(m)} style={{
                padding:'12px 8px', borderRadius:'var(--radius-lg)',
                border: method === m ? '2px solid var(--navy)' : '1.5px solid var(--border)',
                background: method === m ? 'var(--navy-light)' : 'transparent',
                color: method === m ? 'var(--navy)' : 'var(--ink)',
                fontWeight: method === m ? 600 : 400,
                cursor:'pointer', fontSize:13, fontFamily:'var(--font-ui)',
                transition:'all var(--transition)',
              }}>{l}</button>
            ))}
          </div>

          {/* Card form */}
          {(method === 'credit' || method === 'debit') && (
            <div style={{ animation:'fadeIn .25s ease' }}>
              <Input label="Nome no cartão" value={cardForm.name} onChange={e => setCardForm(f => ({...f, name: e.target.value}))} placeholder="Como está no cartão" />
              <Input label="Número do cartão" value={cardForm.number} onChange={e => setCardForm(f => ({...f, number: maskCard(e.target.value)}))} placeholder="0000 0000 0000 0000" />
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <Input label="Validade" value={cardForm.expiry} onChange={e => setCardForm(f => ({...f, expiry: maskExpiry(e.target.value)}))} placeholder="MM/AA" />
                <Input label="CVV" value={cardForm.cvv} onChange={e => setCardForm(f => ({...f, cvv: e.target.value.replace(/\D/g,'').slice(0,4)}))} placeholder="000" />
              </div>
              {method === 'credit' && (
                <Select label="Parcelamento" value={cardForm.installments} onChange={e => setCardForm(f => ({...f, installments: e.target.value}))}>
                  {[1,2,3,4,5,6,10,12].map(n => (
                    <option key={n} value={n}>
                      {n}x de R$ {(total / n).toFixed(2).replace('.',',')} {n === 1 ? '(à vista)' : 'sem juros'}
                    </option>
                  ))}
                </Select>
              )}
              <Btn variant="terra" size="lg" style={{ width:'100%', justifyContent:'center', marginTop:8 }} onClick={() => handleConfirm()}>
                Confirmar pagamento
              </Btn>
            </div>
          )}

          {/* PIX */}
          {method === 'pix' && (
            <div style={{ textAlign:'center', animation:'fadeIn .25s ease' }}>
              {pixPaid ? (
                <div style={{ padding:'40px 0' }}>
                  <div style={{ fontSize:64, marginBottom:16 }}>✅</div>
                  <h3 style={{ fontSize:22, color:'var(--green)', marginBottom:8 }}>Pagamento confirmado!</h3>
                  <p style={{ color:'var(--ink-muted)', fontFamily:'var(--font-body)' }}>Processando seu pedido...</p>
                </div>
              ) : (
                <>
                  {/* QR Code visual */}
                  <div style={{
                    width:200, height:200, margin:'0 auto 20px',
                    background:'var(--cream-dark)', borderRadius:12,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:80, border:'2px solid var(--border)',
                    position:'relative', overflow:'hidden',
                  }}>
                    <div style={{
                      display:'grid', gridTemplateColumns:'repeat(10,1fr)', gap:2,
                      padding:16, width:'100%', height:'100%',
                    }}>
                      {Array.from({length:100}, (_,i) => (
                        <div key={i} style={{
                          background: Math.random() > .4 ? 'var(--ink)' : 'transparent',
                          borderRadius:1,
                        }} />
                      ))}
                    </div>
                  </div>

                  {/* Timer */}
                  <div style={{ marginBottom:16 }}>
                    <div style={{ fontSize:14, color:'var(--ink-muted)', marginBottom:4 }}>Expira em</div>
                    <div style={{ fontSize:32, fontWeight:700, color: timeLeft < 120 ? 'var(--terra)' : 'var(--navy)', fontFamily:'var(--font-display)' }}>
                      {mins}:{secs}
                    </div>
                  </div>

                  <p style={{ fontSize:13, color:'var(--ink-muted)', marginBottom:12, fontFamily:'var(--font-body)' }}>
                    Escaneie o QR code ou copie o código abaixo
                  </p>

                  <div style={{
                    background:'var(--cream-dark)', border:'1px solid var(--border)',
                    borderRadius:'var(--radius)', padding:'10px 14px',
                    fontSize:11, fontFamily:'monospace', wordBreak:'break-all',
                    textAlign:'left', marginBottom:14, color:'var(--ink-muted)',
                  }}>
                    {pixCode}
                  </div>

                  <Btn variant="secondary" style={{ width:'100%', justifyContent:'center', marginBottom:8 }} onClick={() => {
                    navigator.clipboard?.writeText(pixCode);
                    toast('Código PIX copiado!');
                  }}>
                    📋 Copiar código PIX
                  </Btn>

                  <div style={{ display:'flex', alignItems:'center', gap:8, justifyContent:'center', marginTop:12 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--gold)', animation:'pulse 1s infinite' }} />
                    <span style={{ fontSize:13, color:'var(--ink-muted)' }}>Aguardando pagamento...</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <OrderSummary items={items} total={total} />
      </div>
    </main>
  );
}

// ─── PAGE: CHECKOUT — CONFIRMATION ────────────────────────────────────────────
function CheckoutConfirmationPage() {
  const { params } = useNav();
  const { navigate } = useNav();
  const { orderId, total, address, method } = params || {};

  return (
    <main style={{ maxWidth:640, margin:'0 auto', padding:'48px 24px', textAlign:'center' }}>
      <div style={{ fontSize:80, marginBottom:24, animation:'bounceIn .5s ease' }}>📦</div>
      <h1 style={{ fontSize:32, marginBottom:8, color:'var(--green)' }}>Pedido realizado!</h1>
      <p style={{ fontSize:16, color:'var(--ink-muted)', fontFamily:'var(--font-body)', marginBottom:8 }}>
        Obrigado pela sua compra! Seu pedido está sendo processado.
      </p>
      <div style={{ fontSize:22, fontWeight:700, color:'var(--navy)', marginBottom:32 }}>
        #{orderId}
      </div>

      {/* Summary card */}
      <div style={{
        background:'var(--cream)', border:'1px solid var(--border)',
        borderRadius:'var(--radius-xl)', padding:'28px 32px', textAlign:'left', marginBottom:32,
      }}>
        <div style={{ fontWeight:600, fontSize:16, marginBottom:16 }}>Resumo do pedido</div>
        {[
          ['Número do pedido', orderId],
          ['Total', 'R$ ' + (total || 0).toFixed(2).replace('.',',')],
          ['Pagamento', method === 'pix' ? 'PIX' : method === 'credit' ? 'Cartão de Crédito' : 'Cartão de Débito'],
          ['Entrega para', address?.city ? `${address.city} - ${address.state}` : 'Endereço cadastrado'],
          ['Prazo estimado', '3 a 7 dias úteis'],
        ].map(([k, v]) => (
          <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
            <span style={{ fontSize:14, color:'var(--ink-muted)' }}>{k}</span>
            <span style={{ fontSize:14, fontWeight:500 }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
        <Btn variant="primary" onClick={() => navigate('profile', { tab: 'orders' })}>
          Ver meus pedidos
        </Btn>
        <Btn variant="secondary" onClick={() => navigate('home')}>
          Continuar comprando
        </Btn>
      </div>
    </main>
  );
}

// ─── PAGE: PROFILE ────────────────────────────────────────────────────────────
function ProfilePage() {
  const { user, logout } = useAuth();
  const { navigate, params } = useNav();
  const { theme, toggle, fontSize, setFontSize } = useTheme();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(params.tab || 'personal');
  const [profileForm, setProfileForm] = useState({
    name: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: '',
  });

  if (!user) { navigate('auth'); return null; }

  const mockOrders = [
    { id: 'PL001234', date: '2025-03-15', total: 89.80, status: 'Entregue', items: 2 },
    { id: 'PL001190', date: '2025-02-28', total: 44.90, status: 'Em trânsito', items: 1 },
    { id: 'PL001055', date: '2025-01-10', total: 134.70, status: 'Entregue', items: 3 },
  ];

  const statusColor = { 'Entregue': 'green', 'Em trânsito': 'gold', 'Aguardando': 'terra' };

  const tabs = [
    ['personal', '👤 Dados pessoais'],
    ['addresses', '📍 Endereços'],
    ['orders', '📦 Pedidos'],
    ['settings', '⚙ Configurações'],
  ];

  return (
    <main style={{ maxWidth:1000, margin:'0 auto', padding:'32px 24px' }}>
      <div style={{ display:'grid', gridTemplateColumns:'240px 1fr', gap:32 }}>
        {/* Sidebar */}
        <aside>
          <div style={{
            background:'var(--cream)', border:'1px solid var(--border)',
            borderRadius:'var(--radius-xl)', padding:'24px', marginBottom:16,
            textAlign:'center',
          }}>
            <div style={{
              width:64, height:64, borderRadius:'50%', background:'var(--navy)',
              color:'#fff', fontSize:24, fontWeight:600, margin:'0 auto 12px',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
            </div>
            <div style={{ fontWeight:600, fontSize:16, marginBottom:4 }}>
              {user.user_metadata?.full_name || 'Usuário'}
            </div>
            <div style={{ fontSize:13, color:'var(--ink-muted)' }}>{user.email}</div>
          </div>

          <div style={{ background:'var(--cream)', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', overflow:'hidden' }}>
            {tabs.map(([t, l]) => (
              <button key={t} onClick={() => setActiveTab(t)} style={{
                display:'block', width:'100%', textAlign:'left',
                padding:'13px 18px', border:'none', borderBottom:'1px solid var(--border)',
                background: activeTab === t ? 'var(--navy-light)' : 'transparent',
                color: activeTab === t ? 'var(--navy)' : 'var(--ink)',
                fontWeight: activeTab === t ? 600 : 400,
                cursor:'pointer', fontSize:13, fontFamily:'var(--font-ui)',
                transition:'all var(--transition)',
              }}>{l}</button>
            ))}
            <button onClick={async () => { await logout(); navigate('home'); }} style={{
              display:'block', width:'100%', textAlign:'left',
              padding:'13px 18px', border:'none', background:'none',
              color:'var(--terra)', cursor:'pointer', fontSize:13, fontFamily:'var(--font-ui)',
              fontWeight:500,
            }}>🚪 Sair</button>
          </div>
        </aside>

        {/* Content */}
        <div style={{
          background:'var(--cream)', border:'1px solid var(--border)',
          borderRadius:'var(--radius-xl)', padding:'32px', animation:'fadeIn .25s ease',
        }}>
          {/* Personal */}
          {activeTab === 'personal' && (
            <>
              <h2 style={{ fontSize:22, marginBottom:24 }}>Dados pessoais</h2>
              <Input label="Nome completo" value={profileForm.name} onChange={e => setProfileForm(f => ({...f, name: e.target.value}))} />
              <Input label="Email" type="email" value={profileForm.email} onChange={e => setProfileForm(f => ({...f, email: e.target.value}))} />
              <Input label="Telefone" value={profileForm.phone} onChange={e => setProfileForm(f => ({...f, phone: e.target.value}))} />
              <Btn variant="primary" onClick={() => toast('Dados atualizados!')}>Salvar alterações</Btn>
            </>
          )}

          {/* Addresses */}
          {activeTab === 'addresses' && (
            <>
              <h2 style={{ fontSize:22, marginBottom:24 }}>Endereços cadastrados</h2>
              <div style={{
                border:'1px solid var(--border)', borderRadius:'var(--radius-lg)',
                padding:20, marginBottom:16,
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'start' }}>
                  <div>
                    <div style={{ fontWeight:600, marginBottom:4 }}>Casa</div>
                    <div style={{ fontSize:13, color:'var(--ink-muted)', lineHeight:1.6 }}>
                      Rua das Letras, 42 · São Paulo - SP<br />CEP: 01310-100
                    </div>
                  </div>
                  <Badge color="navy">Principal</Badge>
                </div>
              </div>
              <Btn variant="secondary" size="sm" onClick={() => navigate('checkout-address')}>+ Adicionar endereço</Btn>
            </>
          )}

          {/* Orders */}
          {activeTab === 'orders' && (
            <>
              <h2 style={{ fontSize:22, marginBottom:24 }}>Histórico de pedidos</h2>
              {mockOrders.map(o => (
                <div key={o.id} style={{
                  border:'1px solid var(--border)', borderRadius:'var(--radius-lg)',
                  padding:'16px 20px', marginBottom:12,
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                }}>
                  <div>
                    <div style={{ fontWeight:600, marginBottom:2 }}>#{o.id}</div>
                    <div style={{ fontSize:12, color:'var(--ink-muted)' }}>{o.date} · {o.items} livro{o.items > 1 ? 's' : ''}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:16, fontWeight:600, color:'var(--navy)' }}>R$ {o.total.toFixed(2).replace('.',',')}</div>
                    <Badge color={statusColor[o.status] || 'navy'}>{o.status}</Badge>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Settings */}
          {activeTab === 'settings' && (
            <>
              <h2 style={{ fontSize:22, marginBottom:24 }}>Configurações</h2>

              <div style={{ marginBottom:24 }}>
                <div style={{ fontWeight:500, marginBottom:12 }}>Tema</div>
                <div style={{ display:'flex', gap:12 }}>
                  {['light','dark'].map(t => (
                    <button key={t} onClick={() => { if (theme !== t) toggle(); }} style={{
                      padding:'10px 20px', borderRadius:'var(--radius-lg)',
                      border: theme === t ? '2px solid var(--navy)' : '1.5px solid var(--border)',
                      background: theme === t ? 'var(--navy-light)' : 'transparent',
                      color: theme === t ? 'var(--navy)' : 'var(--ink)',
                      cursor:'pointer', fontFamily:'var(--font-ui)', fontSize:14, fontWeight: theme === t ? 600 : 400,
                    }}>
                      {t === 'light' ? '☀ Claro' : '☾ Escuro'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom:24 }}>
                <div style={{ fontWeight:500, marginBottom:12 }}>Tamanho da fonte</div>
                <div style={{ display:'flex', gap:12 }}>
                  {[['sm','Pequena','A'],['md','Média','A'],['lg','Grande','A']].map(([val, label, a]) => (
                    <button key={val} onClick={() => setFontSize(val)} style={{
                      padding:'10px 20px', borderRadius:'var(--radius-lg)',
                      border: fontSize === val ? '2px solid var(--navy)' : '1.5px solid var(--border)',
                      background: fontSize === val ? 'var(--navy-light)' : 'transparent',
                      color: fontSize === val ? 'var(--navy)' : 'var(--ink)',
                      cursor:'pointer', fontFamily:'var(--font-ui)',
                      fontSize: val === 'sm' ? 12 : val === 'md' ? 14 : 16,
                      fontWeight: fontSize === val ? 600 : 400,
                    }}>{a} {label}</button>
                  ))}
                </div>
              </div>

              <Btn variant="primary" onClick={() => toast('Configurações salvas!')}>Salvar preferências</Btn>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

// ─── CHECKOUT HELPERS ─────────────────────────────────────────────────────────
function CheckoutProgress({ step }) {
  const steps = ['Carrinho', 'Endereço', 'Pagamento', 'Confirmação'];
  return (
    <div style={{ display:'flex', alignItems:'center', marginBottom:32, gap:0 }}>
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{
              width:28, height:28, borderRadius:'50%', fontSize:13, fontWeight:600,
              display:'flex', alignItems:'center', justifyContent:'center',
              background: i < step ? 'var(--green)' : i === step ? 'var(--navy)' : 'var(--cream-dark)',
              color: i <= step ? '#fff' : 'var(--ink-light)',
            }}>
              {i < step ? '✓' : i + 1}
            </div>
            <span style={{ fontSize:13, color: i === step ? 'var(--navy)' : 'var(--ink-muted)', fontWeight: i === step ? 600 : 400 }}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex:1, height:2, background: i < step ? 'var(--green)' : 'var(--border)', margin:'0 12px' }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

function OrderSummary({ items, total }) {
  const shipping = total >= 99 ? 0 : 14.9;
  return (
    <div style={{
      background:'var(--cream)', border:'1px solid var(--border)',
      borderRadius:'var(--radius-xl)', padding:'24px', height:'fit-content',
      position:'sticky', top:100,
    }}>
      <h3 style={{ fontSize:18, marginBottom:16 }}>Resumo</h3>
      {items.slice(0, 3).map(({ book, quantity }) => (
        <div key={book.id} style={{ display:'flex', gap:10, marginBottom:12, alignItems:'center' }}>
          <BookCover book={book} size="sm" />
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:500, lineHeight:1.3 }}>{book.title}</div>
            <div style={{ fontSize:11, color:'var(--ink-muted)' }}>x{quantity}</div>
          </div>
          <div style={{ fontSize:13, fontWeight:500 }}>R$ {(book.price * quantity).toFixed(2).replace('.',',')}</div>
        </div>
      ))}
      {items.length > 3 && <div style={{ fontSize:12, color:'var(--ink-muted)', marginBottom:12 }}>+{items.length - 3} itens</div>}
      <div style={{ borderTop:'1px solid var(--border)', marginTop:12, paddingTop:12 }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:6 }}>
          <span style={{ color:'var(--ink-muted)' }}>Subtotal</span>
          <span>R$ {total.toFixed(2).replace('.',',')}</span>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:12 }}>
          <span style={{ color:'var(--ink-muted)' }}>Frete</span>
          <span style={{ color: shipping === 0 ? 'var(--green)' : 'var(--ink)' }}>
            {shipping === 0 ? 'Grátis' : `R$ ${shipping.toFixed(2).replace('.',',')}`}
          </span>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:18, fontWeight:700 }}>
          <span>Total</span>
          <span style={{ color:'var(--navy)' }}>R$ {(total + shipping).toFixed(2).replace('.',',')}</span>
        </div>
      </div>
    </div>
  );
}

// ─── ROUTER ───────────────────────────────────────────────────────────────────
function Router() {
  const { page } = useNav();
  const { isOpen } = useCart();

  const pages = {
    'home': HomePage,
    'catalog': CatalogPage,
    'product': ProductPage,
    'auth': AuthPage,
    'profile': ProfilePage,
    'checkout-address': CheckoutAddressPage,
    'checkout-payment': CheckoutPaymentPage,
    'checkout-confirmation': CheckoutConfirmationPage,
  };

  const Page = pages[page] || HomePage;

  return (
    <div key={page} style={{ animation:'fadeIn .2s ease' }}>
      <Page />
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <style>{CSS}</style>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <NavProvider>
                <Header />
                <CartDrawer />
                <Router />
                <Footer />
              </NavProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </>
  );
}
