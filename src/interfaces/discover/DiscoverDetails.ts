import type { DiscoverShow } from './DiscoverShow';

/** What one fact shows besides its value. */
interface DiscoverFactLabel {
  /** The i18n key of the label above the value, such as "Episodes". */
  labelKey: string;
  /** Whether the fact takes a full row, for long values such as the cast. */
  isWide?: boolean;
}

/** One fact about a title, shown as a label over a value: the source's own text or a translated text. */
export type DiscoverFact = DiscoverFactLabel &
  ({ text: string } | { textKey: string; params?: Record<string, string | number> });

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
  links: DiscoverLink[];
  relatedGroups: DiscoverRelatedGroup[];
}
