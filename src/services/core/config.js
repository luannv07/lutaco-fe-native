export const BASE_URL = "https://lutaco-api.onrender.com";
export const TOKEN_KEY = "@tlmoney_access_token";
export const REFRESH_KEY = "@tlmoney_refresh_token";
export const REQUEST_TIMEOUT_MS = 15000;

export const PUBLIC_AUTH_PATHS = new Set([
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/refresh-token",
]);
