
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loggedIn, setLoggedIn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  const emptyForm = {
    name: "",
    description: "",
    status: "in_progress",
    due_date: "",
    project_id: "",
    assigned_to: "",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchTasks = () => {
    return api.get("/tasks").then((res) => {
      setTasks(res.data.data || res.data);
      return res;
    });
  };

  useEffect(() => {
    const isLoggedIn = sessionStorage.getItem("loggedIn") === "true";

    setLoggedIn(isLoggedIn);

    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetchTasks(),
      api.get("/projects"),
      api.get("/users"),
    ])
      .then(([taskRes, projectRes, userRes]) => {
        setTasks(taskRes.data.data || taskRes.data);
        setProjects(projectRes.data.data || projectRes.data);
        setUsers(userRes.data.data || userRes.data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (task) => {
    setEditingId(task.id);

    setForm({
      name: task.name || "",
      description: task.description || "",
      status: task.status || "in_progress",
      due_date: task.due_date ? task.due_date.slice(0, 10) : "",
      project_id: task.project?.id || task.project_id || "",
      assigned_to: task.assigned_to?.id || task.assigned_to || "",
    });

    setError(null);
    setSuccess("");
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setSuccess("");
  };

  const handleDelete = (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setError(null);
    setSuccess("");

    api
      .delete(`/tasks/${taskId}`)
      .then(() => {
        setSuccess("Task deletion request accepted.");

        if (editingId === taskId) {
          setEditingId(null);
          setForm(emptyForm);
        }

        return fetchTasks();
      })
      .catch((err) => {
        setError(err.message);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess("");

    const taskData = {
      ...form,
      due_date: form.due_date || null,
      assigned_to: form.assigned_to || null,
    };

    const request = editingId
      ? api.put(`/tasks/${editingId}`, taskData)
      : api.post("/tasks", taskData);

    request
      .then(() => {
        setSuccess(
          editingId
            ? "Task update request accepted."
            : "Task creation request accepted."
        );
        setEditingId(null);
        setForm(emptyForm);
        return fetchTasks();
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setSaving(false));
  };

  if (loggedIn === null || loading) {
    return <p>Loading tasks...</p>;
  }

  if (!loggedIn) {
    return (
      <section className="section-stack py-6">
        <h1 className="text-2xl font-semibold">Login required</h1>
        <p>Please log in to view your tasks.</p>
      </section>
    );
  }

  return (
    <section className="section-stack py-6">
      <div className="space-y-3">
        <p className="eyebrow">Tasks</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
          Task workspace
        </h1>
        <p className="text-sm leading-7 text-slate-600">
          View and manage tasks from your projects.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      <div className="surface-card rounded-[1rem] p-5">
        <h2 className="mb-4 text-xl font-semibold">
          {editingId ? "Edit task" : "Create a task"}
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Task name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Due date</label>
            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Project</label>
            <select
              name="project_id"
              value={form.project_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Assigned user
            </label>
            <select
              name="assigned_to"
              value={form.assigned_to}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="button-primary"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update task"
                  : "Create task"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 px-4 py-2"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {tasks.map((task) => (
          <div key={task.id} className="surface-card rounded-[1rem] p-5">
            <h2 className="text-lg font-semibold text-slate-950">
              {task.name}
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              {task.description || "No description"}
            </p>

            <p className="mt-3 text-sm text-slate-700">
              Status: {task.status}
            </p>

            <p className="mt-1 text-sm text-slate-700">
              Project: {task.project?.name || "N/A"}
            </p>

            <p className="mt-1 text-sm text-slate-700">
              Assigned to: {task.assigned_to?.name || "Unassigned"}
            </p>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(task)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(task.id)}
                className="rounded-lg border border-rose-300 px-4 py-2 text-sm text-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <p className="text-sm text-slate-600">No tasks found.</p>
      )}
    </section>
  );
}
