import { config, library } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { FontAwesomeIcon } from "fontawesome-svelte";

import {
  faAt,
  faBorderAll,
  faExternalLinkAlt,
  faRss,
  faHashtag,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import {
  faDev,
  faFlickr,
  faGithub,
  faInstagram,
  faMastodon,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";

// Ship the icon CSS with the page bundle instead of injecting it at runtime,
// so prerendered icons are sized correctly before JavaScript runs.
config.autoAddCss = false;

library.add(
  faAt,
  faBorderAll,
  faDev,
  faExternalLinkAlt,
  faFlickr,
  faGithub,
  faHashtag,
  faInstagram,
  faMastodon,
  faRss,
  faTwitter,
  faUser,
);

export const FA = FontAwesomeIcon;
