
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function ChecklistItemsPage() {
  const [items, setItems] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    label: "",
    task_id: "",
    completed: false,
  });

  const fetchData = async () => {
    const [itemsRes, tasksRes] = await Promise.all([
      api.get("/checklist-items"),
      api.get("/tasks"),
    ]);

    setItems(itemsRes.data.data || itemsRes.data);
    setTasks(tasksRes.data.data || tasksRes.data);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!sessionStorage.getItem("token")) {
      window.location.href = "/login";
      return;
    }

    fetchData()
      .catch(() => setError("Failed to load checklist items."))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.post("/checklist-items", form);

      setSuccess("Checklist item created.");
      setForm({
        label: "",
        task_id: "",
        completed: false,
      });

      await fetchData();
    } catch {
      setError("Failed to create checklist item.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      label: item.label || "",
      task_id: item.task_id || "",
      completed: Boolean(item.completed),
    });
    setError("");
    setSuccess("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.put(`/checklist-items/${editingId}`, form);

      setSuccess("Checklist item updated.");
      setEditingId(null);
      setForm({
        label: "",
        task_id: "",
        completed: false,
      });

      await fetchData();
    } catch {
      setError("Failed to update checklist item.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this checklist item?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/checklist-items/${id}`);

      setSuccess("Checklist item deleted successfully.");

      if (editingId === id) {
        handleCancel();
      }

      await fetchData();
    } catch {
      setError("Failed to delete checklist item.");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({
      label: "",
      task_id: "",
      completed: false,
    });
    setError("");
    setSuccess("");
  };

  if (loading) {
    return <p className="p-6">Loading checklist items...</p>;
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Checklist Items</h1>

      <form
        onSubmit={editingId ? handleUpdate : handleCreate}
        className="mb-8 space-y-4 rounded-lg border p-4"
      >
        <h2 className="text-xl font-semibold">
          {editingId ? "Edit Checklist Item" : "Create Checklist Item"}
        </h2>

        <div>
          <label className="mb-1 block font-medium">Label</label>
          <input
            type="text"
            value={form.label}
            onChange={(e) =>
              setForm({ ...form, label: e.target.value })
            }
            required
            className="w-full rounded border p-2"
            placeholder="Enter checklist item"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium">Task</label>
          <select
            value={form.task_id}
            onChange={(e) =>
              setForm({ ...form, task_id: e.target.value })
            }
            required
            className="w-full rounded border p-2"
          >
            <option value="">Select a task</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.name}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.completed}
            onChange={(e) =>
              setForm({ ...form, completed: e.target.checked })
            }
          />
          Completed
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : "Create Checklist Item"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="rounded border px-4 py-2"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="mb-4 text-red-600">{error}</p>}
      {success && <p className="mb-4 text-green-600">{success}</p>}

      <h2 className="mb-4 text-xl font-semibold">
        Existing Checklist Items
      </h2>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-lg border p-4">
            <h3 className="font-semibold">{item.label}</h3>
            <p>
              Status: {item.completed ? "Completed" : "Not completed"}
            </p>
            <p className="text-sm text-gray-500">
              Task ID: {item.task_id}
            </p>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
