'use client';

import { useState } from 'react';
import { ImagePlus, Send } from 'lucide-react';
import { CIVIC_TYPES, COMPOSER_CATEGORIES, SECTORS } from '@/lib/data';
import { Avatar, Modal } from '@/components/ui';

export type ComposerValues = { category: string; title: string; body: string; sector: string; anonymous: boolean; issueType: string };

type Props = {
  initial: { category: string; title: string; sector: string; anonymous?: boolean };
  busy: boolean;
  onClose: () => void;
  onSubmit: (values: ComposerValues) => void;
};

export function Composer({ initial, busy, onClose, onSubmit }: Props) {
  const [category, setCategory] = useState(initial.category);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState('');
  const [sector, setSector] = useState(initial.sector);
  const [anonymous, setAnonymous] = useState(!!initial.anonymous);
  const [issueType, setIssueType] = useState(CIVIC_TYPES[0]);
  const meta = COMPOSER_CATEGORIES.find((c) => c.value === category) ?? COMPOSER_CATEGORIES[0];
  const ready = title.trim().length >= 4;

  return (
    <Modal onClose={onClose} labelledBy="composer-title" wide>
      <div className="composer">
        <div className="composer-head">
          <Avatar name="you" anonymous={anonymous} size={44} />
          <div>
            <h2 id="composer-title">What’s happening in your part of Noida?</h2>
            <p>{anonymous ? 'Your name will be hidden from other residents.' : 'Share it with your neighbours.'}</p>
          </div>
        </div>

        <div className="chip-row composer-cats" role="radiogroup" aria-label="Post type">
          {COMPOSER_CATEGORIES.map((c) => (
            <button key={c.value} role="radio" aria-checked={category === c.value} className={`chip ${category === c.value ? 'is-active' : ''}`} onClick={() => setCategory(c.value)}>
              <span aria-hidden="true">{c.emoji}</span>{c.label}
            </button>
          ))}
        </div>

        <input className="field composer-title-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder={meta.prompt} aria-label="Headline" autoFocus />
        <textarea className="field composer-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={10000} placeholder="Add details, context or a question (optional)" aria-label="Details" />

        {category === 'Civic Issues' && (
          <div className="composer-civic">
            <label className="field-label">What kind of issue is it?
              <select className="field" value={issueType} onChange={(e) => setIssueType(e.target.value)}>{CIVIC_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <p className="trust-note">This shares the issue with your neighbours. It does not file a complaint with any authority.</p>
          </div>
        )}

        <div className="composer-row">
          <label className="field-label">Sector
            <select className="field" value={sector} onChange={(e) => setSector(e.target.value)}>{SECTORS.map((s) => <option key={s.name}>{s.name}</option>)}</select>
          </label>
          <label className="switch-row">
            <input type="checkbox" role="switch" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            <span className="switch" aria-hidden="true" />
            <span>Post anonymously</span>
          </label>
        </div>

        <div className="composer-foot">
          <span className="muted small"><ImagePlus size={15} /> Photo uploads are coming soon</span>
          <span className="spacer" />
          <span className={`small ${title.length > 180 ? 'warn' : 'muted'}`}>{title.length}/200</span>
          <button className="btn btn-primary" disabled={!ready || busy} onClick={() => onSubmit({ category, title: title.trim(), body: body.trim(), sector, anonymous, issueType })}>
            <Send size={16} />{busy ? 'Posting…' : 'Post'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
