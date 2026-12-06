'use client';

import { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { CommentRow, Post } from '@/lib/data';
import { categoryMeta } from '@/lib/data';
import { Avatar, Modal } from '@/components/ui';

/* ---------------- Auth ---------------- */

export function AuthDialog({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (mode: 'signin' | 'signup', email: string, password: string, username: string) => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const valid = !!email && password.length >= 8 && (mode === 'signin' || username.trim().length >= 3);

  return (
    <Modal onClose={onClose} labelledBy="auth-title">
      <div className="dialog-body">
        <div className="auth-art" aria-hidden="true">📍</div>
        <h2 id="auth-title">{mode === 'signup' ? 'Join NoidaCircle' : 'Welcome back'}</h2>
        <p className="dialog-sub">{mode === 'signup' ? 'Create an account to post, vote and reply to your neighbours.' : 'Sign in to keep the conversation going.'}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (valid && !busy) onSubmit(mode, email, password, username); }}>
          {mode === 'signup' && (
            <label className="field-label">Username
              <input className="field" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. kartik_noida" autoComplete="username" />
            </label>
          )}
          <label className="field-label">Email address
            <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </label>
          <label className="field-label">Password
            <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={!valid || busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to NoidaCircle?'}{' '}
          <button onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}>{mode === 'signup' ? 'Sign in' : 'Create account'}</button>
        </p>
      </div>
    </Modal>
  );
}

/* ---------------- Comments ---------------- */

type CommentsProps = {
  post: Post;
  rows: CommentRow[];
  loading: boolean;
  text: string;
  setText: (v: string) => void;
  busy: boolean;
  onSubmit: () => void;
  onClose: () => void;
};

export function CommentsDialog({ post, rows, loading, text, setText, busy, onSubmit, onClose }: CommentsProps) {
  const meta = categoryMeta(post.category);
  const anon = post.author === 'anonymous_neighbor';
  return (
    <Modal onClose={onClose} labelledBy="comments-title" wide>
      <div className="dialog-body thread">
        <div className="thread-head">
          <Avatar name={post.author} anonymous={anon} size={38} />
          <div className="post-who">
            <span className="post-name">{anon ? 'Anonymous neighbour' : post.author}</span>
            <span className="post-where"><MapPin size={13} />{post.sector}<span className="dot-sep" aria-hidden="true" /><span>{post.created}</span></span>
          </div>
          <span className={`cat-pill cat-${meta.id}`}><span aria-hidden="true">{meta.emoji}</span>{meta.label}</span>
        </div>
        <h2 id="comments-title">{post.title}</h2>
        {post.body && <p className="thread-text">{post.body}</p>}

        <div className="comment-list" aria-busy={loading}>
          {loading ? (
            <><span className="sk sk-line w80" /><span className="sk sk-line w60" /></>
          ) : rows.length === 0 ? (
            <div className="comment-empty"><span aria-hidden="true">💬</span>No replies yet. Be the first to help out.</div>
          ) : rows.map((c) => (
            <div className="comment" key={c.id}>
              <Avatar name={c.author} size={32} />
              <div><b>{c.author}</b><small>{c.created}</small><p>{c.body}</p></div>
            </div>
          ))}
        </div>

        <label className="field-label">Your reply
          <textarea className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add context, an answer or a helpful update…" />
        </label>
        <button className="btn btn-primary btn-block" disabled={!text.trim() || busy} onClick={onSubmit}>{busy ? 'Posting…' : 'Post reply'}</button>
      </div>
    </Modal>
  );
}

/* ---------------- Report ---------------- */

const REASONS = ['Misleading information', 'Harassment or hate', 'Personal information / doxxing', 'Spam or scam', 'Threat or unsafe content', 'Other community guideline issue'];

export function ReportDialog({ post, onClose, onSubmit }: { post: Post; onClose: () => void; onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  return (
    <Modal onClose={onClose} labelledBy="report-title">
      <div className="dialog-body">
        <h2 id="report-title">Report this post</h2>
        <p className="dialog-sub">Reports go to the moderation team. Disagreeing with a post is not a reason to report it.</p>
        <p className="report-target">“{post.title}”</p>
        <div className="radio-list" role="radiogroup" aria-label="Reason">
          {REASONS.map((r) => (
            <label key={r} className={`radio ${reason === r ? 'is-active' : ''}`}>
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /><span>{r}</span>
            </label>
          ))}
        </div>
        <button className="btn btn-primary btn-block" onClick={() => onSubmit(reason)}>Send report</button>
      </div>
    </Modal>
  );
}
