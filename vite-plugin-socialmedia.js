import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import * as brands from "@fortawesome/free-brands-svg-icons";
import * as solid from "@fortawesome/free-solid-svg-icons";

const FILE = resolve("content/socialmedia.json");
const ID = "virtual:socialmedia";
const RESOLVED_ID = "\0" + ID;

const STYLES = {
  fab: "brands",
  "fa-brands": "brands",
  fas: "solid",
  "fa-solid": "solid",
};
const iconsByStyle = {
  brands: iconsByName(brands),
  solid: iconsByName(solid),
};

/**
 * Provides content/socialmedia.json as `virtual:socialmedia`, with each icon
 * name replaced by its Font Awesome definition. Any free icon can be used from
 * the CMS, but only the ones in the file end up in the bundle.
 */
export function socialMedia() {
  return {
    name: "socialmedia",
    resolveId(id) {
      if (id === ID) return RESOLVED_ID;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return;
      this.addWatchFile(FILE);
      const sites = JSON.parse(await readFile(FILE, "utf8")).map((site) => {
        let icon = findIcon(site.icon);
        if (!icon) {
          // A typo in the CMS shouldn't stop the site from deploying.
          this.warn(
            `Unknown icon "${site.icon}" for "${site.site}", using "link".`,
          );
          icon = solid.faLink;
        }
        return { ...site, icon };
      });
      return `export default ${JSON.stringify(sites)};`;
    },
  };
}

/**
 * Accepts a name ("github"), CSS classes ("fa-brands fa-github") or the HTML
 * snippet from fontawesome.com. Without a style, brand icons win.
 *
 * @param {string | undefined} value
 */
export function findIcon(value = "") {
  const classes = value.match(/class="([^"]*)"/)?.[1] ?? value;
  const words = classes.toLowerCase().split(/\s+/).filter(Boolean);
  const style = words.map((word) => STYLES[word]).find(Boolean);
  const name = words.find((word) => !STYLES[word])?.replace(/^fa-/, "");
  if (style) return iconsByStyle[style].get(name);
  return iconsByStyle.brands.get(name) ?? iconsByStyle.solid.get(name);
}

function iconsByName(pack) {
  const icons = new Map();
  for (const icon of Object.values(pack)) {
    if (!icon.iconName) continue;
    // icon[2] holds aliases: old names, and unicode values we never look up.
    for (const name of [icon.iconName, ...icon.icon[2]]) icons.set(name, icon);
  }
  return icons;
}
