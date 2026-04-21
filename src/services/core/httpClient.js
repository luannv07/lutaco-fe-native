import axios from "axios";
import { BASE_URL, PUBLIC_AUTH_PATHS, REQUEST_TIMEOUT_MS } from "./config";
import { normalizeError, unwrap } from "./errors";
import {
  getAccessToken,
  getRefreshToken,
  saveTokens,
  clearTokens,
} from "./tokenStore";

export const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Accept-Language": "vi",
  },
  timeout: REQUEST_TIMEOUT_MS,
});

let isRefreshing = false;
let queue = [];
let pendingRequests = 0;
const loadingListeners = new Set();

function emitLoading() {
  const isLoading = pendingRequests > 0;
  loadingListeners.forEach((listener) => listener(isLoading));
}

function beginRequest() {
  pendingRequests += 1;
  emitLoading();
}

function endRequest() {
  pendingRequests = Math.max(0, pendingRequests - 1);
  emitLoading();
}

export function isNetworkLoading() {
  return pendingRequests > 0;
}

export function subscribeNetworkLoading(listener) {
  loadingListeners.add(listener);
  listener(isNetworkLoading());
  return () => loadingListeners.delete(listener);
}

function pushQueue(resolve, reject) {
  queue.push({ resolve, reject });
}

function flushQueue(error, token = null) {
  queue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  queue = [];
}

async function doRefreshToken() {
  const rt = getRefreshToken();
  const resp = await client.post(
    "/api/v1/auth/refresh-token",
    { refreshToken: rt },
    {
      headers: { Authorization: undefined },
      skipAuth: true,
    },
  );
  const data = unwrap(resp);
  if (!data?.accessToken) throw new Error("Phiên đăng nhập hết hạn");
  await saveTokens(data.accessToken, data.refreshToken || rt);
  return data.accessToken;
}

client.interceptors.request.use(
  (config) => {
    beginRequest();
    const url = config.url || "";
    const isPublicPath = PUBLIC_AUTH_PATHS.has(url);
    const at = getAccessToken();
    if (!config.skipAuth && !isPublicPath && at) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${at}`;
    }
    return config;
  },
  (error) => {
    endRequest();
    return Promise.reject(normalizeError(error));
  },
);

client.interceptors.response.use(
  (response) => {
    endRequest();
    return response;
  },
  async (error) => {
    endRequest();
    const original = error?.config || {};
    const status = error?.response?.status;
    const isRefreshCall = (original.url || "") === "/api/v1/auth/refresh-token";
    const rt = getRefreshToken();

    if (status !== 401 || original._retry || isRefreshCall || !rt) {
      return Promise.reject(normalizeError(error));
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pushQueue(
          (token) => {
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${token}`;
            resolve(client(original));
          },
          (err) => reject(err),
        );
      });
    }

    original._retry = true;
    isRefreshing = true;
    try {
      const nextToken = await doRefreshToken();
      flushQueue(null, nextToken);
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${nextToken}`;
      return client(original);
    } catch (e) {
      await clearTokens();
      flushQueue(normalizeError(e), null);
      return Promise.reject(normalizeError(e));
    } finally {
      isRefreshing = false;
    }
  },
);
