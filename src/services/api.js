// src/services/api.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL    = 'https://lutaco-api.onrender.com';
const TOKEN_KEY   = '@tlmoney_access_token';
const REFRESH_KEY = '@tlmoney_refresh_token';

let _accessToken  = null;
let _refreshToken = null;
let _isRefreshing = false;
let _queue        = [];

export async function loadTokensFromStorage() {
  try {
    const [at, rt] = await Promise.all([
      AsyncStorage.getItem(TOKEN_KEY),
      AsyncStorage.getItem(REFRESH_KEY),
    ]);
    _accessToken  = at || null;
    _refreshToken = rt || null;
  } catch {}
}

export async function saveTokens(at, rt) {
  _accessToken  = at;
  _refreshToken = rt;
  try {
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY,   at),
      AsyncStorage.setItem(REFRESH_KEY, rt),
    ]);
  } catch {}
}

export async function clearTokens() {
  _accessToken = _refreshToken = null;
  try {
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(REFRESH_KEY),
    ]);
  } catch {}
}

async function request(method, path, body, retry = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (_accessToken) headers['Authorization'] = `Bearer ${_accessToken}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retry && _refreshToken) {
    if (_isRefreshing) {
      return new Promise((resolve, reject) =>
        _queue.push({ resolve, reject, method, path, body })
      );
    }
    _isRefreshing = true;
    try {
      const r    = await fetch(`${BASE_URL}/api/v1/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: _refreshToken }),
      });
      const d = await r.json();
      if (r.ok && d?.data?.accessToken) {
        await saveTokens(d.data.accessToken, d.data.refreshToken);
        _queue.forEach(({ resolve, reject, method: m, path: p, body: b }) =>
          request(m, p, b, false).then(resolve).catch(reject)
        );
        _queue = [];
        _isRefreshing = false;
        return request(method, path, body, false);
      }
      throw new Error('Phiên đăng nhập hết hạn');
    } catch (e) {
      _isRefreshing = false;
      _queue.forEach(({ reject }) => reject(e));
      _queue = [];
      await clearTokens();
      throw e;
    }
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `Lỗi ${res.status}`);
  return data;
}

export const api = {
  get:    (path)       => request('GET',    path),
  post:   (path, body) => request('POST',   path, body),
  put:    (path, body) => request('PUT',    path, body),
  patch:  (path, body) => request('PATCH',  path, body),
  delete: (path)       => request('DELETE', path),
};
