import { useEffect, useMemo, useState } from 'react';
import { hasSupabaseConfig, supabase } from './lib/supabaseClient';

const categories = ['all', 'general', 'academic', 'events', 'urgent', 'clubs', 'deadlines'];

const categoryLabels = {
  all: 'All',
  general: 'General',
  academic: 'Academic',
  events: 'Events',
  urgent: 'Urgent',
  clubs: 'Clubs',
  deadlines: 'Deadlines',
};

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function AuthPanel({ session }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const authPayload = { email, password };
    const result =
      mode === 'signup'
        ? await supabase.auth.signUp({
            ...authPayload,
            options: { data: { display_name: displayName } },
          })
        : await supabase.auth.signInWithPassword(authPayload);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(mode === 'signup' ? 'Account created. You are ready to post.' : 'Signed in successfully.');
      setEmail('');
      setPassword('');
      setDisplayName('');
    }

    setBusy(false);
  }

  if (session) {
    return (
      <section className="auth-card signed-in" aria-label="Account status">
        <div>
          <span className="eyebrow">Signed in</span>
          <strong>{session.user.email}</strong>
        </div>
        <button className="ghost-button" type="button" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </section>
    );
  }

  return (
    <section className="auth-card" aria-label="Sign in or register">
      <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
        <button
          className={mode === 'signin' ? 'active' : ''}
          type="button"
          onClick={() => setMode('signin')}
        >
          Sign in
        </button>
        <button
          className={mode === 'signup' ? 'active' : ''}
          type="button"
          onClick={() => setMode('signup')}
        >
          Register
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <label>
            Display name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Ayesha Khan"
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@bahria.edu.pk"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            placeholder="At least 6 characters"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
          />
        </label>
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Working...' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </form>
      {message && <p className="form-message">{message}</p>}
    </section>
  );
}

function NoticeForm({ session, onNoticeCreated }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('general');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');

    const { error: insertError } = await supabase.from('notices').insert({
      title: title.trim(),
      body: body.trim(),
      category,
      user_id: session.user.id,
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setTitle('');
      setBody('');
      setCategory('general');
      onNoticeCreated();
    }

    setBusy(false);
  }

  return (
    <section className="compose-panel" aria-label="Post a new notice">
      <div>
        <span className="eyebrow">Create notice</span>
        <h2>Post to the campus board</h2>
      </div>

      <form className="notice-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="Workshop registration closes today"
            required
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)} required>
            {categories
              .filter((item) => item !== 'all')
              .map((item) => (
                <option key={item} value={item}>
                  {categoryLabels[item]}
                </option>
              ))}
          </select>
        </label>
        <label className="wide-field">
          Body
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={5}
            placeholder="Add the important details students need to know."
            required
          />
        </label>
        <button className="primary-button wide-field" type="submit" disabled={busy}>
          {busy ? 'Posting...' : 'Publish notice'}
        </button>
      </form>
      {error && <p className="form-message error">{error}</p>}
    </section>
  );
}

function NoticeCard({ notice, session, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const ownsNotice = session?.user?.id === notice.user_id;

  async function handleDelete() {
    setDeleting(true);
    const { error } = await supabase.from('notices').delete().eq('id', notice.id);
    setDeleting(false);

    if (!error) {
      onDeleted(notice.id);
    }
  }

  return (
    <article className="notice-card">
      <div className="notice-card-header">
        <span className={`category-pill ${notice.category}`}>{categoryLabels[notice.category] ?? notice.category}</span>
        <time dateTime={notice.created_at}>{formatDate(notice.created_at)}</time>
      </div>
      <h3>{notice.title}</h3>
      <p>{notice.body}</p>
      {ownsNotice && (
        <button className="delete-button" type="button" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      )}
    </article>
  );
}

function NoticeBoard({ session }) {
  const [notices, setNotices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const visibleNotices = useMemo(() => {
    if (filter === 'all') return notices;
    return notices.filter((notice) => notice.category === filter);
  }, [filter, notices]);

  async function loadNotices() {
    const { data, error: fetchError } = await supabase
      .from('notices')
      .select('id, user_id, title, body, category, created_at')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setNotices(data ?? []);
      setError('');
    }
    setLoading(false);
  }

  useEffect(() => {
    loadNotices();

    const channel = supabase
      .channel('public:notices')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notices' },
        () => loadNotices(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <main className="board">
      {session && <NoticeForm session={session} onNoticeCreated={loadNotices} />}

      <section className="feed-panel" aria-label="Campus notice feed">
        <div className="feed-header">
          <div>
            <span className="eyebrow">Live feed</span>
            <h2>Campus notices</h2>
          </div>
          <div className="filter-tabs" role="tablist" aria-label="Filter notices by category">
            {categories.map((item) => (
              <button
                key={item}
                className={filter === item ? 'active' : ''}
                type="button"
                onClick={() => setFilter(item)}
              >
                {categoryLabels[item]}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="empty-state">Loading notices...</p>}
        {error && <p className="empty-state error">{error}</p>}
        {!loading && !error && visibleNotices.length === 0 && (
          <p className="empty-state">No notices in this category yet.</p>
        )}
        <div className="notice-grid">
          {visibleNotices.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              session={session}
              onDeleted={(id) => setNotices((items) => items.filter((item) => item.id !== id))}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoadingSession(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!hasSupabaseConfig) {
    return (
      <div className="setup-screen">
        <div className="setup-card">
          <span className="eyebrow">Setup needed</span>
          <h1>Campus Notice Board</h1>
          <p>
            Add your Supabase project values to <code>.env.local</code>, then restart the dev server.
          </p>
          <pre>{`VITE_SUPABASE_URL=...\nVITE_SUPABASE_ANON_KEY=...`}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <span className="eyebrow">BSE-6 Cloud Computing</span>
          <h1>Campus Notice Board</h1>
          <p>Public notices, protected posting, owner-only deletes, and realtime updates.</p>
        </div>
        {!loadingSession && <AuthPanel session={session} />}
      </header>
      <NoticeBoard session={session} />
    </div>
  );
}
