/**
 * Thin, typed wrapper around the browser's localStorage API.
 *
 * Centralising access here means:
 *  - All keys are namespaced (avoids collisions with other apps).
 *  - JSON (de)serialisation and error handling happen in one place.
 *  - It is trivial to swap the storage engine later (e.g. IndexedDB) without
 *    touching every slice/service that reads or writes data.
 *
 * The SCHEMA_VERSION constant controls automatic cache invalidation: when
 * we bump it, all old nmr:* keys are cleared on the next page load and the
 * app re-seeds from scratch. This prevents stale data from a previous build
 * causing crashes or unexpected behaviour during development.
 */

const NAMESPACE = 'nmr';
const SCHEMA_VERSION = '4'; // Bump this whenever the data shape changes breaking-ly.
const VERSION_KEY = `${NAMESPACE}:schemaVersion`;

/** On startup, wipe all stored data if the schema version has changed. */
function checkAndMigrateSchema(): void {
  try {
    const stored = localStorage.getItem(VERSION_KEY);
    if (stored !== SCHEMA_VERSION) {
      // Clear every key that belongs to this app.
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(`${NAMESPACE}:`)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(VERSION_KEY, SCHEMA_VERSION);
    }
  } catch {
    // localStorage may not be available (e.g. private browsing incognito in some browsers).
  }
}

// Run immediately when this module is first imported.
checkAndMigrateSchema();

const buildKey = (key: string): string => `${NAMESPACE}:${key}`;

export const storage = {
  /** Read and parse a value. Returns `fallback` if missing or invalid. */
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(buildKey(key));
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch (error) {
      console.error(`[storage] Failed to read "${key}"`, error);
      return fallback;
    }
  },

  /** Serialise and persist a value. */
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(buildKey(key), JSON.stringify(value));
    } catch (error) {
      console.error(`[storage] Failed to write "${key}"`, error);
    }
  },

  /** Remove a value entirely. */
  remove(key: string): void {
    localStorage.removeItem(buildKey(key));
  },

  /** Check whether a key has ever been initialised. */
  has(key: string): boolean {
    return localStorage.getItem(buildKey(key)) !== null;
  },
};

/** Storage keys used across the application — keep them in one place. */
export const STORAGE_KEYS = {
  DOCTORS: 'doctors',
  AUTH: 'auth',
  THEME: 'theme',
  AUDIT_LOGS: 'auditLogs',
  ACCOUNTS: 'accounts',
  OTP_REQUESTS: 'otpRequests',
} as const;
