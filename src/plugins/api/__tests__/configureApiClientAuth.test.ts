import type { InternalAxiosRequestConfig } from 'axios';

import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../apiClient';
import { configureApiClientAuth } from '../configureApiClientAuth';

/** The request hook that `configureApiClientAuth` adds. */
type RequestHook = (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig;

/** The response error hook that `configureApiClientAuth` adds. */
type ErrorHook = (error: unknown) => Promise<never>;

vi.mock('../apiClient', () => ({
  apiClient: { interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
}));

/**
 * Builds an Axios error with a response status.
 * @param status - The response status.
 * @returns The error.
 */
const createAxiosError = (status: number): AxiosError => {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;

  return new AxiosError('failed', 'ERR', config, undefined, {
    status,
    statusText: '',
    headers: {},
    config,
    data: null,
  });
};

/**
 * Configures the client and returns the hooks it added.
 * @param token - The token `getToken` returns.
 * @returns The request hook, the response error hook and the `onUnauthorized` mock.
 */
const configure = (
  token: string | null,
): { onRequest: RequestHook; onError: ErrorHook; onUnauthorized: () => void } => {
  const onUnauthorized = vi.fn();

  configureApiClientAuth({ getToken: () => token, onUnauthorized });

  const onRequest = vi.mocked(apiClient.interceptors.request.use).mock.calls[0]?.[0] as RequestHook;
  const onError = vi.mocked(apiClient.interceptors.response.use).mock.calls[0]?.[1] as ErrorHook;

  return { onRequest, onError, onUnauthorized };
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('configureApiClientAuth', () => {
  it('adds the bearer token to every request', () => {
    const { onRequest } = configure('secret');

    const config = onRequest({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig);

    expect(config.headers.Authorization).toBe('Bearer secret');
  });

  it('sends a request without a token as it is', () => {
    const { onRequest } = configure(null);

    const config = onRequest({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig);

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('reports an expired session when a logged-in request gets a 401', async () => {
    const { onError, onUnauthorized } = configure('secret');
    const error = createAxiosError(401);

    await expect(onError(error)).rejects.toBe(error);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('leaves a failed login and other errors alone', async () => {
    const loggedOut = configure(null);
    await expect(loggedOut.onError(createAxiosError(401))).rejects.toBeInstanceOf(AxiosError);
    expect(loggedOut.onUnauthorized).not.toHaveBeenCalled();

    vi.clearAllMocks();
    const loggedIn = configure('secret');
    await expect(loggedIn.onError(createAxiosError(500))).rejects.toBeInstanceOf(AxiosError);
    expect(loggedIn.onUnauthorized).not.toHaveBeenCalled();
  });
});
