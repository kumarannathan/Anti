import { useEffect, useRef, useState, type ReactNode } from 'react';
import { paintGrass, paintRock, palette, rng, type Hill, type Rock } from '../lib/paint';
import { CloudShader } from './ui/cloud-shader';
import { useThemeChange } from '../lib/hooks';

export interface SceneConfig {
  seed: number;
  flowers?: number;
  rock?: Rock;
  /** Grass height from the bottom edge at each x; `el` is the panel, for scenes that track their contents. */
  hill?: (W: number, H: number, el: HTMLElement) => Hill;
}

interface Props {
  as?: 'section' | 'div' | 'footer';
  scene: SceneConfig;
  className?: string;
  id?: string;
  label?: string;
  hidden?: boolean;
  children?: ReactNode;
  /** Rendered above the grass (things the grass must not cover). */
  over?: ReactNode;
  /** Keeps a screen-tall cloud layer pinned behind tall content (the hero's MacBook scroll) instead of stretching one
   *  shader canvas over the whole panel: the same sky the whole way down, at the cost of one screen of pixels. */
  stickyClouds?: boolean;
}

/** The sky colors from the site's tokens (they change with light and dark mode). */
export function useSkyColors() {
  const read = () => {
    const cs = getComputedStyle(document.documentElement), v = (k: string) => cs.getPropertyValue(k).trim();
    return { top: v('--sky-1') || '#77b1da', bottom: v('--sky-2') || '#a8cce3', cloud: v('--sky-cloud') || v('--cloud') || '#ffffff' };
  };
  const [c, set] = useState(read);
  useThemeChange(() => set(read()));
  return c;
}

/** A rounded sky panel: shader clouds behind its children, grass (and a rock) painted in front. */
export function Sky({ as: Tag = 'section', scene, className = '', id, label, children, over, stickyClouds }: Props) {
  const ref = useRef<HTMLElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const size = useRef('');
  const hasFront = !!(scene.hill || scene.rock);
  const sky = useSkyColors();

  const render = (force = false) => {
    const el = ref.current;
    if (!el) return;
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const key = `${W}x${H}`;
    if (!force && key === size.current) return;
    size.current = key;
    const P = palette();
    const cv = front.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (scene.rock) paintRock(ctx, W, H, scene.seed, scene.rock, P);
    if (scene.hill) paintGrass(ctx, W, H, rng(scene.seed * 7 + 1), scene.hill(W, H, el), P, { flowers: scene.flowers ?? 0, blade: Math.max(0.5, Math.min(1, W / 1000)) });
  };
  const renderRef = useRef(render);
  renderRef.current = render;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t = 0;
    renderRef.current();
    const ro = new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(() => renderRef.current(), 120); });
    ro.observe(el);
    // the hero's grass follows the window drawing, which moves once the display font arrives
    document.fonts?.ready.then(() => renderRef.current(true));
    return () => { ro.disconnect(); clearTimeout(t); };
  }, []);
  useThemeChange(() => render(true));

  return (
    <Tag ref={ref as never} className={`sky ${className}`} id={id} aria-label={label}>
      {stickyClouds ? (
        <div className="absolute inset-0 -z-10">
          <CloudShader className="sticky top-0 h-svh w-full" skyTopColor={sky.top} skyBottomColor={sky.bottom} cloudColor={sky.cloud} />
        </div>
      ) : (
        <CloudShader className="absolute inset-0 -z-10" skyTopColor={sky.top} skyBottomColor={sky.bottom} cloudColor={sky.cloud} />
      )}
      {children}
      {hasFront && <canvas ref={front} className="front" aria-hidden="true" />}
      {over}
    </Tag>
  );
}
