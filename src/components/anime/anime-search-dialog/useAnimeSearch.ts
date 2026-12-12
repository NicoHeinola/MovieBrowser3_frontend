import type { AnimeSearchResult } from '@/interfaces/anime/AnimeSearchResult';

import { useI18n } from 'vue-i18n';
import { AnimeSearchSource } from '@/enums/anime/AnimeSearchSource';
import { ANILIST_ANIME_REQUEST_LIMITS } from '@/interfaces/api/requests/aniListAnimeRequestLimits';
import { aniListAnimeService } from '@/services/discover/aniListAnimeService';
import { malAnimeService } from '@/services/mal/malAnimeService';

/** Translates a text of the app, as vue-i18n's `t` does. */
type Translate = (key: string, named: Record<string, unknown>) => string;

/**
 * Joins an anime's details, leaving out what the site doesn't know.
 * @param details - The details, null or empty when unknown.
 * @returns The details, comma-separated.
 */
const joinDetails = (details: (string | number | null)[]): string =>
  details.filter((detail) => detail !== null && detail !== '').join(', ');

/** How each site is searched, and its answer put in the dialog's shape. */
const SEARCHES: Record<AnimeSearchSource, (term: string, t: Translate) => Promise<AnimeSearchResult[]>> = {
  [AnimeSearchSource.AniList]: async (term, t) => {
    // A show's title can be longer than the backend takes
    const search = term.slice(0, ANILIST_ANIME_REQUEST_LIMITS.search);
    const response = await aniListAnimeService.list({ sort: 'relevance', filter: { search }, page: { number: 1 } });

    return response.data.map((anime) => ({
      id: anime.id,
      title: anime.title,
      url: anime.template_url,
      imageUrl: anime.cover_url,
      details: joinDetails([
        anime.season_year,
        anime.episodes === null ? null : t('anilist.episodes', { count: anime.episodes }),
        anime.average_score === null ? null : t('anilist.score', { score: anime.average_score }),
      ]),
    }));
  },
  [AnimeSearchSource.Mal]: async (term, t) => {
    const response = await malAnimeService.list(term);

    return response.data.map((anime) => ({
      id: anime.id,
      title: anime.title,
      url: anime.url,
      imageUrl: anime.image_url,
      details: joinDetails([
        anime.media_type,
        anime.start_year,
        anime.status,
        anime.score ? t('mal.score', { score: anime.score }) : null,
      ]),
    }));
  },
};

/**
 * Searches a site for anime by name.
 * @param source - The site.
 * @returns `searchAnime`, which gives the anime of a name, the best match first.
 */
export const useAnimeSearch = (source: AnimeSearchSource) => {
  const { t } = useI18n();

  const searchAnime = async (term: string): Promise<AnimeSearchResult[]> => await SEARCHES[source](term, t);

  return { searchAnime };
};
