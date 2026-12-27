import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { CreateTagRequest } from '@/interfaces/api/requests/CreateTagRequest';
import type { UpdateTagRequest } from '@/interfaces/api/requests/UpdateTagRequest';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';

import { apiClient } from '@/plugins/api/apiClient';

/**
 * Lists the tags of one type. The type is a parameter of its own, so no list mixes website tags and link tags.
 * @param type - The tag type.
 * @param query - The sort, page and other filters.
 * @returns One page of tags.
 */
const list = async (type: TagType, query: ApiQueryParams): Promise<PaginatedResponse<Tag>> => {
  const response = await apiClient.get<PaginatedResponse<Tag>>('tags', {
    params: { ...query, filter: { ...query.filter, type } },
  });

  return response.data;
};

const get = async (tagId: number): Promise<Tag> => {
  const response = await apiClient.get<Tag>(`tags/${tagId}`);

  return response.data;
};

const create = async (request: CreateTagRequest): Promise<Tag> => {
  const response = await apiClient.post<Tag>('tags', request);

  return response.data;
};

const update = async (tagId: number, request: UpdateTagRequest): Promise<Tag> => {
  const response = await apiClient.patch<Tag>(`tags/${tagId}`, request);

  return response.data;
};

const remove = async (tagId: number): Promise<void> => {
  await apiClient.delete<void>(`tags/${tagId}`);
};

/**
 * Gives everything with a tag another tag of the same type, and deletes the tag.
 * @param tagId - The tag that goes away.
 * @param intoTagId - The tag that takes its place.
 * @returns The tag that stays.
 */
const merge = async (tagId: number, intoTagId: number): Promise<Tag> => {
  const response = await apiClient.post<Tag>(`tags/${tagId}/merge`, { into_tag_id: intoTagId });

  return response.data;
};

export const tagService = {
  list,
  get,
  create,
  update,
  merge,
  remove,
};
