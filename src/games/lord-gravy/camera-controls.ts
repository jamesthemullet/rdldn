const NEAREST = 0.6;
export const FURTHEST = 1.8;
const BUTTON_STEP = 1.2;

/** 1 is the normal view. Smaller is closer in. */
export const clampZoom = (zoom: number) =>
  Number.isFinite(zoom) ? Math.min(FURTHEST, Math.max(NEAREST, zoom)) : 1;

type Elements = { view: HTMLElement; zoomIn: HTMLElement; zoomOut: HTMLElement };

type Handlers = {
  onZoom: (zoom: number) => void;
  /** How far the view was dragged, in screen pixels. */
  onPan: (dx: number, dy: number) => void;
};

/**
 * Drag to look around. Pinch, scroll wheel, plus and minus keys or the on-screen buttons to zoom.
 */
export const createCameraControls = (
  { view, zoomIn, zoomOut }: Elements,
  startZoom: number,
  { onZoom, onPan }: Handlers
) => {
  let zoom = clampZoom(startZoom);
  const fingers = new Map<number, { x: number; y: number }>();

  const zoomBy = (factor: number) => {
    zoom = clampZoom(zoom * factor);
    onZoom(zoom);
  };
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const lift = (event: PointerEvent) => fingers.delete(event.pointerId);

  view.addEventListener("pointerdown", (event) => {
    if (fingers.size < 2) fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // Keeps a drag going when it slides over a button or off the edge.
    if (event.isTrusted) view.setPointerCapture(event.pointerId);
  });
  view.addEventListener("pointermove", (event) => {
    const from = fingers.get(event.pointerId);
    if (!from) return;
    if (fingers.size === 1) onPan(event.clientX - from.x, event.clientY - from.y);
    const before = fingers.size === 2 ? spread() : 0;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (before > 0) zoomBy(before / Math.max(1, spread()));
  });
  // Listening on the window means a finger lifted off a button or the edge still counts as lifted.
  window.addEventListener("pointerup", lift);
  window.addEventListener("pointercancel", lift);
  view.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      zoomBy(Math.exp(Math.sign(event.deltaY) * Math.min(Math.abs(event.deltaY), 100) * 0.0015));
    },
    { passive: false }
  );
  zoomIn.addEventListener("click", () => zoomBy(1 / BUTTON_STEP));
  zoomOut.addEventListener("click", () => zoomBy(BUTTON_STEP));
  window.addEventListener("keydown", (event) => {
    // Leave Ctrl and + alone: that is the browser's own zoom.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") zoomBy(1 / BUTTON_STEP);
    if (event.key === "-") zoomBy(BUTTON_STEP);
  });
  onZoom(zoom);
};
