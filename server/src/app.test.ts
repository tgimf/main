import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { createTaskStore } from "./tasks.js";

function freshApp() {
  return createApp(createTaskStore());
}

describe("tasks API", () => {
  it("reports health", async () => {
    const res = await request(freshApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("creates, lists, updates and deletes a task end to end", async () => {
    const app = freshApp();

    const created = await request(app).post("/api/tasks").send({ title: "Write tests" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ title: "Write tests", done: false });
    const id = created.body.id;

    const listed = await request(app).get("/api/tasks");
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);

    const toggled = await request(app).patch(`/api/tasks/${id}`).send({ done: true });
    expect(toggled.status).toBe(200);
    expect(toggled.body.done).toBe(true);

    const removed = await request(app).delete(`/api/tasks/${id}`);
    expect(removed.status).toBe(204);

    const empty = await request(app).get("/api/tasks");
    expect(empty.body).toHaveLength(0);
  });

  it("rejects tasks without a title", async () => {
    const res = await request(freshApp()).post("/api/tasks").send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("returns 404 for unknown tasks", async () => {
    const res = await request(freshApp()).patch("/api/tasks/does-not-exist").send({ done: true });
    expect(res.status).toBe(404);
  });
});
