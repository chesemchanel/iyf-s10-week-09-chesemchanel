import { useState, useEffect } from 'react';

// ─── CUSTOM HOOK: useLocalStorage ─────────────────────────────
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch { return initialValue; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

// ─── CUSTOM HOOK: useToggle ───────────────────────────────────
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);
  const toggle   = () => setValue(v => !v);
  const setTrue  = () => setValue(true);
  const setFalse = () => setValue(false);
  return [value, { toggle, setTrue, setFalse }];
}

// ─── CUSTOM HOOK: useFetch ────────────────────────────────────
function useFetch(url) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch data');
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [url]);

  return { data, loading, error };
}

// ─── STYLES (inline object helpers) ──────────────────────────
const C = {
  bg:       '#0b0c0e',
  surface:  '#13141a',
  surface2: '#1c1e27',
  border:   '#272934',
  accent:   '#7c6dfa',
  accent2:  '#fa6d8e',
  green:    '#4ecca3',
  text:     '#e8e9f0',
  muted:    '#7a7d8e',
  radius:   '10px',
};

const s = {
  page: { minHeight: '100vh', background: C.bg, color: C.text, fontFamily: "'Outfit', system-ui, sans-serif" },
  header: { background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '0 2rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 },
  brand: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' },
  nav: { display: 'flex', gap: '0.25rem' },
  navBtn: (active) => ({ background: active ? C.accent : 'transparent', color: active ? '#fff' : C.muted, border: 'none', borderRadius: '6px', padding: '0.4rem 0.9rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s' }),
  btn: (variant = 'primary', size = 'md') => ({
    background: variant === 'primary' ? C.accent : variant === 'danger' ? 'transparent' : variant === 'green' ? C.green : C.surface2,
    color: variant === 'danger' ? C.muted : variant === 'green' ? C.bg : '#fff',
    border: variant === 'danger' ? `1px solid ${C.border}` : 'none',
    borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600,
    fontSize: size === 'sm' ? '0.78rem' : '0.9rem',
    padding: size === 'sm' ? '0.3rem 0.7rem' : '0.55rem 1.2rem',
    transition: 'all 0.15s',
  }),
  card: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: C.radius, padding: '1.25rem' },
  input: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '0.65rem 1rem', color: C.text, fontSize: '0.95rem', outline: 'none', width: '100%', fontFamily: 'inherit' },
  label: { fontSize: '0.82rem', fontWeight: 500, color: C.muted, display: 'block', marginBottom: '0.35rem' },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem', display: 'flex', gap: '2rem', alignItems: 'flex-start' },
  content: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  sidebar: { width: '260px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1rem' },
  heading: { fontWeight: 800, fontSize: '1.4rem', color: C.text, borderLeft: `3px solid ${C.accent}`, paddingLeft: '0.75rem' },
  spinner: { width: '32px', height: '32px', border: `3px solid ${C.border}`, borderTopColor: C.accent, borderRadius: '50%', animation: 'spin 0.7s linear infinite' },
  tag: { background: C.surface2, border: `1px solid ${C.border}`, color: C.muted, fontSize: '0.72rem', padding: '0.25rem 0.6rem', borderRadius: '20px', cursor: 'pointer' },
  postCard: (hovered) => ({ background: C.surface, border: `1px solid ${hovered ? C.accent : C.border}`, borderRadius: C.radius, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', transition: 'all 0.2s', transform: hovered ? 'translateY(-2px)' : 'none', cursor: 'pointer' }),
};

// ─── SHARED: LoadingSpinner ───────────────────────────────────
function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem', color: C.muted }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={s.spinner} />
      <p style={{ fontSize: '0.9rem' }}>{text}</p>
    </div>
  );
}

// ─── SHARED: ErrorMessage ─────────────────────────────────────
function ErrorMessage({ message, onRetry }) {
  return (
    <div style={{ background: 'rgba(250,109,142,0.08)', border: `1px solid ${C.accent2}`, borderRadius: C.radius, padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <span style={{ fontSize: '1.5rem' }}>⚠️</span>
      <div style={{ flex: 1 }}>
        <p style={{ color: C.accent2, fontWeight: 600, marginBottom: '0.25rem' }}>Something went wrong</p>
        <p style={{ color: C.muted, fontSize: '0.875rem' }}>{message}</p>
      </div>
      {onRetry && <button style={s.btn('primary', 'sm')} onClick={onRetry}>Retry</button>}
    </div>
  );
}

// ─── SHARED: Button ───────────────────────────────────────────
function Button({ text, onClick, variant = 'primary', size = 'md', disabled = false, loading = false }) {
  return (
    <button style={{ ...s.btn(variant, size), opacity: disabled ? 0.5 : 1 }} onClick={onClick} disabled={disabled || loading}>
      {loading ? '...' : text}
    </button>
  );
}

// ─── SHARED: Avatar ───────────────────────────────────────────
function Avatar({ name, size = 36 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  const colors = ['#7c6dfa', '#fa6d8e', '#4ecca3', '#f9c74f', '#4cc9f0'];
  const color = colors[name ? name.charCodeAt(0) % colors.length : 0];
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: size * 0.35, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

// ─── SHARED: Modal ────────────────────────────────────────────
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '1rem' }}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '14px', padding: '1.5rem', width: '100%', maxWidth: '480px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem' }}>{title}</h2>
          <button style={{ background: 'none', border: 'none', color: C.muted, fontSize: '1.2rem', cursor: 'pointer' }} onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── POST CARD ────────────────────────────────────────────────
function PostCard({ post, onLike, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  return (
    <article
      style={s.postCard(hovered)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onNavigate && onNavigate('post-detail', post.id)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Avatar name={post.author || `User ${post.userId}`} size={28} />
          <span style={{ fontSize: '0.8rem', color: C.muted }}>{post.author || `User ${post.userId}`}</span>
          {post.date && <><span style={{ color: C.border }}>·</span><span style={{ fontSize: '0.78rem', color: C.muted }}>{post.date}</span></>}
        </div>
        <button
          style={s.btn('danger', 'sm')}
          onClick={(e) => { e.stopPropagation(); onLike && onLike(post.id); }}
        >
          ♥ {post.likes || 0}
        </button>
      </div>
      <h3 style={{ fontWeight: 700, fontSize: '1rem', color: C.text, lineHeight: 1.35, textTransform: 'capitalize' }}>{post.title}</h3>
      <p style={{ color: C.muted, fontSize: '0.875rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {post.body || post.excerpt}
      </p>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {(post.tags || ['react', 'web']).slice(0, 3).map(tag => (
          <span key={tag} style={s.tag}>{tag}</span>
        ))}
      </div>
    </article>
  );
}

// ─── PAGE: Home ───────────────────────────────────────────────
function HomePage({ posts, loading, error, onLike, onNavigate, localPosts }) {
  const allPosts = [...localPosts, ...(posts || []).slice(0, 6)];
  return (
    <div style={s.content}>
      <div style={{ background: `linear-gradient(135deg, ${C.surface} 0%, ${C.surface2} 100%)`, border: `1px solid ${C.border}`, borderRadius: '14px', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', background: C.accent, opacity: 0.07, borderRadius: '50%' }} />
        <h1 style={{ fontWeight: 900, fontSize: '1.8rem', marginBottom: '0.5rem' }}>
          Welcome to <span style={{ color: C.accent }}>CommunityHub</span> 🚀
        </h1>
        <p style={{ color: C.muted, fontSize: '0.95rem', lineHeight: 1.6 }}>
          A space for developers to share ideas, tutorials, and stories. Fetching real posts from JSONPlaceholder API!
        </p>
      </div>

      <h2 style={s.heading}>Recent Posts</h2>
      {loading && <LoadingSpinner text="Fetching posts from API..." />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && allPosts.map(post => (
        <PostCard key={post.id} post={post} onLike={onLike} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

// ─── PAGE: Posts (with search/filter) ────────────────────────
function PostsPage({ posts, loading, error, onLike, onNavigate, localPosts }) {
  const [search, setSearch] = useState('');
  const allPosts = [...localPosts, ...(posts || [])];
  const filtered = allPosts.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.body || p.excerpt || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={s.content}>
      <h2 style={s.heading}>All Posts</h2>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: C.muted }}>🔍</span>
        <input
          style={{ ...s.input, paddingLeft: '2.5rem' }}
          placeholder="Search posts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      {loading && <LoadingSpinner text="Loading posts..." />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && (
        <>
          <p style={{ color: C.muted, fontSize: '0.85rem' }}>{filtered.length} post{filtered.length !== 1 ? 's' : ''} found</p>
          {filtered.length === 0
            ? <div style={{ ...s.card, textAlign: 'center', color: C.muted, padding: '3rem' }}>No posts match your search.</div>
            : filtered.map(post => <PostCard key={post.id} post={post} onLike={onLike} onNavigate={onNavigate} />)
          }
        </>
      )}
    </div>
  );
}

// ─── PAGE: Post Detail ────────────────────────────────────────
function PostDetailPage({ postId, onNavigate }) {
  const { data: post, loading, error } = useFetch(
    postId ? `https://jsonplaceholder.typicode.com/posts/${postId}` : null
  );
  const { data: comments, loading: commentsLoading } = useFetch(
    postId ? `https://jsonplaceholder.typicode.com/posts/${postId}/comments` : null
  );

  return (
    <div style={s.content}>
      <button style={{ ...s.btn('secondary', 'sm'), alignSelf: 'flex-start' }} onClick={() => onNavigate('posts')}>
        ← Back to Posts
      </button>
      {loading && <LoadingSpinner text="Loading post..." />}
      {error && <ErrorMessage message={error} onRetry={() => {}} />}
      {post && (
        <>
          <div style={s.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Avatar name={`User ${post.userId}`} size={40} />
              <div>
                <p style={{ fontWeight: 600 }}>User {post.userId}</p>
                <p style={{ fontSize: '0.8rem', color: C.muted }}>Post #{post.id}</p>
              </div>
            </div>
            <h1 style={{ fontWeight: 800, fontSize: '1.4rem', textTransform: 'capitalize', marginBottom: '1rem', lineHeight: 1.3 }}>{post.title}</h1>
            <p style={{ color: C.muted, lineHeight: 1.8 }}>{post.body}</p>
          </div>

          <h3 style={{ fontWeight: 700, color: C.text }}>Comments {commentsLoading ? '...' : `(${comments?.length || 0})`}</h3>
          {commentsLoading && <LoadingSpinner text="Loading comments..." />}
          {comments && comments.slice(0, 5).map(c => (
            <div key={c.id} style={{ ...s.card, display: 'flex', gap: '0.75rem' }}>
              <Avatar name={c.name} size={32} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.15rem' }}>{c.name}</p>
                <p style={{ fontSize: '0.78rem', color: C.accent, marginBottom: '0.4rem' }}>{c.email}</p>
                <p style={{ color: C.muted, fontSize: '0.875rem', lineHeight: 1.6 }}>{c.body}</p>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ─── PAGE: Create Post ────────────────────────────────────────
function CreatePostPage({ onAddPost, onNavigate }) {
  const [formData, setFormData] = useState({ title: '', body: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.body.trim()) {
      setError('Please fill in both title and content.');
      return;
    }
    onAddPost({ title: formData.title, body: formData.body });
    setSuccess(true);
    setTimeout(() => { onNavigate('home'); }, 1500);
  };

  return (
    <div style={s.content}>
      <h2 style={s.heading}>Create New Post</h2>
      {success
        ? <div style={{ ...s.card, textAlign: 'center', color: C.green, padding: '2rem' }}>✅ Post created! Redirecting...</div>
        : (
          <div style={s.card}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={s.label}>Title</label>
                <input style={s.input} name="title" value={formData.title} onChange={handleChange} placeholder="Give your post a great title..." />
              </div>
              <div>
                <label style={s.label}>Content</label>
                <textarea
                  style={{ ...s.input, resize: 'vertical', minHeight: '140px' }}
                  name="body" value={formData.body} onChange={handleChange}
                  placeholder="Share your thoughts..."
                />
              </div>
              {error && <p style={{ color: C.accent2, fontSize: '0.85rem' }}>{error}</p>}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Button text="Publish Post" variant="primary" onClick={handleSubmit} />
                <Button text="Cancel" variant="secondary" onClick={() => onNavigate('home')} />
              </div>
            </form>
          </div>
        )
      }
    </div>
  );
}

// ─── PAGE: About ──────────────────────────────────────────────
function AboutPage() {
  const features = [
    { icon: '⚡', title: 'useEffect', desc: 'Fetch real data from JSONPlaceholder API on mount' },
    { icon: '🪝', title: 'Custom Hooks', desc: 'useFetch, useLocalStorage, useToggle reusable hooks' },
    { icon: '🗺️', title: 'React Router', desc: 'Multi-page navigation with dynamic routes' },
    { icon: '⏳', title: 'Loading States', desc: 'Proper loading spinners and error handling' },
    { icon: '💾', title: 'localStorage', desc: 'Posts persist across browser sessions' },
    { icon: '🎨', title: 'Component Library', desc: 'Reusable Button, Modal, Avatar, Input components' },
  ];
  return (
    <div style={s.content}>
      <h2 style={s.heading}>About CommunityHub</h2>
      <div style={s.card}>
        <p style={{ color: C.muted, lineHeight: 1.8, marginBottom: '1rem' }}>
          CommunityHub is a Week 9 React project demonstrating advanced patterns including effects, data fetching, custom hooks, and routing.
        </p>
        <p style={{ color: C.muted, lineHeight: 1.8 }}>
          Posts are fetched from the <span style={{ color: C.accent }}>JSONPlaceholder API</span> — a free fake REST API for testing. Your own posts are saved to localStorage.
        </p>
      </div>
      <h3 style={{ fontWeight: 700, color: C.text }}>Features Implemented</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
        {features.map(f => (
          <div key={f.title} style={{ ...s.card, display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '1.5rem' }}>{f.icon}</span>
            <div>
              <p style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{f.title}</p>
              <p style={{ color: C.muted, fontSize: '0.83rem', lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────
function Sidebar({ totalPosts, apiPosts, onNavigate }) {
  const tags = ['React', 'JavaScript', 'CSS', 'Node.js', 'TypeScript', 'API', 'Hooks', 'Router'];
  return (
    <aside style={s.sidebar}>
      <div style={s.card}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: C.accent, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Stats</p>
        {[
          { label: 'Your Posts', value: totalPosts },
          { label: 'API Posts', value: apiPosts },
        ].map(stat => (
          <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: `1px solid ${C.border}` }}>
            <span style={{ color: C.muted, fontSize: '0.85rem' }}>{stat.label}</span>
            <span style={{ fontWeight: 700, color: C.accent }}>{stat.value}</span>
          </div>
        ))}
      </div>

      <div style={s.card}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: C.accent, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Quick Links</p>
        {[
          { label: '🏠 Home', page: 'home' },
          { label: '📝 All Posts', page: 'posts' },
          { label: '✍️ Write Post', page: 'create' },
          { label: 'ℹ️ About', page: 'about' },
        ].map(link => (
          <button key={link.page} onClick={() => onNavigate(link.page)}
            style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', color: C.muted, fontSize: '0.875rem', padding: '0.4rem 0', cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.15s' }}>
            {link.label}
          </button>
        ))}
      </div>

      <div style={s.card}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: C.accent, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Tags</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {tags.map(tag => <span key={tag} style={s.tag}>{tag}</span>)}
        </div>
      </div>
    </aside>
  );
}

// ─── HEADER ───────────────────────────────────────────────────
function Header({ currentPage, onNavigate, isLoggedIn, username, onLoginToggle, onShowCreate }) {
  const navItems = [
    { label: 'Home', page: 'home' },
    { label: 'Posts', page: 'posts' },
    { label: 'About', page: 'about' },
  ];
  return (
    <header style={s.header}>
      <div style={s.brand} onClick={() => onNavigate('home')}>
        <span style={{ color: C.accent, fontSize: '1.3rem' }}>◈</span>
        <span>CommunityHub</span>
      </div>
      <nav style={s.nav}>
        {navItems.map(item => (
          <button key={item.page} style={s.navBtn(currentPage === item.page)} onClick={() => onNavigate(item.page)}>
            {item.label}
          </button>
        ))}
      </nav>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {isLoggedIn && (
          <>
            <span style={{ fontSize: '0.82rem', color: C.muted }}>👋 {username}</span>
            <button style={s.btn('green', 'sm')} onClick={onShowCreate}>+ Post</button>
          </>
        )}
        <button style={s.btn(isLoggedIn ? 'secondary' : 'primary', 'sm')} onClick={onLoginToggle}>
          {isLoggedIn ? 'Log Out' : 'Log In'}
        </button>
      </div>
    </header>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────
export default function App() {
  // Simulated router state
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedPostId, setSelectedPostId] = useState(null);

  // Auth state (useLocalStorage custom hook)
  const [isLoggedIn, setIsLoggedIn] = useLocalStorage('ch_loggedIn', false);
  const [username, setUsername]     = useLocalStorage('ch_username', '');

  // Local posts state (persisted)
  const [localPosts, setLocalPosts] = useLocalStorage('ch_posts', []);

  // Likes state
  const [likes, setLikes] = useLocalStorage('ch_likes', {});

  // Login modal
  const [showLoginModal, { setTrue: openLogin, setFalse: closeLogin }] = useToggle(false);
  const [loginInput, setLoginInput] = useState('');

  // Create post modal
  const [showCreate, { toggle: toggleCreate, setFalse: closeCreate }] = useToggle(false);

  // Fetch posts from API
  const { data: apiPosts, loading, error } = useFetch('https://jsonplaceholder.typicode.com/posts?_limit=20');

  // Merge API likes into posts
  const enrichedApiPosts = (apiPosts || []).map(p => ({
    ...p,
    likes: likes[p.id] || 0,
    tags: ['api', 'web', 'dev'].slice(0, (p.id % 3) + 1),
  }));

  const enrichedLocalPosts = localPosts.map(p => ({
    ...p,
    likes: likes[p.id] || p.likes || 0,
  }));

  // Navigation handler
  const handleNavigate = (page, id = null) => {
    setCurrentPage(page);
    if (id) setSelectedPostId(id);
    if (page === 'post-detail') setCurrentPage('post-detail');
  };

  // Like handler (lifted state)
  const handleLike = (id) => {
    setLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  // Add post handler
  const handleAddPost = ({ title, body }) => {
    const newPost = {
      id: `local-${Date.now()}`,
      title,
      body,
      author: username || 'You',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      likes: 0,
      tags: ['new', 'community'],
      userId: 0,
    };
    setLocalPosts(prev => [newPost, ...prev]);
    closeCreate();
    setCurrentPage('home');
  };

  // Login handler
  const handleLogin = () => {
    if (!loginInput.trim()) return;
    setUsername(loginInput.trim());
    setIsLoggedIn(true);
    closeLogin();
    setLoginInput('');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
  };

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage posts={enrichedApiPosts} loading={loading} error={error} onLike={handleLike} onNavigate={handleNavigate} localPosts={enrichedLocalPosts} />;
      case 'posts':
        return <PostsPage posts={enrichedApiPosts} loading={loading} error={error} onLike={handleLike} onNavigate={handleNavigate} localPosts={enrichedLocalPosts} />;
      case 'post-detail':
        return <PostDetailPage postId={selectedPostId} onNavigate={handleNavigate} />;
      case 'create':
        return <CreatePostPage onAddPost={handleAddPost} onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage />;
      default:
        return <HomePage posts={enrichedApiPosts} loading={loading} error={error} onLike={handleLike} onNavigate={handleNavigate} localPosts={enrichedLocalPosts} />;
    }
  };

  return (
    <div style={s.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #0b0c0e; }
        a { color: inherit; text-decoration: none; }
        button, input, textarea { font-family: inherit; }
        textarea { resize: vertical; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #13141a; }
        ::-webkit-scrollbar-thumb { background: #272934; border-radius: 3px; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isLoggedIn={isLoggedIn}
        username={username}
        onLoginToggle={isLoggedIn ? handleLogout : openLogin}
        onShowCreate={() => isLoggedIn ? handleNavigate('create') : openLogin()}
      />

      <div style={s.main}>
        {renderPage()}
        <Sidebar
          totalPosts={localPosts.length}
          apiPosts={apiPosts?.length || 0}
          onNavigate={handleNavigate}
        />
      </div>

      {/* Login Modal */}
      <Modal isOpen={showLoginModal} onClose={closeLogin} title="Welcome Back 👋">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={s.label}>Username</label>
            <input
              style={s.input}
              placeholder="Enter your username..."
              value={loginInput}
              onChange={e => setLoginInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>
          <p style={{ fontSize: '0.8rem', color: C.muted }}>This is a simulated login — no password needed! Username is saved to localStorage.</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button text="Log In" variant="primary" onClick={handleLogin} />
            <Button text="Cancel" variant="secondary" onClick={closeLogin} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
