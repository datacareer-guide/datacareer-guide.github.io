/// <reference types="svelte" />
/**
 * Svelte 5 rune bridge over the framework-free `StudyStore`.
 *
 * Islands import `studyState` instead of reading `studyStore` directly so
 * progress changes made in one island re-render every other island: the
 * module-level `$state` object is shared, and the single store subscription
 * keeps it in sync (including cross-tab `storage` events).
 */

import { studyStore, type NodeStatus, type StudyProgress } from './study-store';

interface StudyStateShape {
  statuses: Record<string, NodeStatus>;
}

const state = $state<StudyStateShape>({ statuses: {} });

function sync(): void {
  state.statuses = studyStore.getAllStatuses();
}

if (typeof window !== 'undefined') {
  sync();
  studyStore.subscribe(sync);
}

export const studyState = {
  get mode(): 'local' | 'remote' {
    return studyStore.mode;
  },

  get statuses(): Record<string, NodeStatus> {
    return state.statuses;
  },

  getStatus(key: string): NodeStatus {
    return state.statuses[key] ?? studyStore.getStatus(key);
  },

  setStatus(key: string, status: NodeStatus): void {
    studyStore.setStatus(key, status);
  },

  cycleStatus(key: string): NodeStatus {
    return studyStore.cycleStatus(key);
  },

  calculateProgress(keys: string[]): StudyProgress {
    const statuses = state.statuses;
    let done = 0;
    let inProgress = 0;
    let total = 0;

    for (const key of keys) {
      const status = statuses[key];
      if (status === undefined) continue;
      total += 1;
      if (status === 'done') done += 1;
      else if (status === 'in_progress') inProgress += 1;
    }

    return {
      done,
      inProgress,
      total,
      percent: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  },

  exportSnapshot(): string {
    return studyStore.exportSnapshot();
  },

  importSnapshot(json: string): void {
    studyStore.importSnapshot(json);
  },

  reset(): void {
    studyStore.reset();
  },

  subscribe(fn: () => void): () => void {
    return studyStore.subscribe(fn);
  },
} as const;
