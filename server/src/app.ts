import cors from "cors";
import express, { type Express } from "express";
import { createTaskStore, type TaskStore } from "./tasks.js";

export function createApp(store: TaskStore = createTaskStore(["Try the task manager"])): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/api/tasks", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/tasks", (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (!title) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    res.status(201).json(store.create(title));
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const patch: { title?: string; done?: boolean } = {};
    if (typeof req.body?.title === "string") patch.title = req.body.title.trim();
    if (typeof req.body?.done === "boolean") patch.done = req.body.done;

    const updated = store.update(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: "task not found" });
      return;
    }
    res.json(updated);
  });

  app.delete("/api/tasks/:id", (req, res) => {
    if (!store.remove(req.params.id)) {
      res.status(404).json({ error: "task not found" });
      return;
    }
    res.status(204).end();
  });

  return app;
}
