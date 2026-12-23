import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { visit } from "unist-util-visit";
import { absoluteUrl } from "../url.js";

const urlAttributes = { a: "href", img: "src" };

/**
 * Makes the internal links and images in the HTML of a post absolute, for use
 * outside of the site. Links to an anchor on the same page are not changed.
 *
 * @param {string} html
 * @param {{ linkRel?: string[] }} [options] `linkRel` is the rel attribute to
 *   set on the changed links
 * @returns {string} the same string if there is nothing to change
 */
export function absoluteHtml(html, { linkRel } = {}) {
  const tree = fromHtml(html, { fragment: true });
  let changed = false;

  visit(tree, "element", (node) => {
    const attribute = urlAttributes[node.tagName];
    const url = attribute && node.properties[attribute];
    if (!url || url.startsWith("#") || URL.canParse(url)) return;

    const absolute = absoluteUrl(url);
    if (!absolute) return;
    node.properties[attribute] = absolute;
    if (linkRel && node.tagName === "a") node.properties.rel = linkRel;
    changed = true;
  });

  return changed ? toHtml(tree) : html;
}
