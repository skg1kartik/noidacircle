'use client';

import { useMemo, useState, type RefObject } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  Bell, Bookmark, CalendarDays, ChevronDown, CircleHelp, Compass, Home, Laugh, LogOut, MapPin, Menu,
  Plus, Search, Siren, ShoppingBag, X, Check, MoreHorizontal, User as UserIcon,
} from 'lucide-react';
import { ALL_NOIDA, POPULAR_SECTORS, SECTORS, type View } from '@/lib/data';
import { Logo, useDismiss } from '@/components/ui';

export const NAV_ITEMS: { view: View; label: string; Icon: typeof Home }[] = [
  { view: 'home', label: 'Home', Icon: Home },
  { view: 'ask', label: 'Ask Noida', Icon: CircleHelp },
  { view: 'civic', label: 'Civic Tracker', Icon: Siren },
  { view: 'sectors', label: 'Explore Sectors', Icon: Compass },
  { view: 'events', label: 'Events', Icon: CalendarDays },
  { view: 'market', label: 'Marketplace', Icon: ShoppingBag },
  { view: 'unfiltered', label: 'Noida Unfiltered', Icon: Laugh },
  { view: 'saved', label: 'Saved Posts', Icon: Bookmark },
];

function initialsOf(user: User) {
  const name = (user.user_metadata?.username as string | undefined) ?? user.email ?? 'U';
  return name.slice(0, 2).toUpperCase();
}

/* ---------------- Top bar ---------------- */

type TopBarProps = {
  search: string;
  setSearch: (v: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  mobileSearch: boolean;
  setMobileSearch: (v: boolean) => void;
  homeSector: string;
  setHomeSector: (s: string) => void;
  onPickSector: (s: string) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaved: () => void;
  onCreate: () => void;
  onMenu: () => void;
  onHome: () => void;
};

export function TopBar(p: TopBarProps) {
  const [loc, setLoc] = useState(false);
  const [bell, setBell] = useState(false);
  const [prof, setProf] = useState(false);
  const [focus, setFocus] = useState(false);
  const locRef = useDismiss<HTMLDivElement>(loc, () => setLoc(false));
  const bellRef = useDismiss<HTMLDivElement>(bell, () => setBell(false));
  const profRef = useDismiss<HTMLDivElement>(prof, () => setProf(false));
  const searchBox = useDismiss<HTMLDivElement>(focus, () => setFocus(false));

  const suggestions = useMemo(() => {
    const q = p.search.trim().toLowerCase();
    const names = SECTORS.map((s) => s.name);
    return (q ? names.filter((n) => n.toLowerCase().includes(q)) : POPULAR_SECTORS).slice(0, 5);
  }, [p.search]);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="icon-btn menu-btn" onClick={p.onMenu} aria-label="Open menu"><Menu size={22} /></button>
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); p.onHome(); }} aria-label="NoidaCircle home">
          <Logo size={36} />
          <span className="brand-text"><b>Noida<span>Circle</span></b><small>Your city. Your people.</small></span>
        </a>

        <div className={`search-wrap ${p.mobileSearch ? 'is-open' : ''}`} ref={searchBox}>
          <div className="search">
            <Search size={18} />
            <input
              ref={p.searchRef}
              value={p.search}
              onChange={(e) => p.setSearch(e.target.value)}
              onFocus={() => setFocus(true)}
              onKeyDown={(e) => { if (e.key === 'Enter') { setFocus(false); (e.target as HTMLInputElement).blur(); } }}
              placeholder="Search Noida, sectors, people, discussions…"
              aria-label="Search NoidaCircle"
            />
            {p.search ? <button className="search-clear" onClick={() => p.setSearch('')} aria-label="Clear search"><X size={16} /></button> : <kbd>Ctrl K</kbd>}
            <button className="search-cancel" onClick={() => { p.setMobileSearch(false); p.setSearch(''); }}>Cancel</button>
          </div>
          {focus && (
            <div className="dropdown search-pop">
              <div className="dropdown-title">{p.search ? 'Sectors' : 'Popular sectors'}</div>
              {suggestions.length === 0 && <div className="dropdown-empty">No sector matches. Press Enter to search posts.</div>}
              {suggestions.map((s) => (
                <button key={s} onClick={() => { setFocus(false); p.setSearch(''); p.onPickSector(s); p.setMobileSearch(false); }}><MapPin size={15} />{s}</button>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-end">
          <div className="menu-wrap loc-wrap" ref={locRef}>
            <button className="loc-btn" onClick={() => setLoc(!loc)} aria-expanded={loc} aria-haspopup="listbox" aria-label={`Your area: ${p.homeSector === ALL_NOIDA ? 'Noida' : p.homeSector}`}>
              <MapPin size={16} /><span>{p.homeSector === ALL_NOIDA ? 'Noida' : p.homeSector}</span><ChevronDown size={15} />
            </button>
            {loc && (
              <div className="dropdown dropdown-right loc-pop" role="listbox">
                <div className="dropdown-title">Your area</div>
                {[ALL_NOIDA, ...SECTORS.map((s) => s.name)].map((s) => (
                  <button key={s} role="option" aria-selected={p.homeSector === s} onClick={() => { p.setHomeSector(s); setLoc(false); }}>
                    <span className="dd-label">{s === ALL_NOIDA ? 'Whole of Noida' : s}</span>
                    {p.homeSector === s && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="icon-btn search-toggle" onClick={() => { p.setMobileSearch(true); setTimeout(() => p.searchRef.current?.focus(), 30); }} aria-label="Search"><Search size={21} /></button>

          <div className="menu-wrap" ref={bellRef}>
            <button className="icon-btn" onClick={() => setBell(!bell)} aria-label="Notifications" aria-expanded={bell}><Bell size={21} /></button>
            {bell && (
              <div className="dropdown dropdown-right bell-pop">
                <div className="dropdown-title">Notifications</div>
                <div className="bell-empty"><span aria-hidden="true">🔔</span><b>Nothing new yet</b><p>Replies to your posts will show up here once notifications are switched on.</p></div>
              </div>
            )}
          </div>

          <button className="btn btn-primary create-btn" onClick={p.onCreate}><Plus size={18} /><span>Create post</span></button>

          {p.user ? (
            <div className="menu-wrap" ref={profRef}>
              <button className="me-btn" onClick={() => setProf(!prof)} aria-label="Your account" aria-expanded={prof}>{initialsOf(p.user)}</button>
              {prof && (
                <div className="dropdown dropdown-right">
                  <div className="dropdown-user"><b>{(p.user.user_metadata?.username as string | undefined) ?? 'Neighbour'}</b><span>{p.user.email}</span></div>
                  <button onClick={() => { setProf(false); p.onSaved(); }}><Bookmark size={15} />Saved posts</button>
                  <button onClick={() => { setProf(false); p.onSignOut(); }}><LogOut size={15} />Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-ghost signin-btn" onClick={p.onSignIn} aria-label="Sign in"><UserIcon size={18} className="signin-icon" /><span>Sign in</span></button>
          )}
        </div>
      </div>
    </header>
  );
}

/* ---------------- Left navigation (desktop sidebar + mobile drawer) ---------------- */

type LeftNavProps = {
  view: View;
  sector: string;
  sectorCounts: Record<string, number>;
  savedCount: number;
  open: boolean;
  onClose: () => void;
  onView: (v: View) => void;
  onSector: (s: string) => void;
  onCreate: () => void;
};

export function LeftNav({ view, sector, sectorCounts, savedCount, open, onClose, onView, onSector, onCreate }: LeftNavProps) {
  const activeIndex = NAV_ITEMS.findIndex((n) => n.view === view);
  return (
    <>
      <div className={`drawer-scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`left-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="drawer-head">
          <span className="brand-text"><b>Noida<span>Circle</span></b></span>
          <button className="icon-btn" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="nav-list">
          <span className="nav-indicator" style={{ transform: `translateY(${Math.max(activeIndex, 0) * 46}px)`, opacity: activeIndex < 0 ? 0 : 1 }} aria-hidden="true" />
          {NAV_ITEMS.map(({ view: v, label, Icon }) => (
            <button key={v} className={`nav-item ${view === v ? 'is-active' : ''}`} onClick={() => onView(v)} aria-current={view === v ? 'page' : undefined}>
              <Icon size={20} /><span>{label}</span>
              {v === 'saved' && savedCount > 0 && <em className="nav-badge">{savedCount}</em>}
            </button>
          ))}
        </nav>

        <div className="nav-section">
          <div className="nav-section-head"><h4>Popular sectors</h4>{sector !== ALL_NOIDA && <button onClick={() => onSector(ALL_NOIDA)}>Show all</button>}</div>
          <div className="sector-list">
            {POPULAR_SECTORS.map((s) => (
              <button key={s} className={`sector-item ${sector === s ? 'is-active' : ''}`} onClick={() => onSector(s)}>
                <span className="sector-bullet" aria-hidden="true" />
                <span>{s}</span>
                {sectorCounts[s] ? <em>{sectorCounts[s]}</em> : null}
              </button>
            ))}
          </div>
          <button className="see-all" onClick={() => onView('sectors')}>See all sectors</button>
        </div>

        <button className="btn btn-primary drawer-create" onClick={onCreate}><Plus size={18} />Create post</button>
      </aside>
    </>
  );
}

/* ---------------- Mobile bottom bar ---------------- */

export function BottomNav({ view, onView, onCreate, onMore }: { view: View; onView: (v: View) => void; onCreate: () => void; onMore: () => void }) {
  const moreActive = !['home', 'ask', 'civic'].includes(view);
  return (
    <nav className="bottom-nav" aria-label="Primary">
      <button className={view === 'home' ? 'is-active' : ''} onClick={() => onView('home')}><Home size={22} /><span>Home</span></button>
      <button className={view === 'ask' ? 'is-active' : ''} onClick={() => onView('ask')}><CircleHelp size={22} /><span>Ask</span></button>
      <button className="bn-create" onClick={onCreate} aria-label="Create post"><Plus size={26} /></button>
      <button className={view === 'civic' ? 'is-active' : ''} onClick={() => onView('civic')}><Siren size={22} /><span>Civic</span></button>
      <button className={moreActive ? 'is-active' : ''} onClick={onMore}><MoreHorizontal size={22} /><span>More</span></button>
    </nav>
  );
}
