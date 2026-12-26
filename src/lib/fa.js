import { config, library } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

import { faMagnifyingGlass, faRss } from "@fortawesome/free-solid-svg-icons";

// Ship the icon CSS with the page bundle instead of injecting it at runtime,
// so prerendered icons are sized correctly before JavaScript runs.
config.autoAddCss = false;

// Social media icons come from vite-plugin-socialmedia.js instead.
library.add(faMagnifyingGlass, faRss);

export const FA = FontAwesomeIcon;
