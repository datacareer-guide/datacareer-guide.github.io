/**
 * Study progress store.
 *
 * M1 ships a localStorage-backed store behind the `StudyStore` interface so
 * the M3 GitHub-synced store can be dropped in without touching components.
 * Every storage access is guarded: in SSR, private-mode browsers and quota
 * failures the store degrades to memory and never throws at the UI.
 */

export type NodeStatus = 'todo' | 'in_progress' | 'done';

export const STUDY_STORAGE_KEY = 'dcg:study:v1';

export const NODE_STATUSES = ['todo', 'in_progress', 'done'] as const;

const NEXT_STATUS: Record<NodeStatus, NodeStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
};

export interface StudySnapshot {
  version: 1;
  updatedAt: string;
  statuses: Record<string, NodeStatus>;
}

export interface StudyProgress {
  done: number;
  inProgress: number;
  total: number;
  percent: number;
}

export interface StudyStore {
  readonly mode: 'local' | 'remote';
  getStatus(key: string): NodeStatus;
  setStatus(key: string, status: NodeStatus): void;
  /** `todo -> in_progress -> done -> todo`; returns the new status. */
  cycleStatus(key: string): NodeStatus;
  getAllStatuses(): Record<string, NodeStatus>;
  calculateProgress(keys: string[]): StudyProgress;
  exportSnapshot(): string;
  importSnapshot(json: string): void;
  reset(): void;
  subscribe(fn: () => void): () => void;
}

export function isNodeStatus(value: unknown): value is NodeStatus {
  return typeof value === 'string' && (NODE_STATUSES as readonly string[]).includes(value);
}

/**
 * Parses and validates a snapshot. Throws a readable error on malformed input;
 * unknown status values are rejected rather than silently dropped so a broken
 * import cannot quietly erase progress.
 */
export function parseStudySnapshot(json: string): StudySnapshot {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Invalid study snapshot: not valid JSON.');
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Invalid study snapshot: expected an object.');
  }

  const record = parsed as Record<string, unknown>;

  if (record.version !== undefined && record.version !== 1) {
    throw new Error(`Invalid study snapshot: unsupported version ${String(record.version)}.`);
  }

  const rawStatuses = record.statuses;
  if (typeof rawStatuses !== 'object' || rawStatuses === null || Array.isArray(rawStatuses)) {
    throw new Error('Invalid study snapshot: missing "statuses" object.');
  }

  const statuses: Record<string, NodeStatus> = {};
  for (const [key, value] of Object.entries(rawStatuses as Record<string, unknown>)) {
    if (!isNodeStatus(value)) {
      throw new Error(`Invalid study snapshot: bad status for "${key}".`);
    }
    statuses[key] = value;
  }

  const updatedAt =
    typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString();

  return { version: 1, updatedAt, statuses };
}

export class LocalStorageStudyStore implements StudyStore {
  readonly mode = 'local' as const;

  private readonly key: string;
  private statuses: Record<string, NodeStatus> = {};
  private readonly listeners = new Set<() => void>();
  private loaded = false;
  private storageBlocked = false;
  private storageListenerAttached = false;

  constructor(storageKey: string = STUDY_STORAGE_KEY) {
    this.key = storageKey;
  }

  private get storage(): Storage | null {
    if (this.storageBlocked) return null;
    try {
      if (typeof window === 'undefined' || window.localStorage === undefined) return null;
      return window.localStorage;
    } catch {
      this.storageBlocked = true;
      return null;
    }
  }

  private ensureLoaded(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.readFromStorage();
  }

  private readFromStorage(): void {
    const storage = this.storage;
    if (storage === null) return;
    let raw: string | null = null;
    try {
      raw = storage.getItem(this.key);
    } catch {
      return;
    }
    if (raw === null || raw === '') {
      this.statuses = {};
      return;
    }
    try {
      this.statuses = parseStudySnapshot(raw).statuses;
    } catch {
      // Corrupted or foreign payload: start clean rather than crash the page.
      this.statuses = {};
    }
  }

  private persist(): void {
    const storage = this.storage;
    if (storage === null) return;
    const snapshot: StudySnapshot = {
      version: 1,
      updatedAt: new Date().toISOString(),
      statuses: this.statuses,
    };
    try {
      storage.setItem(this.key, JSON.stringify(snapshot));
    } catch {
      // Quota exceeded or storage disabled mid-session: memory stays the truth.
      this.storageBlocked = true;
    }
  }

  private notify(): void {
    for (const listener of [...this.listeners]) {
      try {
        listener();
      } catch {
        // A failing subscriber must not stop the others.
      }
    }
  }

  getStatus(key: string): NodeStatus {
    this.ensureLoaded();
    return this.statuses[key] ?? 'todo';
  }

  setStatus(key: string, status: NodeStatus): void {
    if (!isNodeStatus(status)) return;
    this.ensureLoaded();
    if (this.statuses[key] === status) return;
    this.statuses = { ...this.statuses, [key]: status };
    this.persist();
    this.notify();
  }

  cycleStatus(key: string): NodeStatus {
    const next = NEXT_STATUS[this.getStatus(key)];
    this.setStatus(key, next);
    return next;
  }

  getAllStatuses(): Record<string, NodeStatus> {
    this.ensureLoaded();
    return { ...this.statuses };
  }

  calculateProgress(keys: string[]): StudyProgress {
    this.ensureLoaded();
    let done = 0;
    let inProgress = 0;
    let total = 0;

    for (const key of keys) {
      const status = this.statuses[key];
      if (status === undefined) continue;
      total += 1;
      if (status === 'done') done += 1;
      else if (status === 'in_progress') inProgress += 1;
    }

    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    return { done, inProgress, total, percent };
  }

  exportSnapshot(): string {
    this.ensureLoaded();
    const snapshot: StudySnapshot = {
      version: 1,
      updatedAt: new Date().toISOString(),
      statuses: { ...this.statuses },
    };
    return JSON.stringify(snapshot, null, 2);
  }

  importSnapshot(json: string): void {
    const snapshot = parseStudySnapshot(json);
    this.statuses = snapshot.statuses;
    this.loaded = true;
    this.persist();
    this.notify();
  }

  reset(): void {
    this.statuses = {};
    this.loaded = true;
    const storage = this.storage;
    if (storage !== null) {
      try {
        storage.removeItem(this.key);
      } catch {
        this.storageBlocked = true;
      }
    }
    this.notify();
  }

  /** Cross-tab sync: another tab writing the same key updates this store. */
  subscribe(fn: () => void): () => void {
    this.ensureLoaded();
    this.listeners.add(fn);
    this.attachStorageListener();
    return () => {
      this.listeners.delete(fn);
    };
  }

  private attachStorageListener(): void {
    if (this.storageListenerAttached) return;
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    this.storageListenerAttached = true;
    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key !== null && event.key !== this.key) return;
      this.readFromStorage();
      this.notify();
    });
  }
}

/** App-wide singleton. Swapping to the GitHub store is a one-line change here. */
export const studyStore: StudyStore = new LocalStorageStudyStore();
