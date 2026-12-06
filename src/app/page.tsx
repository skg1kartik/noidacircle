'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { X } from 'lucide-react';
import {
  ALL_NOIDA, CATEGORY_FILTERS, POPULAR_SECTORS, demoCivic, demoPosts, matchesCategory,
  type CivicIssue, type CommentRow, type FeedTab, type Post, type View,
} from '@/lib/data';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { fetchCivic, fetchComments, fetchMine, fetchPosts } from '@/lib/posts';
import { EmptyState, Toasts, useToasts } from '@/components/ui';
import { BottomNav, LeftNav, TopBar } from '@/components/Nav';
import { RightRail } from '@/components/RightRail';
import { Composer, type ComposerValues } from '@/components/Composer';
import { AuthDialog, CommentsDialog, ReportDialog } from '@/components/Dialogs';
import { AskHero, CivicView, ComposeStrip, EventsView, FeedList, Hero, MarketView, PageHeader, SectorsView } from '@/components/Views';

const TABS: { id: FeedTab; label: string }[] = [
  { id: 'foryou', label: 'For you' },
  { id: 'latest', label: 'Latest' },
  { id: 'trending', label: 'Trending' },
  { id: 'nearby', label: 'Nearby' },
];

const HOME_KEY = 'nc_home_sector';

const forYouScore = (p: Post) => (p.votes + p.comments * 2 + 2) / Math.pow(p.ageMin / 60 + 2, 1.2);
const hotScore = (p: Post) => p.votes + p.comments * 2;

export default function HomePage() {
  const configured = isSupabaseConfigured;
  const { toasts, push: toast, dismiss } = useToasts();

  /* navigation + filters */
  const [view, setView] = useState<View>('home');
  const [tab, setTab] = useState<FeedTab>('foryou');
  const [sector, setSector] = useState(ALL_NOIDA);
  const [catId, setCatId] = useState('all');
  const [search, setSearch] = useState('');
  const [homeSector, setHomeSectorState] = useState(ALL_NOIDA);
  const [drawer, setDrawer] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [askSort, setAskSort] = useState<'unanswered' | 'latest' | 'popular'>('unanswered');
  const searchRef = useRef<HTMLInputElement>(null);

  /* data */
  const [posts, setPosts] = useState<Post[]>(configured ? [] : demoPosts);
  const [loading, setLoading] = useState(configured);
  const [backendError, setBackendError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [myVotes, setMyVotes] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState<string[]>([]);
  const [civic, setCivic] = useState<CivicIssue[]>(configured ? [] : demoCivic);
  const [civicLoading, setCivicLoading] = useState(false);
  const [civicError, setCivicError] = useState('');
  const [civicVersion, setCivicVersion] = useState(0);

  /* dialogs */
  const [authOpen, setAuthOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [composer, setComposer] = useState<{ category: string; title: string; sector: string; anonymous?: boolean } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [thread, setThread] = useState<Post | null>(null);
  const [threadRows, setThreadRows] = useState<CommentRow[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [reporting, setReporting] = useState<Post | null>(null);

  const userId = user?.id ?? null;

  /* ---------- effects ---------- */

  useEffect(() => {
    try { const v = window.localStorage.getItem(HOME_KEY); if (v) setHomeSectorState(v); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    client.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = client.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadPosts = useCallback(async () => {
    const client = getSupabase();
    if (!client) return;
    setLoading(true);
    const res = await fetchPosts(client);
    if (res.error) setBackendError(res.error); else { setBackendError(''); setPosts(res.posts); }
    setLoading(false);
  }, []);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    if (!userId) { setMyVotes({}); setSaved([]); return; }
    let live = true;
    fetchMine(client, userId).then((r) => { if (live) { setMyVotes(r.votes); setSaved(r.saved); } });
    return () => { live = false; };
  }, [userId]);

  useEffect(() => {
    if (view !== 'civic') return;
    const client = getSupabase();
    if (!client) return;
    let live = true;
    setCivicLoading(true);
    fetchCivic(client).then((r) => {
      if (!live) return;
      setCivic(r.issues); setCivicError(r.error ?? ''); setCivicLoading(false);
    });
    return () => { live = false; };
  }, [view, civicVersion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---------- navigation helpers ---------- */

  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  function goView(v: View) {
    setView(v); setSector(ALL_NOIDA); setDrawer(false); setMobileSearch(false);
    if (v === 'home') { setCatId('all'); setSearch(''); setTab('foryou'); }
    toTop();
  }
  function pickSector(s: string) { setView('home'); setSector(s); setCatId('all'); setDrawer(false); toTop(); }
  function pickCategory(id: string) { setView('home'); setCatId(id); toTop(); }
  function setHomeSector(s: string) {
    setHomeSectorState(s);
    try { window.localStorage.setItem(HOME_KEY, s); } catch { /* storage unavailable */ }
    toast(s === ALL_NOIDA ? 'Showing all of Noida.' : `${s} is now your area. Check the Nearby tab.`, 'success');
  }
  function onSearch(v: string) {
    setSearch(v);
    if (v && !['home', 'ask', 'market', 'unfiltered', 'events', 'saved'].includes(view)) setView('home');
  }

  function openAuth(message?: string) { setAuthOpen(true); if (message) toast(message, 'info'); }

  function openComposer(category = 'Local News', title = '', anonymous = false) {
    setDrawer(false);
    setComposer({ category, title, anonymous, sector: homeSector !== ALL_NOIDA ? homeSector : sector !== ALL_NOIDA ? sector : 'Sector 62' });
  }

  /* ---------- derived lists ---------- */

  const sectorCounts = useMemo(() => {
    const m: Record<string, number> = {};
    posts.forEach((p) => { m[p.sector] = (m[p.sector] ?? 0) + 1; });
    return m;
  }, [posts]);

  const stats = useMemo(() => ({
    discussions: posts.length,
    sectors: new Set(posts.map((p) => p.sector)).size,
    today: posts.filter((p) => p.ageMin < 1440).length,
  }), [posts]);

  const pool = useCallback((cats: string[]) => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) =>
      (sector === ALL_NOIDA || p.sector === sector) &&
      (cats.length === 0 || cats.some((c) => matchesCategory(p, c))) &&
      (!q || `${p.title} ${p.body} ${p.sector} ${p.category} ${p.author}`.toLowerCase().includes(q)),
    );
  }, [posts, sector, search]);

  const homeList = useMemo(() => {
    let list = pool(catId === 'all' ? [] : [catId]);
    if (tab === 'nearby' && homeSector !== ALL_NOIDA) list = list.filter((p) => p.sector === homeSector);
    const sorted = [...list];
    if (tab === 'latest') sorted.sort((a, b) => a.ageMin - b.ageMin);
    else if (tab === 'trending') sorted.sort((a, b) => hotScore(b) - hotScore(a));
    else sorted.sort((a, b) => forYouScore(b) - forYouScore(a));
    return sorted;
  }, [pool, catId, tab, homeSector]);

  const askList = useMemo(() => {
    let list = pool(['questions']);
    if (askSort === 'unanswered') list = list.filter((p) => p.comments === 0).concat(list.filter((p) => p.comments > 0));
    else if (askSort === 'popular') list = [...list].sort((a, b) => hotScore(b) - hotScore(a));
    else list = [...list].sort((a, b) => a.ageMin - b.ageMin);
    return list;
  }, [pool, askSort]);

  const memeList = useMemo(() => pool(['memes']).sort((a, b) => forYouScore(b) - forYouScore(a)), [pool]);
  const eventList = useMemo(() => pool(['events']).sort((a, b) => a.ageMin - b.ageMin), [pool]);
  const marketList = useMemo(() => pool(['market', 'housing']).sort((a, b) => a.ageMin - b.ageMin), [pool]);
  const savedList = useMemo(() => pool([]).filter((p) => saved.includes(p.id)), [pool, saved]);

  /* ---------- actions ---------- */

  async function vote(id: string, dir: 1 | -1) {
    const client = getSupabase();
    const current = myVotes[id] ?? 0;
    const next = current === dir ? 0 : dir;
    const apply = () => {
      setMyVotes((v) => ({ ...v, [id]: next }));
      setPosts((items) => items.map((p) => (p.id === id ? { ...p, votes: p.votes + next - current } : p)));
    };
    if (!client || id.startsWith('demo-')) { apply(); return; }
    if (!user) { openAuth('Sign in to vote on community posts.'); return; }
    const res = next === 0
      ? await client.from('votes').delete().eq('post_id', id).eq('user_id', user.id)
      : await client.from('votes').upsert({ post_id: id, user_id: user.id, vote: next }, { onConflict: 'user_id,post_id' });
    if (res.error) { toast(res.error.message, 'error'); return; }
    apply();
  }

  async function toggleSave(id: string) {
    const client = getSupabase();
    const isSaved = saved.includes(id);
    if (client && !id.startsWith('demo-')) {
      if (!user) { openAuth('Sign in to save posts.'); return; }
      const res = isSaved
        ? await client.from('saved_posts').delete().eq('post_id', id).eq('user_id', user.id)
        : await client.from('saved_posts').upsert({ post_id: id, user_id: user.id }, { onConflict: 'user_id,post_id' });
      if (res.error) { toast(res.error.message, 'error'); return; }
    }
    setSaved((s) => (isSaved ? s.filter((x) => x !== id) : [...s, id]));
    toast(isSaved ? 'Removed from saved posts.' : 'Saved. You’ll find it under Saved Posts.', 'success');
  }

  async function share(p: Post) {
    const text = `${p.title} — NoidaCircle`;
    try {
      if (navigator.share) { await navigator.share({ title: p.title, text, url: window.location.origin }); return; }
      await navigator.clipboard.writeText(`${text}\n${window.location.origin}`);
      toast('Copied to your clipboard.', 'success');
    } catch { /* sharing cancelled */ }
  }

  async function openThread(post: Post) {
    setThread(post); setThreadRows([]); setCommentText('');
    const client = getSupabase();
    if (!client || post.id.startsWith('demo-')) { setThreadLoading(false); return; }
    setThreadLoading(true);
    const res = await fetchComments(client, post.id);
    setThreadLoading(false);
    if (res.error) toast(`Could not load replies: ${res.error}`, 'error'); else setThreadRows(res.rows);
  }

  async function submitComment() {
    if (!commentText.trim() || !thread) return;
    if (thread.id.startsWith('demo-')) { toast('This is a sample post. Publish a real post to start a thread.', 'info'); return; }
    const client = getSupabase();
    if (!client) { toast('Connect Supabase to publish replies for everyone.', 'info'); return; }
    if (!user) { openAuth('Sign in to join the discussion.'); return; }
    setCommentBusy(true);
    const { error } = await client.from('comments').insert({ post_id: thread.id, author_id: user.id, body: commentText.trim() });
    setCommentBusy(false);
    if (error) { toast(error.message, 'error'); return; }
    setCommentText('');
    const res = await fetchComments(client, thread.id);
    if (!res.error) setThreadRows(res.rows);
    setPosts((cur) => cur.map((p) => (p.id === thread.id ? { ...p, comments: p.comments + 1 } : p)));
    setThread((t) => (t ? { ...t, comments: t.comments + 1 } : t));
    toast('Reply posted.', 'success');
  }

  async function submitReport(reason: string) {
    if (!reporting) return;
    if (reporting.id.startsWith('demo-')) { toast('Sample posts can’t be reported.', 'info'); setReporting(null); return; }
    const client = getSupabase();
    if (!client) { toast('Reports will be sent once the community backend is connected.', 'info'); setReporting(null); return; }
    if (!user) { openAuth('Sign in to report content.'); return; }
    const { error } = await client.from('reports').insert({ reporter_id: user.id, post_id: reporting.id, reason });
    if (error) { toast(error.message, 'error'); return; }
    setReporting(null);
    toast('Thanks. Your report is with the moderation team.', 'success');
  }

  async function publish(v: ComposerValues) {
    if (v.title.length < 4) { toast('Your headline needs at least 4 characters.', 'error'); return; }
    const client = getSupabase();
    if (!client) {
      const local: Post = { id: crypto.randomUUID(), title: v.title, body: v.body, sector: v.sector, category: v.category, author: v.anonymous ? 'anonymous_neighbor' : 'you', created: 'just now', ageMin: 0, votes: 0, comments: 0 };
      setPosts((p) => [local, ...p]); setComposer(null); setView('home'); setTab('latest'); setCatId('all'); setSector(ALL_NOIDA);
      toast('Added to this preview only. Connect Supabase to publish for everyone.', 'info');
      toTop();
      return;
    }
    if (!user) { openAuth('Sign in to publish to the community.'); return; }
    setPublishing(true);
    const { data: sectorRow, error: sectorError } = await client.from('sectors').select('id').eq('name', v.sector).maybeSingle();
    if (sectorError || !sectorRow) { setPublishing(false); toast(sectorError?.message ?? `${v.sector} isn’t set up yet. Run supabase/phase3.sql.`, 'error'); return; }
    const postType = v.category === 'Questions' ? 'question' : v.category === 'Civic Issues' ? 'civic_issue' : v.category === 'Marketplace' ? 'marketplace' : v.category === 'Traffic' ? 'alert' : 'discussion';
    const { data: created, error } = await client.from('posts').insert({ author_id: user.id, sector_id: sectorRow.id, title: v.title, body: v.body, category: v.category, post_type: postType, is_anonymous: v.anonymous, location_label: v.sector }).select('id').single();
    if (error) { setPublishing(false); toast(error.message, 'error'); return; }
    let civicWarning = '';
    if (v.category === 'Civic Issues' && created?.id) {
      const { error: civicError } = await client.from('civic_issues').insert({ post_id: created.id, reporter_id: user.id, sector_id: sectorRow.id, issue_type: v.issueType });
      if (civicError) civicWarning = civicError.message; else setCivicVersion((n) => n + 1);
    }
    await loadPosts();
    setPublishing(false);
setComposer(null);
setView('home');
setTab('latest');
setSector(ALL_NOIDA);
setCatId('all');
setSearch('');
setDrawer(false);
setMobileSearch(false);
toTop();
    if (civicWarning) toast(`Posted, but the civic tracker entry failed: ${civicWarning}`, 'error');
    else toast(v.category === 'Civic Issues' ? 'Posted and added to the Civic Tracker as “Reported”.' : 'Your post is live on NoidaCircle.', 'success');
  }

  async function submitAuth(mode: 'signin' | 'signup', email: string, password: string, username: string) {
    const client = getSupabase();
    if (!client) { toast('Add your Supabase URL and anon key to .env.local first.', 'error'); return; }
    setAuthBusy(true);
    const result = mode === 'signup'
      ? await client.auth.signUp({ email, password, options: { data: { username: username.trim() } } })
      : await client.auth.signInWithPassword({ email, password });
    setAuthBusy(false);
    if (result.error) { toast(result.error.message, 'error'); return; }
    if (mode === 'signup' && !result.data.session) { toast('Check your email to confirm your account, then sign in.', 'info'); return; }
    setUser(result.data.user); setAuthOpen(false);
    toast(mode === 'signup' ? 'Welcome to NoidaCircle!' : 'You’re signed in.', 'success');
  }

  async function signOut() {
    const client = getSupabase();
    if (client) await client.auth.signOut();
    setUser(null); setMyVotes({}); setSaved([]);
    toast('You’ve signed out.', 'info');
  }

  /* ---------- render helpers ---------- */

  const handlers = { onVote: vote, onOpen: openThread, onSave: toggleSave, onShare: share, onReport: setReporting, onSector: pickSector };
  const feedProps = { ...handlers, votes: myVotes, saved };
  const preview = !configured;
  const sectorPill = sector !== ALL_NOIDA && (
    <div className="filter-pill"><span>Showing <b>{sector}</b></span><button onClick={() => setSector(ALL_NOIDA)} aria-label="Clear sector filter"><X size={14} /></button></div>
  );
  const quiet = (
    <EmptyState
      emoji="🌤️"
      title="It’s quiet here"
      text={search ? `Nothing matches “${search}”. Try another word or sector.` : 'No posts match these filters yet. Start the conversation.'}
      action={<div className="empty-actions"><button className="btn btn-primary" onClick={() => openComposer()}>Create a post</button><button className="btn btn-ghost" onClick={() => { setSector(ALL_NOIDA); setCatId('all'); setSearch(''); }}>Clear filters</button></div>}
    />
  );
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  return (
    <div className={`app ${drawer ? 'drawer-open' : ''}`}>
      <TopBar
        search={search} setSearch={onSearch} searchRef={searchRef} mobileSearch={mobileSearch} setMobileSearch={setMobileSearch}
        homeSector={homeSector} setHomeSector={setHomeSector} onPickSector={pickSector}
        user={user} onSignIn={() => openAuth()} onSignOut={signOut} onSaved={() => goView('saved')}
        onCreate={() => openComposer()} onMenu={() => setDrawer(true)} onHome={() => goView('home')}
      />

      <div className="page">
        <LeftNav view={view} sector={sector} sectorCounts={sectorCounts} savedCount={saved.length} open={drawer} onClose={() => setDrawer(false)} onView={goView} onSector={(s) => (s === ALL_NOIDA ? setSector(ALL_NOIDA) : pickSector(s))} onCreate={() => openComposer()} />

        <main className="content" id="main">
          {view === 'home' && (
            <>
              <Hero stats={stats} preview={preview} onCreate={() => openComposer()} onAsk={() => goView('ask')} />
              <ComposeStrip user={user} onOpen={(c) => openComposer(c)} />
              {preview && <div className="preview-note">Preview mode: these are sample posts, not real Noida updates. Connect Supabase to go live.</div>}
              {backendError && <div className="error-note">Couldn’t load the feed: {backendError} <button onClick={loadPosts}>Try again</button></div>}

              <div className="tabs" role="tablist" aria-label="Feed">
                <span className="tab-indicator" style={{ transform: `translateX(${tabIndex * 100}%)` }} aria-hidden="true" />
                {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} className={`tab ${tab === t.id ? 'is-active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>)}
              </div>
              <div className="chip-row scroll" aria-label="Categories">
                {CATEGORY_FILTERS.map((c) => <button key={c.id} className={`chip ${catId === c.id ? 'is-active' : ''}`} onClick={() => setCatId(c.id)}><span aria-hidden="true">{c.emoji}</span>{c.label}</button>)}
              </div>
              <div className="chip-row scroll mobile-sectors" aria-label="Sectors">
                {[ALL_NOIDA, ...POPULAR_SECTORS].map((s) => <button key={s} className={`chip chip-sector ${sector === s ? 'is-active' : ''}`} onClick={() => setSector(s)}>{s}</button>)}
              </div>
              {sectorPill}

              {tab === 'nearby' && homeSector === ALL_NOIDA ? (
                <EmptyState emoji="📍" title="Pick your area" text="Choose your sector and Nearby will show what your neighbours are posting."
                  action={<div className="chip-row wrap center">{POPULAR_SECTORS.map((s) => <button key={s} className="chip" onClick={() => setHomeSector(s)}>{s}</button>)}</div>} />
              ) : (
                <FeedList posts={homeList} loading={loading} {...feedProps} empty={tab === 'nearby' ? (
                  <EmptyState emoji="🏘️" title={`Quiet in ${homeSector}`} text="No posts from your area match yet. Be the first to post something local." action={<button className="btn btn-primary" onClick={() => openComposer()}>Create a post</button>} />
                ) : quiet} />
              )}
            </>
          )}

          {view === 'ask' && (
            <>
              <AskHero onAsk={(t) => openComposer('Questions', t)} />
              <div className="tabs tabs-3" role="tablist" aria-label="Question order">
                <span className="tab-indicator" style={{ transform: `translateX(${['unanswered', 'latest', 'popular'].indexOf(askSort) * 100}%)` }} aria-hidden="true" />
                {([['unanswered', 'Needs answers'], ['latest', 'Latest'], ['popular', 'Popular']] as const).map(([id, label]) => <button key={id} role="tab" aria-selected={askSort === id} className={`tab ${askSort === id ? 'is-active' : ''}`} onClick={() => setAskSort(id)}>{label}</button>)}
              </div>
              {sectorPill}
              <FeedList posts={askList} loading={loading} {...feedProps} empty={<EmptyState emoji="🙋" title="No questions yet" text="Nobody has asked anything here yet. Your question could start the conversation." action={<button className="btn btn-primary" onClick={() => openComposer('Questions')}>Ask Noida</button>} />} />
            </>
          )}

          {view === 'civic' && (
            <CivicView
              issues={civic} loading={civicLoading} error={civicError} preview={preview}
              onReport={() => openComposer('Civic Issues')}
              onOpenPost={(id) => { const p = posts.find((x) => x.id === id); if (p) openThread(p); else toast('Open this thread from the main feed.', 'info'); }}
            />
          )}

          {view === 'sectors' && <SectorsView counts={sectorCounts} homeSector={homeSector} onPick={pickSector} onSetHome={setHomeSector} />}

          {view === 'events' && <EventsView preview={preview} posts={eventList} loading={loading} onCreate={() => openComposer('Events')} feed={feedProps} />}

          {view === 'market' && <MarketView preview={preview} posts={marketList} loading={loading} search={search} onCreate={() => openComposer('Marketplace')} onOpen={openThread} onSample={() => toast('This is a sample listing, so there’s no seller to message.', 'info')} />}

          {view === 'unfiltered' && (
            <>
              <PageHeader emoji="😅" title="Noida Unfiltered" text="Memes, rants and everyday Noida moments. Be funny, not cruel." action={<button className="btn btn-primary" onClick={() => openComposer('Memes & Rants', '', true)}>Post anonymously</button>} />
              {sectorPill}
              <FeedList posts={memeList} loading={loading} {...feedProps} empty={<EmptyState emoji="🤪" title="Nothing unfiltered yet" text="No memes or rants here. Someone has to say it first." action={<button className="btn btn-primary" onClick={() => openComposer('Memes & Rants', '', true)}>Say it</button>} />} />
            </>
          )}

          {view === 'saved' && (
            <>
              <PageHeader emoji="🔖" title="Saved posts" text="Posts you’ve bookmarked, kept in one place." />
              <FeedList posts={savedList} loading={loading} {...feedProps} empty={<EmptyState emoji="🔖" title="Nothing saved yet" text={configured && !user ? 'Sign in to save posts and find them here on any device.' : 'Tap the bookmark on any post to keep it here.'} action={<button className="btn btn-primary" onClick={() => (configured && !user ? openAuth() : goView('home'))}>{configured && !user ? 'Sign in' : 'Browse the feed'}</button>} />} />
            </>
          )}
        </main>

        <RightRail posts={posts} preview={preview} onOpen={openThread} onSector={pickSector} onCategory={pickCategory} onView={goView} />
      </div>

      <BottomNav view={view} onView={goView} onCreate={() => openComposer()} onMore={() => setDrawer(true)} />

      {composer && <Composer key={`${composer.category}-${composer.title}`} initial={composer} busy={publishing} onClose={() => setComposer(null)} onSubmit={publish} />}
      {authOpen && <AuthDialog busy={authBusy} onClose={() => setAuthOpen(false)} onSubmit={submitAuth} />}
      {thread && <CommentsDialog post={thread} rows={threadRows} loading={threadLoading} text={commentText} setText={setCommentText} busy={commentBusy} onSubmit={submitComment} onClose={() => setThread(null)} />}
      {reporting && <ReportDialog post={reporting} onClose={() => setReporting(null)} onSubmit={submitReport} />}
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
