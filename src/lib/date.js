/**
 * Date as shown on cards, e.g. "Dec 24, 2026".
 *
 * @param {string | Date} date
 */
export function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
