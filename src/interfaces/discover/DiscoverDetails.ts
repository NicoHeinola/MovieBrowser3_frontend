import type { DiscoverShow } from './DiscoverShow';

/** One fact about a title, shown as a chip: either the source's own text or a translated text. */
export type DiscoverFact =
  { icon: string; text: string } | { icon: string; textKey: string; params?: Record<string, string | number> };

/** A line of names, such as the cast. */
export interface DiscoverCredit {
  /** The i18n key of the line's label. */
  labelKey: string;
  names: string[];
}

/** A link to the title's page on another site. */
export interface DiscoverLink {
  /** The site's name, as the site writes it. */
  siteName: string;
  url: string;
}

/** A title related to the one in the drawer. */
export interface DiscoverRelatedShow {
  show: DiscoverShow;
  /** The i18n key of how it relates, such as "Sequel"; none when the group's title says it. */
  relationKey?: string;
}

/** A list of related titles under one heading, such as the recommendations. */
export interface DiscoverRelatedGroup {
  /** The i18n key of the heading. */
  titleKey: string;
  shows: DiscoverRelatedShow[];
}

/** A title of an outside catalog with its details, in the one shape the discover drawer shows. */
export interface DiscoverDetails {
  show: DiscoverShow;
  description: string | null;
  /** A wide picture for the drawer's top. */
  bannerUrl: string | null;
  genres: string[];
  facts: DiscoverFact[];
  credits: DiscoverCredit[];
  links: DiscoverLink[];
  relatedGroups: DiscoverRelatedGroup[];
}
