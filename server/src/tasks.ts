import { randomUUID } from "node:crypto";

export interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
}

export interface TaskStore {
  list(): Task[];
  create(title: string): Task;
  update(id: string, patch: { title?: string; done?: boolean }): Task | undefined;
  remove(id: string): boolean;
}

/**
 * Simple in-memory store. Data resets on restart, which keeps the reference
 * app dependency-free while still exercising a full create/read/update/delete
 * flow through the API.
 */
export function createTaskStore(seed: string[] = []): TaskStore {
  const tasks = new Map<string, Task>();

  const store: TaskStore = {
    list() {
      return [...tasks.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    create(title) {
      const task: Task = {
        id: randomUUID(),
        title,
        done: false,
        createdAt: new Date().toISOString(),
      };
      tasks.set(task.id, task);
      return task;
    },
    update(id, patch) {
      const existing = tasks.get(id);
      if (!existing) return undefined;
      const updated: Task = {
        ...existing,
        title: patch.title ?? existing.title,
        done: patch.done ?? existing.done,
      };
      tasks.set(id, updated);
      return updated;
    },
    remove(id) {
      return tasks.delete(id);
    },
  };

  for (const title of seed) store.create(title);
  return store;
}
