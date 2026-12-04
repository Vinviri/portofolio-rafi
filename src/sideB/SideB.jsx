import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';
import { sideBData } from './data.js';
import { formatAge, formatSubscribers, hasSideBData } from './format.js';

/* "Side B": a quiet pill in the navbar that opens a panel with the latest YouTube videos. */

export default function SideB() {
  const [open, setOpen] = useState(false);
  // Nothing of the panel (and none of its YouTube images) renders before the first open.
  const [hasOpened, setHasOpened] = useState(false);
  const pillRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) pillRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // The panel is portaled outside #root, so making #root inert keeps focus inside the dialog.
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      root?.removeAttribute('inert');
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!hasSideBData(sideBData)) return null;

  const openPanel = () => {
    setHasOpened(true);
    setOpen(true);
  };

  return (
    <>
      <button
        ref={pillRef}
        type="button"
        onClick={openPanel}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="My YouTube channel"
        className="inline-flex items-center gap-1.5 h-7 px-2.5 ml-1 rounded-full border border-border bg-surface text-xs font-medium text-text-secondary hover:border-border-hover hover:text-text transition-colors"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Side B
      </button>

      {/* Portaled: the header's backdrop-blur would otherwise pin fixed children to the header. */}
      {hasOpened &&
        createPortal(
          <SideBPanel data={sideBData} open={open} onClose={() => setOpen(false)} closeRef={closeRef} />,
          document.body
        )}
    </>
  );
}

function SideBPanel({ data, open, onClose, closeRef }) {
  const { channel, videos, updatedAt } = data;
  const subscribers = formatSubscribers(channel.subscriberCount);

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-text/20 transition-opacity duration-300 starting:opacity-0 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Side B: my YouTube channel"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-[60] flex flex-col w-full sm:w-[380px] bg-surface border-l border-border shadow-xl transition-transform duration-300 ease-out starting:translate-x-full ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-text-muted mb-3">Side B</p>
            <p className="text-sm text-text-secondary leading-relaxed">
              When I'm not building or defending systems, I make videos on YouTube.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 -mr-1 text-text-muted hover:text-text transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="flex items-center gap-3 p-3 border border-border rounded-lg mb-6">
            {/* yt3.ggpht.com refuses avatar requests that carry a referrer from another site. */}
            <img
              src={channel.avatar}
              alt=""
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover bg-bg shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text truncate">{channel.title}</p>
              {subscribers && <p className="text-xs text-text-muted">{subscribers}</p>}
            </div>
          </div>

          <p className="text-xs font-medium tracking-widest uppercase text-text-muted mb-3">Latest videos</p>
          <ul className="space-y-4">
            {videos.map((v) => (
              <li key={v.id}>
                <a
                  href={`https://www.youtube.com/watch?v=${v.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-3"
                >
                  <img
                    src={v.thumbnail}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-[132px] shrink-0 aspect-video rounded-md object-cover bg-bg border border-border"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                      {v.title}
                    </p>
                    <p className="text-xs text-text-muted mt-1">{formatAge(v.publishedAt)}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-border">
          <a
            href={channel.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-text text-bg text-sm font-medium rounded-lg hover:bg-text/85 transition-colors"
          >
            Visit channel
            <ExternalLink size={14} />
          </a>
          <span className="text-xs text-text-muted">Updated {formatAge(updatedAt)}</span>
        </div>
      </aside>
    </>
  );
}
