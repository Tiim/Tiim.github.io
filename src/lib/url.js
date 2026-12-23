const SITE_URL = "https://tiim.ch";

/**
 * Link previews need absolute URLs, but the CMS stores local images as paths
 * like `/assets/image.png`.
 *
 * @param {string | null | undefined} url
 * @returns {string | null} null if there is no valid url
 */
export function absoluteUrl(url) {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed, SITE_URL).href;
  } catch {
    return null;
  }
}
