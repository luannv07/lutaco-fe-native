import AsyncStorage from "@react-native-async-storage/async-storage";
import { TOKEN_KEY, REFRESH_KEY } from "./config";

let accessToken = null;
let refreshToken = null;

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return refreshToken;
}

export async function loadTokensFromStorage() {
  try {
    const [at, rt] = await Promise.all([
      AsyncStorage.getItem(TOKEN_KEY),
      AsyncStorage.getItem(REFRESH_KEY),
    ]);
    accessToken = at || null;
    refreshToken = rt || null;
  } catch {}
}

export async function saveTokens(at, rt) {
  accessToken = at;
  refreshToken = rt || null;
  try {
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, at),
      AsyncStorage.setItem(REFRESH_KEY, rt || ""),
    ]);
  } catch {}
}

export async function clearTokens() {
  accessToken = null;
  refreshToken = null;
  try {
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(REFRESH_KEY),
    ]);
  } catch {}
}
