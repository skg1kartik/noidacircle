'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { VenetianMask, X, Check, Info, AlertTriangle } from 'lucide-react';

/* ---------- Brand ---------- */

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="logo-mark">
      <rect width="40" height="40" rx="12" fill="var(--primary)" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      <path d="M20 10.5c-3 0-5.2 2.2-5.2 5.1 0 3.9 5.2 8.9 5.2 8.9s5.2-5 5.2-8.9c0-2.9-2.2-5.1-5.2-5.1z" fill="#fff" />
      <circle cx="20" cy="15.7" r="1.9" fill="var(--primary)" />
      <circle cx="31" cy="9.5" r="3.4" fill="var(--saffron)" />
    </svg>
  );
}

/** Illustrated sector-grid map of Noida. Purely decorative; positions are stylised, not geographic. */
export function NoidaMap() {
  const cols = 12, rows = 8, w = 38, h = 30, gap = 6;
  const blocks: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const k = (i * 7 + r * 3) % 13;
      const fill = k === 0 || k === 6 ? 'var(--map-green)' : k === 3 || k === 10 ? 'var(--map-saffron)' : k === 8 ? 'var(--map-blue)' : 'var(--map-block)';
      blocks.push(<rect key={i} x={c * (w + gap)} y={r * (h + gap)} width={w} height={h} rx="7" fill={fill} />);
    }
  }
  const pin = (x: number, y: number, label: string, color: string, textColor = '#fff') => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0c-6.5 0-11 4.6-11 10.3C-11 18 0 28 0 28s11-10 11-17.7C11 4.6 6.5 0 0 0z" fill={color} />
      <circle cx="0" cy="10" r="4" fill="#fff" />
      <rect x="14" y="3" width={label.length * 7.2 + 16} height="24" rx="12" fill="#fff" stroke="var(--border)" />
      <text x="22" y="19" fontSize="12" fontWeight="700" fill={textColor === '#fff' ? 'var(--ink)' : textColor}>{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Illustrated map of Noida sectors" className="noida-map" preserveAspectRatio="xMidYMid slice">
      <g transform="translate(-26 -14) rotate(-8 260 150)">{blocks}</g>
      {/* Noida Expressway */}
      <path d="M-20 232 C 140 196, 300 168, 540 82" fill="none" stroke="var(--map-road-edge)" strokeWidth="24" strokeLinecap="round" />
      <path d="M-20 232 C 140 196, 300 168, 540 82" fill="none" stroke="#fff" strokeWidth="19" strokeLinecap="round" />
      <path d="M-20 232 C 140 196, 300 168, 540 82" fill="none" stroke="var(--map-road-edge)" strokeWidth="1.6" strokeDasharray="9 10" />
      {/* Aqua line */}
      <path d="M96 -14 C 120 80, 196 120, 238 312" fill="none" stroke="#2BB3C0" strokeWidth="5" strokeLinecap="round" />
      {[[108, 36], [150, 100], [204, 146], [226, 230]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#fff" stroke="#2BB3C0" strokeWidth="3" />
      ))}
      {pin(318, 52, 'Sector 62', 'var(--primary)')}
      {pin(150, 168, 'Sector 18', 'var(--saffron-deep)')}
      {pin(352, 150, 'Sector 137', 'var(--green)')}
    </svg>
  );
}

/* ---------- Avatar ---------- */

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, anonymous, size = 42 }: { name: string; anonymous?: boolean; size?: number }) {
  const tone = anonymous ? 'av-anon' : `av-${hash(name) % 6}`;
  const letter = (name.match(/[a-zA-Z]/)?.[0] ?? 'N').toUpperCase();
  return (
    <span className={`avatar ${tone}`} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {anonymous ? <VenetianMask size={size * 0.5} /> : letter}
    </span>
  );
}

/* ---------- Dismiss on outside click / Escape ---------- */

export function useDismiss<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close.current();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('mousedown', down);
    document.addEventListener('touchstart', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('touchstart', down);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return ref;
}

/* ---------- Modal (bottom sheet on phones) ---------- */

const modalStack: number[] = [];
let modalSeq = 0;

export function Modal({ onClose, labelledBy, children, wide }: { onClose: () => void; labelledBy: string; children: ReactNode; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const id = ++modalSeq;
    modalStack.push(id);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    // Only the top-most modal reacts to Escape.
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && modalStack[modalStack.length - 1] === id) close.current(); };
    document.addEventListener('keydown', key);
    return () => {
      modalStack.splice(modalStack.indexOf(id), 1);
      if (modalStack.length === 0) document.body.style.overflow = prev;
      document.removeEventListener('keydown', key);
    };
  }, []);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} tabIndex={-1} className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {children}
      </div>
    </div>
  );
}

/* ---------- Toasts ---------- */

export type Toast = { id: number; message: string; kind: 'success' | 'info' | 'error' };

export function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="toasts" aria-live="polite" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`}>
          <span className="toast-icon">{t.kind === 'success' ? <Check size={15} /> : t.kind === 'error' ? <AlertTriangle size={15} /> : <Info size={15} />}</span>
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}

export function useToasts() {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback((message: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.random();
    setList((l) => [...l.slice(-2), { id, message, kind }]);
    window.setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4200);
  }, [setList]);
  const dismiss = useCallback((id: number) => setList((l) => l.filter((t) => t.id !== id)), [setList]);
  return { toasts: list, push, dismiss };
}

/* ---------- Loading + empty states ---------- */

export function PostSkeletons({ count = 3 }: { count?: number }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label="Loading posts">
      {Array.from({ length: count }).map((_, i) => (
        <div className="post skeleton" key={i}>
          <div className="sk-row"><span className="sk sk-avatar" /><div className="sk-col"><span className="sk sk-line w40" /><span className="sk sk-line w25" /></div></div>
          <span className="sk sk-line w80 tall" />
          <span className="sk sk-line w100" />
          <span className="sk sk-line w60" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ emoji, title, text, action }: { emoji: string; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-emoji" aria-hidden="true">{emoji}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
