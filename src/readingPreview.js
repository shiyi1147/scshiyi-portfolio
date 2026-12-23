import previews from './readingPreviews.json';

export function readingPreview(src) {
  const base = import.meta.env.BASE_URL;
  const path = src.startsWith(base) && previews[src.slice(base.length)];
  return path ? base + path : src;
}
