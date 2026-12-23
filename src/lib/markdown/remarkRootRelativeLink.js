import { visit } from "unist-util-visit";

/**
 * Resolves relative links and images against the root of the site, so
 * `foo/bar` becomes `/foo/bar` no matter which page it is on.
 */
export function remarkRootRelativeLink() {
  return (tree) => {
    visit(tree, ["link", "image", "definition"], (node) => {
      // Skip empty urls, urls with a protocol (https:, mailto:, etc.), paths
      // that start with / (including //host) and anchors.
      if (!node.url || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(node.url)) {
        return;
      }
      node.url = `/${node.url}`;
    });
  };
}
