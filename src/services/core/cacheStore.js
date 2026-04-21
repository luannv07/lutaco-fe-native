import AsyncStorage from "@react-native-async-storage/async-storage";

function now() {
  return Date.now();
}

export async function readCache(key, maxAgeMs) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof maxAgeMs === "number" && maxAgeMs > 0) {
      if (!parsed.t || now() - parsed.t > maxAgeMs) return null;
    }
    return parsed.v ?? null;
  } catch {
    return null;
  }
}

export async function writeCache(key, value) {
  try {
    const payload = JSON.stringify({ t: now(), v: value });
    await AsyncStorage.setItem(key, payload);
  } catch {}
}

export async function removeCache(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch {}
}

export async function removeCacheMany(keys = []) {
  try {
    if (!Array.isArray(keys) || keys.length === 0) return;
    await AsyncStorage.multiRemove(keys);
  } catch {}
}
