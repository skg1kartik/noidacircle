'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { Check, MapPin, Plus, Send } from 'lucide-react';
import {
  ASK_TOPICS, CIVIC_STEPS, CIVIC_TYPES, MARKET_KEYWORDS, MARKET_KINDS, SECTORS, civicStatusLabel, civicStepIndex,
  demoEvents, demoListings, type CivicIssue, type Post,
} from '@/lib/data';
import { Avatar, EmptyState, NoidaMap, PostSkeletons } from '@/components/ui';
import { PostCard, type PostHandlers } from '@/components/PostCard';

/* ---------------- Hero ---------------- */

export function Hero({ stats, preview, onCreate, onAsk }: { stats: { discussions: number; sectors: number; today: number }; preview: boolean; onCreate: () => void; onAsk: () => void }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Hello, Noida! <span className="wave" aria-hidden="true">👋</span></h1>
        <p className="hero-sub">What’s happening in your neighbourhood today?</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={onCreate}><Plus size={18} />Share an update</button>
          <button className="btn btn-soft" onClick={onAsk}>Ask Noida</button>
        </div>
        <dl className="hero-stats">
          <div><dt>Discussions</dt><dd>{stats.discussions}</dd></div>
          <div><dt>Active sectors</dt><dd>{stats.sectors}</dd></div>
          <div><dt>Posted today</dt><dd>{stats.today}</dd></div>
        </dl>
        <p className="hero-caption">{preview ? 'Based on sample posts. Not live Noida data.' : 'Counted from the latest posts in the community feed.'}</p>
      </div>
      <div className="hero-art" aria-hidden="true"><NoidaMap /></div>
    </section>
  );
}

export function ComposeStrip({ user, onOpen }: { user: User | null; onOpen: (category?: string) => void }) {
  const name = (user?.user_metadata?.username as string | undefined) ?? 'you';
  return (
    <div className="compose-strip">
      <Avatar name={name} size={44} />
      <button className="compose-fake" onClick={() => onOpen()}>What’s happening in your part of Noida?</button>
      <div className="compose-quick">
        <button onClick={() => onOpen('Questions')}>🙋 Ask</button>
        <button onClick={() => onOpen('Civic Issues')}>🚧 Report</button>
        <button onClick={() => onOpen('Events')}>🎉 Event</button>
      </div>
    </div>
  );
}

/* ---------------- Feed ---------------- */

type FeedProps = PostHandlers & { posts: Post[]; loading: boolean; votes: Record<string, number>; saved: string[]; empty: ReactNode };

export function FeedList({ posts, loading, votes, saved, empty, ...h }: FeedProps) {
  if (loading) return <PostSkeletons />;
  if (posts.length === 0) return <>{empty}</>;
  return (
    <div className="feed">
      {posts.map((p) => <PostCard key={p.id} post={p} myVote={votes[p.id] ?? 0} saved={saved.includes(p.id)} {...h} />)}
      <div className="feed-end"><span aria-hidden="true">🌇</span><b>You’re all caught up</b><p>That’s everything from your neighbourhood for now.</p></div>
    </div>
  );
}

export function PageHeader({ emoji, title, text, action }: { emoji: string; title: string; text: string; action?: ReactNode }) {
  return (
    <header className="page-head">
      <span className="page-emoji" aria-hidden="true">{emoji}</span>
      <div><h1>{title}</h1><p>{text}</p></div>
      {action && <div className="page-action">{action}</div>}
    </header>
  );
}

/* ---------------- Ask Noida ---------------- */

export function AskHero({ onAsk }: { onAsk: (title: string) => void }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  return (
    <section className="ask-hero">
      <h1>Ask Noida anything.</h1>
      <p>Restaurants, rentals, routes, schools. Someone nearby has probably been through it.</p>
      <form className="ask-box" onSubmit={(e) => { e.preventDefault(); onAsk(text.trim()); setText(''); }}>
        <input ref={ref} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Which Sector 62 café has the best Wi-Fi?" aria-label="Your question" />
        <button className="btn btn-primary" type="submit"><Send size={16} /><span>Ask</span></button>
      </form>
      <div className="chip-row wrap" aria-label="Topics to start from">
        {ASK_TOPICS.map((t) => (
          <button key={t.label} className="chip" onClick={() => { setText(t.prompt); ref.current?.focus(); }}><span aria-hidden="true">{t.emoji}</span>{t.label}</button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Civic Tracker ---------------- */

const CIVIC_EMOJI: Record<string, string> = { 'Roads and potholes': '🚧', Garbage: '🗑️', Electricity: '⚡', 'Water supply': '💧', Streetlights: '💡', Drainage: '🌧️', 'Public infrastructure': '🏗️' };

function Stepper({ status }: { status: string }) {
  const at = civicStepIndex(status);
  return (
    <ol className="stepper" aria-label={`Status: ${civicStatusLabel(status)}`}>
      {CIVIC_STEPS.map((s, i) => (
        <li key={s.key} className={i < at ? 'is-done' : i === at ? 'is-current' : ''}>
          <span className="step-dot">{i <= at ? <Check size={12} strokeWidth={3} /> : null}</span>
          <span className="step-label">{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

type CivicProps = { issues: CivicIssue[]; loading: boolean; error: string; preview: boolean; onReport: () => void; onOpenPost: (postId: string) => void };

export function CivicView({ issues, loading, error, preview, onReport, onOpenPost }: CivicProps) {
  const [type, setType] = useState('All');
  const shown = type === 'All' ? issues : issues.filter((i) => i.type === type);
  const counts = useMemo(() => {
    const c = [0, 0, 0, 0];
    issues.forEach((i) => { c[civicStepIndex(i.status)]++; });
    return c;
  }, [issues]);

  return (
    <>
      <PageHeader emoji="🚧" title="Civic Tracker" text="Report what needs fixing and follow it from first report to resolution." action={<button className="btn btn-primary" onClick={onReport}><Plus size={18} />Report an issue</button>} />
      <div className="trust-banner">
        <b>How statuses work.</b> “Reported” means a neighbour posted it here. An issue only moves to “Submitted to authority” or “Resolved” after that is confirmed in our records. NoidaCircle does not file complaints for you.
      </div>
      {preview && <div className="preview-note">Sample issues for preview. They are not real reports.</div>}

      <div className="status-summary">
        {CIVIC_STEPS.map((s, i) => <div key={s.key}><b>{counts[i]}</b><span>{s.label}</span></div>)}
      </div>

      <div className="chip-row scroll" aria-label="Issue type">
        {['All', ...CIVIC_TYPES].map((t) => <button key={t} className={`chip ${type === t ? 'is-active' : ''}`} onClick={() => setType(t)}>{t !== 'All' && <span aria-hidden="true">{CIVIC_EMOJI[t]}</span>}{t}</button>)}
      </div>

      {loading ? <PostSkeletons count={2} /> : error ? (
        <EmptyState emoji="⚠️" title="Couldn’t load civic issues" text={error} />
      ) : shown.length === 0 ? (
        <EmptyState emoji="🌿" title="No issues here" text={type === 'All' ? 'Nothing has been reported yet. If something near you needs fixing, report it.' : `No ${type.toLowerCase()} issues reported yet.`} action={<button className="btn btn-primary" onClick={onReport}>Report an issue</button>} />
      ) : (
        <div className="civic-list">
          {shown.map((i) => (
            <article className="civic-card" key={i.id}>
              <header>
                <span className="civic-type"><span aria-hidden="true">{CIVIC_EMOJI[i.type] ?? '🏗️'}</span>{i.type}</span>
                <span className={`status-badge st-${civicStepIndex(i.status)}`}>{civicStatusLabel(i.status)}</span>
              </header>
              <h3>{i.title}</h3>
              {i.body && <p>{i.body}</p>}
              <Stepper status={i.status} />
              <footer>
                <span><MapPin size={14} />{i.sector} · {i.created}</span>
                {i.reference && <span className="ref">Reference {i.reference}</span>}
                {i.postId && !i.demo && <button className="link-btn" onClick={() => onOpenPost(i.postId as string)}>View discussion</button>}
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------------- Explore Sectors ---------------- */

export function SectorsView({ counts, homeSector, onPick, onSetHome }: { counts: Record<string, number>; homeSector: string; onPick: (s: string) => void; onSetHome: (s: string) => void }) {
  return (
    <>
      <PageHeader emoji="🧭" title="Explore Sectors" text="Pick a sector to see what its neighbours are talking about." />
      <div className="sector-grid">
        {SECTORS.map((s, i) => (
          <article key={s.name} className={`sector-tile tone-${i % 6}`}>
            <button className="tile-main" onClick={() => onPick(s.name)}>
              <span className="tile-code">{s.short}</span>
              <span className="tile-name">{s.name}</span>
              <span className="tile-vibe">{s.vibe}</span>
              <span className="tile-count">{counts[s.name] ? `${counts[s.name]} ${counts[s.name] === 1 ? 'post' : 'posts'}` : 'No posts yet'}</span>
            </button>
            <button className={`tile-home ${homeSector === s.name ? 'is-on' : ''}`} onClick={() => onSetHome(s.name)} aria-pressed={homeSector === s.name}>
              {homeSector === s.name ? <><Check size={14} />My area</> : 'Set as my area'}
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

/* ---------------- Events ---------------- */

export function EventsView({ preview, posts, loading, onCreate, feed }: { preview: boolean; posts: Post[]; loading: boolean; onCreate: () => void; feed: Omit<FeedProps, 'posts' | 'loading' | 'empty'> }) {
  return (
    <>
      <PageHeader emoji="🎉" title="Events & meetups" text="Meetups, clean-ups, open mics and everything else happening around Noida." action={<button className="btn btn-primary" onClick={onCreate}><Plus size={18} />Host an event</button>} />
      {preview && (
        <>
          <div className="preview-note">Sample events for preview. They are not real listings.</div>
          <div className="event-grid">
            {demoEvents.map((e) => (
              <article className="event-card" key={e.id}>
                <span className="date-tile lg"><b>{e.day}</b><small>{e.when}</small></span>
                <div><h3>{e.title}</h3><p><MapPin size={14} />{e.sector}</p><small>Hosted by {e.host}</small></div>
              </article>
            ))}
          </div>
        </>
      )}
      <h2 className="section-title">{preview ? 'Event posts' : 'Upcoming from neighbours'}</h2>
      <FeedList posts={posts} loading={loading} {...feed} empty={<EmptyState emoji="🗓️" title="No events yet" text="Nobody has posted an event yet. Host a meetup and invite your neighbours." action={<button className="btn btn-primary" onClick={onCreate}>Host an event</button>} />} />
      <p className="muted small note-line">RSVPs aren’t available yet. Use the replies on each post to confirm who’s coming.</p>
    </>
  );
}

/* ---------------- Marketplace ---------------- */

function kindOf(p: Post) {
  const text = ` ${p.title} ${p.body} `.toLowerCase();
  for (const [kind, words] of Object.entries(MARKET_KEYWORDS)) if (words.some((w) => text.includes(w))) return kind;
  return p.category === 'Housing' ? 'Flats & rentals' : 'Used products';
}

const KIND_EMOJI: Record<string, string> = { 'Flats & rentals': '🏢', Flatmates: '🔑', Furniture: '🪑', 'Used products': '📦', Jobs: '💼', Services: '🔧' };

export function MarketView({ preview, posts, loading, search, onCreate, onOpen, onSample }: { preview: boolean; posts: Post[]; loading: boolean; search: string; onCreate: () => void; onOpen: (p: Post) => void; onSample: () => void }) {
  const [kind, setKind] = useState('All');
  const q = search.trim().toLowerCase();
  const live = posts.filter((p) => (kind === 'All' || kindOf(p) === kind) && (!q || `${p.title} ${p.body} ${p.sector}`.toLowerCase().includes(q)));
  const samples = demoListings.filter((l) => (kind === 'All' || l.kind === kind) && (!q || `${l.title} ${l.sector}`.toLowerCase().includes(q)));

  return (
    <>
      <PageHeader emoji="🛍️" title="Marketplace" text="Rentals, flatmates, furniture, jobs and services from people in your sector." action={<button className="btn btn-primary" onClick={onCreate}><Plus size={18} />Post a listing</button>} />
      <div className="chip-row scroll" aria-label="Listing type">
        {MARKET_KINDS.map((k) => <button key={k} className={`chip ${kind === k ? 'is-active' : ''}`} onClick={() => setKind(k)}>{k !== 'All' && <span aria-hidden="true">{KIND_EMOJI[k] ?? ''}</span>}{k}</button>)}
      </div>
      {preview && <div className="preview-note">Sample listings for preview. They are not real offers.</div>}
      {loading ? <PostSkeletons count={2} /> : (preview ? samples.length === 0 : live.length === 0) ? (
        <EmptyState emoji="📦" title="Nothing listed here yet" text="Be the first to post a listing in this category." action={<button className="btn btn-primary" onClick={onCreate}>Post a listing</button>} />
      ) : (
        <div className="listing-grid">
          {preview ? samples.map((l) => (
            <article className="listing" key={l.id}>
              <div className="listing-art" aria-hidden="true">{l.emoji}</div>
              <span className="listing-kind">{l.kind}</span>
              <h3>{l.title}</h3>
              <p className="listing-price">{l.price}</p>
              <p className="listing-meta"><MapPin size={13} />{l.sector} · {l.created}</p>
              <button className="btn btn-soft btn-sm" onClick={onSample}>Message seller</button>
            </article>
          )) : live.map((p) => (
            <article className="listing" key={p.id}>
              <div className="listing-art" aria-hidden="true">{KIND_EMOJI[kindOf(p)]}</div>
              <span className="listing-kind">{kindOf(p)}</span>
              <h3>{p.title}</h3>
              {p.body && <p className="listing-body">{p.body}</p>}
              <p className="listing-meta"><MapPin size={13} />{p.sector} · {p.created}</p>
              <button className="btn btn-soft btn-sm" onClick={() => onOpen(p)}>View and reply</button>
            </article>
          ))}
        </div>
      )}
      <p className="muted small note-line">Listings are community posts. Always meet in a public place and never pay in advance to someone you haven’t met.</p>
    </>
  );
}

