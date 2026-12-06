'use client';

import { useState } from 'react';
import { ArrowBigDown, ArrowBigUp, Bookmark, Flag, MapPin, MessageCircle, MoreHorizontal, Share2 } from 'lucide-react';
import { categoryMeta, type Post } from '@/lib/data';
import { Avatar, useDismiss } from '@/components/ui';

export type PostHandlers = {
  onVote: (id: string, dir: 1 | -1) => void;
  onOpen: (post: Post) => void;
  onSave: (id: string) => void;
  onShare: (post: Post) => void;
  onReport: (post: Post) => void;
  onSector: (sector: string) => void;
};

type Props = PostHandlers & { post: Post; myVote: number; saved: boolean };

export function PostCard({ post, myVote, saved, onVote, onOpen, onSave, onShare, onReport, onSector }: Props) {
  const [menu, setMenu] = useState(false);
  const menuRef = useDismiss<HTMLDivElement>(menu, () => setMenu(false));
  const meta = categoryMeta(post.category);
  const anonymous = post.author === 'anonymous_neighbor';
  const name = anonymous ? 'Anonymous neighbour' : post.author === 'you' ? 'You' : post.author;

  return (
    <article className="post">
      <header className="post-head">
        <Avatar name={post.author} anonymous={anonymous} />
        <div className="post-who">
          <span className="post-name">{name}</span>
          <span className="post-where">
            <button className="sector-link" onClick={() => onSector(post.sector)}><MapPin size={13} />{post.sector}</button>
            <span className="dot-sep" aria-hidden="true" />
            <span>{post.created}</span>
            {post.demo && <span className="sample-chip">Sample</span>}
          </span>
        </div>
        <span className={`cat-pill cat-${meta.id}`}><span aria-hidden="true">{meta.emoji}</span>{meta.label}</span>
        <div className="menu-wrap" ref={menuRef}>
          <button className="icon-btn" aria-label="More options" aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={18} /></button>
          {menu && (
            <div className="dropdown dropdown-right" role="menu">
              <button role="menuitem" onClick={() => { setMenu(false); onReport(post); }}><Flag size={15} />Report this post</button>
            </div>
          )}
        </div>
      </header>

      <h3 className="post-title"><button onClick={() => onOpen(post)}>{post.title}</button></h3>
      {post.body && <p className="post-body">{post.body}</p>}
      {post.imageUrl && <img className="post-image" src={post.imageUrl} alt={post.title} loading="lazy" />}

      <footer className="post-actions">
        <div className={`vote-pill ${myVote === 1 ? 'is-up' : myVote === -1 ? 'is-down' : ''}`}>
          <button className="vote-up" onClick={() => onVote(post.id, 1)} aria-label="Upvote" aria-pressed={myVote === 1}><ArrowBigUp size={20} fill={myVote === 1 ? 'currentColor' : 'none'} /></button>
          <span key={post.votes} className="vote-count">{post.votes}</span>
          <button className="vote-down" onClick={() => onVote(post.id, -1)} aria-label="Downvote" aria-pressed={myVote === -1}><ArrowBigDown size={20} fill={myVote === -1 ? 'currentColor' : 'none'} /></button>
        </div>
        <button className="action-pill" onClick={() => onOpen(post)}><MessageCircle size={17} />{post.comments}<span className="action-label"> {post.comments === 1 ? 'reply' : 'replies'}</span></button>
        <span className="spacer" />
        <button className={`action-pill ${saved ? 'is-saved' : ''}`} onClick={() => onSave(post.id)} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save post'}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /><span className="action-label">{saved ? 'Saved' : 'Save'}</span></button>
        <button className="action-pill" onClick={() => onShare(post)} aria-label="Share post"><Share2 size={17} /><span className="action-label">Share</span></button>
      </footer>
    </article>
  );
}
