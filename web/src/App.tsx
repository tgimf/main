import { useEffect, useState, type FormEvent } from "react";
import { api, type Task } from "./api.js";

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listTasks()
      .then(setTasks)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(event: FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    try {
      const created = await api.createTask(value);
      setTasks((prev) => [...prev, created]);
      setTitle("");
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggle(task: Task) {
    try {
      const updated = await api.toggleTask(task.id, !task.done);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(task: Task) {
    try {
      await api.removeTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <header className="app__header">
        <h1>Task Manager</h1>
        <p className="app__subtitle">
          {loading ? "Loading…" : `${remaining} of ${tasks.length} remaining`}
        </p>
      </header>

      <form className="composer" onSubmit={addTask}>
        <input
          className="composer__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          aria-label="Task title"
        />
        <button className="composer__button" type="submit">
          Add
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      <ul className="tasks">
        {tasks.map((task) => (
          <li key={task.id} className={`task ${task.done ? "task--done" : ""}`}>
            <label className="task__label">
              <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
              <span>{task.title}</span>
            </label>
            <button className="task__delete" onClick={() => remove(task)} aria-label={`Delete ${task.title}`}>
              ×
            </button>
          </li>
        ))}
        {!loading && tasks.length === 0 && <li className="tasks__empty">No tasks yet — add one above.</li>}
      </ul>
    </main>
  );
}
