import { Game, Player } from '../types';

export interface StoredHockeyData {
  players: Player[];
  gamesByPlayerId: Record<string, Game[]>;
  currentPlayerId: string | null;
  updatedAt?: number;
}

const LOCAL_DATA_KEY = 'hockeyStatsData';
const LOCAL_PLAYER_KEY = 'hockeyStatsCurrentPlayerId';
const IDB_NAME = 'MyHockeyStatsDB';
const IDB_VERSION = 1;
const IDB_STORE = 'appData';
const IDB_RECORD_KEY = 'hockeyStatsState';
const OPFS_FILE_NAME = 'hockey-stats-data.json';

function parseStoredJson(raw: string | null): Partial<StoredHockeyData> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      players: Array.isArray(parsed.players) ? parsed.players : [],
      gamesByPlayerId:
        parsed.gamesByPlayerId && typeof parsed.gamesByPlayerId === 'object'
          ? parsed.gamesByPlayerId
          : {},
      currentPlayerId:
        typeof parsed.currentPlayerId === 'string' ? parsed.currentPlayerId : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
    };
  } catch {
    return null;
  }
}

export function hasAnyData(data: Partial<StoredHockeyData> | null): boolean {
  if (!data) return false;
  const hasPlayers = Array.isArray(data.players) && data.players.length > 0;
  const hasGames =
    data.gamesByPlayerId &&
    Object.values(data.gamesByPlayerId).some((list) => Array.isArray(list) && list.length > 0);
  return Boolean(hasPlayers || hasGames);
}

export function loadFromLocalStorageSync(): StoredHockeyData {
  try {
    const rawData = localStorage.getItem(LOCAL_DATA_KEY);
    const savedPlayerId = localStorage.getItem(LOCAL_PLAYER_KEY);
    const parsed = parseStoredJson(rawData);
    const players = parsed?.players || [];
    const gamesByPlayerId = parsed?.gamesByPlayerId || {};
    const candidateId = parsed?.currentPlayerId ?? savedPlayerId ?? null;
    const currentPlayerId =
      candidateId && players.some((p) => p.id === candidateId) ? candidateId : null;

    return {
      players,
      gamesByPlayerId,
      currentPlayerId,
      updatedAt: parsed?.updatedAt,
    };
  } catch {
    return { players: [], gamesByPlayerId: {}, currentPlayerId: null };
  }
}

function saveToLocalStorageSync(data: StoredHockeyData): void {
  try {
    localStorage.setItem(
      LOCAL_DATA_KEY,
      JSON.stringify({
        players: data.players,
        gamesByPlayerId: data.gamesByPlayerId,
        currentPlayerId: data.currentPlayerId,
        updatedAt: data.updatedAt ?? Date.now(),
      })
    );
    if (data.currentPlayerId) {
      localStorage.setItem(LOCAL_PLAYER_KEY, data.currentPlayerId);
    } else {
      localStorage.removeItem(LOCAL_PLAYER_KEY);
    }
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

async function loadFromIndexedDB(): Promise<StoredHockeyData | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        const val = req.result;
        if (val && typeof val === 'object') {
          const players = Array.isArray(val.players) ? val.players : [];
          const gamesByPlayerId =
            val.gamesByPlayerId && typeof val.gamesByPlayerId === 'object'
              ? val.gamesByPlayerId
              : {};
          const currentPlayerId =
            typeof val.currentPlayerId === 'string' &&
            players.some((p: Player) => p.id === val.currentPlayerId)
              ? val.currentPlayerId
              : null;
          resolve({
            players,
            gamesByPlayerId,
            currentPlayerId,
            updatedAt: typeof val.updatedAt === 'number' ? val.updatedAt : undefined,
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

async function saveToIndexedDB(data: StoredHockeyData): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(data, IDB_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch (e) {
    console.error('Failed to save to IndexedDB:', e);
  }
}

async function loadFromOPFS(): Promise<StoredHockeyData | null> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) {
      return null;
    }
    const root = await navigator.storage.getDirectory();
    const fileHandle = await root.getFileHandle(OPFS_FILE_NAME);
    const file = await fileHandle.getFile();
    const text = await file.text();
    const parsed = parseStoredJson(text);
    if (!parsed) return null;
    const players = parsed.players || [];
    const gamesByPlayerId = parsed.gamesByPlayerId || {};
    const currentPlayerId =
      parsed.currentPlayerId && players.some((p) => p.id === parsed.currentPlayerId)
        ? parsed.currentPlayerId
        : null;
    return {
      players,
      gamesByPlayerId,
      currentPlayerId,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

async function saveToOPFS(data: StoredHockeyData): Promise<void> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) {
      return;
    }
    const root = await navigator.storage.getDirectory();
    const fileHandle = await root.getFileHandle(OPFS_FILE_NAME, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(data));
    await writable.close();
  } catch {
    // OPFS may not be supported in all contexts; IndexedDB & localStorage handle persistence.
  }
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore if unsupported
  }
}

export async function loadAppData(): Promise<StoredHockeyData> {
  const local = loadFromLocalStorageSync();
  const [idb, opfs] = await Promise.all([loadFromIndexedDB(), loadFromOPFS()]);

  const candidates = [local, idb, opfs].filter(
    (c): c is StoredHockeyData => c !== null && hasAnyData(c)
  );

  if (candidates.length === 0) {
    return local;
  }

  candidates.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const best = candidates[0];

  // Ensure all storage layers stay synchronized with the recovered data
  await saveAppData(best);
  return best;
}

export async function saveAppData(data: StoredHockeyData): Promise<void> {
  const payload: StoredHockeyData = {
    players: data.players,
    gamesByPlayerId: data.gamesByPlayerId,
    currentPlayerId: data.currentPlayerId,
    updatedAt: data.updatedAt ?? Date.now(),
  };

  saveToLocalStorageSync(payload);
  await Promise.all([saveToIndexedDB(payload), saveToOPFS(payload)]);
}

export function validateImportedData(rawText: string): StoredHockeyData | null {
  const parsed = parseStoredJson(rawText);
  if (!parsed || !Array.isArray(parsed.players)) return null;

  const validPlayers: Player[] = parsed.players.filter(
    (p): p is Player =>
      Boolean(p) && typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim() !== ''
  );

  const validGamesByPlayerId: Record<string, Game[]> = {};
  for (const player of validPlayers) {
    const rawGames = parsed.gamesByPlayerId?.[player.id];
    validGamesByPlayerId[player.id] = Array.isArray(rawGames) ? rawGames : [];
  }

  const currentPlayerId =
    parsed.currentPlayerId && validPlayers.some((p) => p.id === parsed.currentPlayerId)
      ? parsed.currentPlayerId
      : validPlayers[0]?.id ?? null;

  return {
    players: validPlayers,
    gamesByPlayerId: validGamesByPlayerId,
    currentPlayerId,
    updatedAt: Date.now(),
  };
}
