// How sharply to draw, and from how far back, on screens of different sizes.

/** More than this and a desktop with a 4K screen and no graphics card can't keep up. */
const MOST_PIXELS = 3_300_000;
const SHARPEST = 2;
/** As tall as a laptop's window. On anything taller the camera goes further back, to show more street and not just a bigger him. */
const NORMAL_HEIGHT = 850;
/** How quickly it goes back as the window gets taller. */
const EXTRA = 1.4;
const FURTHEST_BACK = 1.75;
/** However far he zooms out, or he'd see buildings that haven't been built yet. */
const LIMIT = 2.2;

type Size = { width: number; height: number };

/** How many pixels to draw for each one that the page is laid out in. */
export const sharpness = ({ width, height }: Size, devicePixelRatio: number) =>
  Math.min(devicePixelRatio, SHARPEST, Math.sqrt(MOST_PIXELS / Math.max(1, width * height)));

/** The camera's distance, given the zoom he has picked. Tall phones are already shown more of the street. */
export const distanceFor = ({ width, height }: Size, zoom: number) =>
  Math.min(LIMIT, zoom * (width < height ? 1 : Math.min(FURTHEST_BACK, 1 + EXTRA * Math.max(0, height / NORMAL_HEIGHT - 1))));
