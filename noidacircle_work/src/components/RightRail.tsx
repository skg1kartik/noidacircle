'use client';

import { useMemo } from 'react';
import { CalendarDays, Flame, MapPin, ShieldCheck } from 'lucide-react';
import { demoEvents, type Post, type View } from '@/lib/data';

type Props = {
  posts: Post[];
  preview: boolean;
  onOpen: (post: Post) => void;
  onSector: (s: string) => void;
  onCategory: (id: string) => void;
  onView: (v: View) => void;
};

export function RightRail({ posts, preview, onOpen, onSector, onCategory, onView }: Props) {
  const trending = useMemo(() => [...posts].sort((a, b) => b.votes + b.comments * 2 - (a.votes + a.comments * 2)).slice(0, 4), [posts]);
  const sectors = useMemo(() => {
    const m: Record<string, number> = {};
    posts.forEach((p) => { m[p.sector] = (m[p.sector] ?? 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [posts]);
  const liveEvents = useMemo(() => posts.filter((p) => p.category === 'Events').slice(0, 2), [posts]);

  return (
    <aside className="right-rail" aria-label="Community highlights">
      <section className="rail-card">
        <h3><Flame size={18} />Trending in Noida</h3>
        {trending.length === 0 ? <p className="rail-empty">Trending posts will show up here as neighbours join in.</p> : (
          <ol className="trend-list">
            {trending.map((p) => (
              <li key={p.id}>
                <button onClick={() => onOpen(p)}>
                  <span className="trend-title">{p.title}</span>
                  <span className="trend-meta">{p.sector} · {p.comments} {p.comments === 1 ? 'reply' : 'replies'}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        {sectors.length > 0 && (
          <>
            <h4>Most discussed sectors</h4>
            <div className="chip-row wrap">
              {sectors.map(([s, n]) => <button key={s} className="chip chip-sm" onClick={() => onSector(s)}><MapPin size={13} />{s}<em>{n}</em></button>)}
            </div>
          </>
        )}
      </section>

      <section className="rail-card">
        <h3><CalendarDays size={18} />Around you</h3>
        {preview ? (
          <ul className="event-mini">
            {demoEvents.slice(0, 3).map((e) => (
              <li key={e.id}><span className="date-tile"><b>{e.day}</b><small>{e.when.replace(' ', '')}</small></span><span><b>{e.title}</b><small>{e.sector} · sample event</small></span></li>
            ))}
          </ul>
        ) : liveEvents.length > 0 ? (
          <ul className="event-mini">
            {liveEvents.map((e) => (
              <li key={e.id}><span className="date-tile"><b>🎉</b></span><button onClick={() => onOpen(e)}><b>{e.title}</b><small>{e.sector} · {e.created}</small></button></li>
            ))}
          </ul>
        ) : <p className="rail-empty">No events posted yet. Be the first to organise something.</p>}
        <button className="rail-link" onClick={() => onView('events')}>See all events</button>
        <div className="note"><ShieldCheck size={18} /><p>Urgent update? Check it against an official source before you share it.</p></div>
      </section>

      <section className="rail-card">
        <h3>Explore Noida</h3>
        <div className="explore-grid">
          <button onClick={() => { onView('home'); onCategory('food'); }}><span aria-hidden="true">🍜</span>Food & cafés</button>
          <button onClick={() => onView('market')}><span aria-hidden="true">🛍️</span>Shopping</button>
          <button onClick={() => { onView('home'); onCategory('housing'); }}><span aria-hidden="true">🏠</span>Housing</button>
          <button onClick={() => onView('market')}><span aria-hidden="true">🔧</span>Local services</button>
        </div>
      </section>

      <footer className="rail-foot">About · Guidelines · Privacy · Contact<br />© 2026 NoidaCircle. Made in Noida.</footer>
    </aside>
  );
}
