import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  LocalStorageStudyStore,
  NODE_STATUSES,
  STUDY_STORAGE_KEY,
  isNodeStatus,
  parseStudySnapshot,
} from '@/lib/study-store';

/** Minimal `Storage` stand-in: enough for the store, no DOM. */
class MemoryStorage {
  readonly map = new Map<string, string>();
  failReads = false;
  failWrites = false;

  getItem(key: string): string | null {
    if (this.failReads) throw new Error('read blocked');
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error('quota exceeded');
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const scope = globalThis as unknown as { window?: unknown };

function useWindow(storage: MemoryStorage): void {
  scope.window = { localStorage: storage, addEventListener: () => {} };
}

beforeEach(() => {
  delete scope.window;
});

afterEach(() => {
  delete scope.window;
});

describe('snapshot parsing', () => {
  it('round-trips a snapshot through serialize and parse', () => {
    const store = new LocalStorageStudyStore();
    store.setStatus('pt/scd-type-2', 'done');
    store.setStatus('pt/etl-vs-elt', 'in_progress');

    const snapshot = parseStudySnapshot(store.exportSnapshot());

    expect(snapshot.version).toBe(1);
    expect(snapshot.statuses).toEqual({
      'pt/scd-type-2': 'done',
      'pt/etl-vs-elt': 'in_progress',
    });
    expect(Number.isNaN(Date.parse(snapshot.updatedAt))).toBe(false);

    const restored = new LocalStorageStudyStore();
    restored.importSnapshot(store.exportSnapshot());
    expect(restored.getAllStatuses()).toEqual(snapshot.statuses);
  });

  it('accepts a payload without a version and normalizes it to 1', () => {
    const snapshot = parseStudySnapshot(JSON.stringify({ statuses: { a: 'done' } }));
    expect(snapshot.version).toBe(1);
    expect(snapshot.statuses).toEqual({ a: 'done' });
  });

  it('rejects malformed payloads instead of silently dropping progress', () => {
    const payloads: Array<[string, RegExp]> = [
      ['not json at all', /not valid JSON/],
      ['[]', /expected an object/],
      ['null', /expected an object/],
      ['{"statuses":{"a":"done"}} extra', /not valid JSON/],
      ['{}', /missing "statuses" object/],
      ['{"statuses":[]}', /missing "statuses" object/],
      ['{"version":2,"statuses":{}}', /unsupported version 2/],
      ['{"statuses":{"a":"finished"}}', /bad status for "a"/],
    ];

    for (const [payload, expected] of payloads) {
      expect(() => parseStudySnapshot(payload)).toThrow(expected);
    }
  });
});

describe('LocalStorageStudyStore without localStorage', () => {
  it('degrades to memory and still cycles statuses', () => {
    const store = new LocalStorageStudyStore();

    expect(store.mode).toBe('local');
    expect(store.getStatus('a')).toBe('todo');
    expect(store.cycleStatus('a')).toBe('in_progress');
    expect(store.cycleStatus('a')).toBe('done');
    expect(store.cycleStatus('a')).toBe('todo');
    expect(store.getAllStatuses()).toEqual({ a: 'todo' });
  });

  it('keeps memory as the truth when the storage write fails', () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    useWindow(storage);
    const store = new LocalStorageStudyStore();

    expect(() => store.setStatus('a', 'done')).not.toThrow();
    expect(store.getStatus('a')).toBe('done');
  });

  it('does not throw when the storage read throws', () => {
    const storage = new MemoryStorage();
    storage.failReads = true;
    useWindow(storage);
    const store = new LocalStorageStudyStore();

    expect(() => store.getStatus('a')).not.toThrow();
    expect(store.getStatus('a')).toBe('todo');
  });
});

describe('LocalStorageStudyStore with localStorage', () => {
  it('persists under the documented key and reloads it in a new instance', () => {
    const storage = new MemoryStorage();
    useWindow(storage);

    new LocalStorageStudyStore().setStatus('pt/scd-type-2', 'done');

    const raw = storage.map.get(STUDY_STORAGE_KEY);
    expect(raw).toBeTypeOf('string');
    expect(parseStudySnapshot(raw ?? '').statuses).toEqual({ 'pt/scd-type-2': 'done' });

    const reloaded = new LocalStorageStudyStore();
    expect(reloaded.getStatus('pt/scd-type-2')).toBe('done');
  });

  it('falls back to an empty state when the stored payload is unknown or invalid', () => {
    for (const payload of [
      'not json',
      '{"version":99,"statuses":{"a":"done"}}',
      '{"statuses":{"a":"nonsense"}}',
      '{"statuses":{}}',
    ]) {
      const storage = new MemoryStorage();
      storage.map.set(STUDY_STORAGE_KEY, payload);
      useWindow(storage);

      const store = new LocalStorageStudyStore();
      expect(store.getAllStatuses()).toEqual({});
      expect(store.getStatus('a')).toBe('todo');

      // The store stays usable after recovering from a foreign payload.
      store.setStatus('a', 'done');
      expect(store.getStatus('a')).toBe('done');
    }
  });

  it('ignores a corrupted snapshot but keeps the rest of the session in memory', () => {
    const storage = new MemoryStorage();
    storage.map.set(STUDY_STORAGE_KEY, '{"statuses":{"a":"done"');
    useWindow(storage);
    const store = new LocalStorageStudyStore();

    store.setStatus('b', 'in_progress');
    expect(store.getAllStatuses()).toEqual({ b: 'in_progress' });
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    useWindow(new MemoryStorage());
    const store = new LocalStorageStudyStore();
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls += 1;
    });

    store.setStatus('a', 'done');
    store.setStatus('a', 'done'); // unchanged status: no notification
    unsubscribe();
    store.setStatus('b', 'done');

    expect(calls).toBe(1);
  });

  it('reset clears stored and in-memory statuses', () => {
    const storage = new MemoryStorage();
    useWindow(storage);
    const store = new LocalStorageStudyStore();
    store.setStatus('a', 'done');

    store.reset();

    expect(store.getAllStatuses()).toEqual({});
    expect(storage.map.has(STUDY_STORAGE_KEY)).toBe(false);
  });

  it('keeps existing progress when an import fails', () => {
    useWindow(new MemoryStorage());
    const store = new LocalStorageStudyStore();
    store.setStatus('a', 'done');

    expect(() => store.importSnapshot('{"statuses":{"a":"bogus"}}')).toThrow(/bad status/);
    expect(store.getStatus('a')).toBe('done');
  });

  it('ignores writes with an invalid status', () => {
    useWindow(new MemoryStorage());
    const store = new LocalStorageStudyStore();

    store.setStatus('a', 'finished' as never);

    expect(store.getAllStatuses()).toEqual({});
  });
});

describe('calculateProgress', () => {
  it('counts only the keys that have a recorded status', () => {
    useWindow(new MemoryStorage());
    const store = new LocalStorageStudyStore();
    store.setStatus('a', 'done');
    store.setStatus('b', 'in_progress');

    expect(store.calculateProgress(['a', 'b', 'c', 'd'])).toEqual({
      done: 1,
      inProgress: 1,
      total: 2,
      percent: 50,
    });
  });

  it('rounds the percentage and handles an empty key list', () => {
    useWindow(new MemoryStorage());
    const store = new LocalStorageStudyStore();
    store.setStatus('a', 'done');
    store.setStatus('b', 'todo');
    store.setStatus('c', 'todo');

    expect(store.calculateProgress(['a', 'b', 'c'])).toMatchObject({ total: 3, percent: 33 });
    expect(store.calculateProgress([])).toEqual({
      done: 0,
      inProgress: 0,
      total: 0,
      percent: 0,
    });
  });
});

describe('status vocabulary', () => {
  it('accepts exactly the exported statuses', () => {
    expect(NODE_STATUSES).toEqual(['todo', 'in_progress', 'done']);
    for (const status of NODE_STATUSES) expect(isNodeStatus(status)).toBe(true);
    for (const value of ['finished', '', null, undefined, 1, {}]) {
      expect(isNodeStatus(value)).toBe(false);
    }
  });
});
