import { readdirSync, statSync } from "node:fs";
import { publicDir } from "astro:config/server";

/*
 * The announcement's film strip shows every image in `public/film-strip/`.
 * Drop files in and they appear on the next build (or the next reload under
 * `astro dev`); nothing else needs listing them.
 *
 * - Order is by filename, numbers compared as numbers, so prefix files with
 *   01-, 02-, ... to choose the order. The prefix is not shown.
 * - The rest of the filename is the photo's caption and alt text:
 *   `03-first-dance.webp` becomes "First dance". Camera and date names such
 *   as `PXL_20251227_010505912.jpg` or `20261003-162553.webp` say nothing,
 *   so those get no caption, and "Photo 3" as alt text for screen readers.
 * - Files are served exactly as they are, like `public/keepsakes/`, so export
 *   them web-sized first (a ~1600px webp is plenty). A build warns about any
 *   file over 1.5 MB, and skips formats browsers can't show, such as HEIC.
 */

export interface FilmStripPhoto {
  src: string;
  alt: string;
  /** Shown under the expanded photo; only when the filename says something. */
  caption?: string;
}

const FOLDER = "film-strip";
const SHOWABLE = /\.(avif|gif|jpe?g|png|webp)$/i;
const ORDER_PREFIX = /^\d+[\s._-]+/;
const CAMERA_NAME =
  /^(pxl|img|dsc|dscf|mvimg|vid|screenshot|photo|image)[\s._-]*\d|^[\d\s._-]+$/i;
const HEAVY_BYTES = 1.5 * 1024 * 1024;

// Stand-ins so `astro dev` still has a strip to look at while the folder is
// empty. Never used in a build: an empty folder there means no strip at all.
const SAMPLES: Array<FilmStripPhoto> = [
  "1519741497674-611481863552",
  "1511285560929-80b456fea0bc",
  "1465495976277-4387d4b0b4c6",
  "1522673607200-164d1b6ce486",
  "1469371670807-013ccf25f16a",
  "1537633552985-df8429e8048b",
  "1606800052052-a08af7148866",
  "1583939003579-730e3918a45a",
].map((id, index) => ({
  src: `https://images.unsplash.com/photo-${id}?w=1600&auto=format&q=80`,
  alt: `Sample photo ${index + 1}`,
}));

// `astro dev` reads the folder on every request; say each thing only once.
const warned = new Set<string>();
const warnOnce = (message: string) => {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[film-strip] ${message}`);
};

/** The words in a filename, or nothing if it is a camera or date stamp. */
function describe(name: string) {
  const stem = name.replace(/\.[^.]+$/, "");
  if (CAMERA_NAME.test(stem)) return undefined;
  const words = stem.replace(ORDER_PREFIX, "").replace(/[_-]+/g, " ").trim();
  if (!words || CAMERA_NAME.test(words)) return undefined;
  return words[0].toUpperCase() + words.slice(1);
}

export function loadFilmStrip(): Array<FilmStripPhoto> {
  const folder = new URL(`${FOLDER}/`, publicDir);
  let names: Array<string>;
  try {
    names = readdirSync(folder);
  } catch {
    return [];
  }

  const files = names
    .filter((name) => !name.startsWith("."))
    .filter((name) => {
      if (SHOWABLE.test(name)) return true;
      warnOnce(`skipping ${name}: not a format browsers can show`);
      return false;
    })
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

  if (files.length === 0 && import.meta.env.DEV) return SAMPLES;

  return files.map((name, index) => {
    const { size } = statSync(new URL(name, folder));
    if (size > HEAVY_BYTES) {
      const mb = (size / 1024 / 1024).toFixed(1);
      warnOnce(`${name} is ${mb} MB; guests download it whole, so shrink it`);
    }
    const caption = describe(name);
    return {
      src: `/${FOLDER}/${encodeURIComponent(name)}`,
      alt: caption ?? `Photo ${index + 1}`,
      caption,
    };
  });
}
