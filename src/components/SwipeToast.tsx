import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';

export type CloseReason = 'timeout' | 'swipe' | 'close' | 'action';

export interface SwipeToastProps {
  /** Controlled visibility. Ignored with `inline`, where the toast shows while it's mounted. */
  open?: boolean;
  onClose?: (reason: CloseReason) => void;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  background?: string;
  color?: string;
  /** Color of the countdown line. */
  fuseColor?: string;
  width?: number;
  radius?: number;
  /** Enter slide length in ms. */
  slideMs?: number;
  /** Spring bounce at the end of the slide, 0 to 1. */
  settleBounce?: number;
  /** How far (px) a horizontal swipe must travel to dismiss. */
  swipeDistance?: number;
  /** ms before it closes by itself; 0 keeps it open. */
  duration?: number;
  fuse?: 'bottom' | 'top' | 'none';
  pauseOnHover?: boolean;
  closeButton?: boolean;
  /** Render in place (for a stack you lay out yourself) instead of fixed in the bottom-right corner. */
  inline?: boolean;
}

/** A toast that slides in, burns a fuse while it waits, and leaves when swiped sideways. */
export default function SwipeToast({
  open = true, onClose, title, description, actionLabel, onAction,
  background = '#27272a', color = '#f5f5f5', fuseColor = '#f5a524', width = 356, radius = 12,
  slideMs = 400, settleBounce = 0.2, swipeDistance = 40, duration = 4000, fuse = 'bottom',
  pauseOnHover = true, closeButton = true, inline = false,
}: SwipeToastProps) {
  const shown = inline || open;
  const reduce = useReducedMotion();
  const [leaving, setLeaving] = useState<{ x: number } | null>(null);
  const fuseRef = useRef<HTMLSpanElement>(null);
  const hover = useRef(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const close = (reason: CloseReason, x = 0) => { setLeaving({ x }); closeRef.current?.(reason); };

  useEffect(() => { if (shown) setLeaving(null); }, [shown]);

  // the fuse: time only runs while the pointer is off the toast (with pauseOnHover)
  useEffect(() => {
    if (!shown || !duration) return;
    let left = duration, last = performance.now(), raf = 0;
    const tick = (now: number) => {
      if (!(pauseOnHover && hover.current)) left -= now - last;
      last = now;
      if (fuseRef.current) fuseRef.current.style.transform = `scaleX(${Math.max(0, left / duration)})`;
      if (left <= 0) { closeRef.current?.('timeout'); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, duration, pauseOnHover]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > swipeDistance || Math.abs(info.velocity.x) > 500) close('swipe', Math.sign(info.offset.x || 1) * (width + 60));
  };

  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, duration: slideMs / 1000, bounce: settleBounce };
  const toast = (
    <AnimatePresence>
      {shown && (
        <motion.div
          role="status" aria-live="polite"
          className="swipe-toast"
          style={{ background, color, width, maxWidth: 'calc(100vw - 32px)', borderRadius: radius, position: inline ? 'relative' : undefined }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, x: 0, scale: 1, transition: spring }}
          exit={leaving?.x ? { x: leaving.x, opacity: 0, transition: { duration: 0.2 } } : { opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.97, transition: { duration: 0.18 } }}
          drag="x" dragSnapToOrigin dragElastic={0.6} onDragEnd={onDragEnd}
          onPointerEnter={() => { hover.current = true; }} onPointerLeave={() => { hover.current = false; }}
        >
          <div className="st-body">
            <b>{title}</b>
            {description && <p>{description}</p>}
          </div>
          {actionLabel && <button type="button" className="st-action" onClick={() => { onAction?.(); close('action'); }}>{actionLabel}</button>}
          {closeButton && (
            <button type="button" className="st-close" aria-label="Dismiss" onClick={() => close('close')}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            </button>
          )}
          {fuse !== 'none' && duration > 0 && <span ref={fuseRef} className={`st-fuse ${fuse}`} style={{ background: fuseColor }} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
  if (inline) return toast;
  return createPortal(<div className="st-region">{toast}</div>, document.body);
}
