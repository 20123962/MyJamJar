
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    due_date: "",
    completed_at: "",
    project_id: "",
  });

  const fetchData = async () => {
    const [milestonesRes, projectsRes] = await Promise.all([
      api.get("/milestones"),
      api.get("/projects"),
    ]);

    setMilestones(milestonesRes.data.data || milestonesRes.data);
    setProjects(projectsRes.data.data || projectsRes.data);
  };

  useEffect(() => {
    if (!sessionStorage.getItem("token")) {
      window.location.href = "/login";
      return;
    }

    fetchData()
      .catch(() => setError("Failed to load milestones."))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.post("/milestones", {
        title: form.title,
        description: form.description || null,
        due_date: form.due_date || null,
        completed_at: form.completed_at || null,
        project_id: form.project_id,
      });

      setSuccess("Milestone created.");

      setForm({
        title: "",
        description: "",
        due_date: "",
        completed_at: "",
        project_id: "",
      });

      await fetchData();
    } catch {
      setError("Failed to create milestone.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (milestone) => {
    setEditingId(milestone.id);

    setForm({
      title: milestone.title || "",
      description: milestone.description || "",
      due_date: milestone.due_date || "",
      completed_at: milestone.completed_at
        ? milestone.completed_at.substring(0, 10)
        : "",
      project_id:
        milestone.project_id || milestone.project?.id || "",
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
      await api.put(`/milestones/${editingId}`, {
        title: form.title,
        description: form.description || null,
        due_date: form.due_date || null,
        completed_at: form.completed_at || null,
        project_id: form.project_id,
      });

      setSuccess("Milestone update request accepted.");
      setEditingId(null);

      setForm({
        title: "",
        description: "",
        due_date: "",
        completed_at: "",
        project_id: "",
      });

      await fetchData();
    } catch {
      setError("Failed to update milestone.");
    } finally {
      setSaving(false);
    }
  };

const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this milestone?")) {
    return;
  }

  setError("");
  setSuccess("");

  try {
    await api.delete(`/milestones/${id}`);

    setSuccess("Milestone deleted successfully.");

    if (editingId === id) {
      handleCancel();
    }

    await fetchData();
  } catch {
    setError("Failed to delete milestone.");
  }
};

  const handleCancel = () => {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      due_date: "",
      completed_at: "",
      project_id: "",
    });
    setError("");
    setSuccess("");
  };

  if (loading) {
    return <p className="p-6">Loading milestones...</p>;
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Milestones</h1>

      <form
        onSubmit={editingId ? handleUpdate : handleCreate}
        className="mb-8 space-y-4 rounded-lg border p-4"
      >
        <h2 className="text-xl font-semibold">
          {editingId ? "Edit Milestone" : "Create Milestone"}
        </h2>

        <div>
          <label className="mb-1 block font-medium">Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
            className="w-full rounded border p-2"
            placeholder="Enter milestone title"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium">Description</label>
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="w-full rounded border p-2"
            placeholder="Enter description"
            rows="3"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium">Due Date</label>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) =>
              setForm({ ...form, due_date: e.target.value })
            }
            className="w-full rounded border p-2"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium">Completed Date</label>
          <input
            type="date"
            value={form.completed_at}
            onChange={(e) =>
              setForm({ ...form, completed_at: e.target.value })
            }
            className="w-full rounded border p-2"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium">Project</label>
          <select
            value={form.project_id}
            onChange={(e) =>
              setForm({ ...form, project_id: e.target.value })
            }
            required
            className="w-full rounded border p-2"
          >
            <option value="">Select a project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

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
                : "Create Milestone"}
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

      <h2 className="mb-4 text-xl font-semibold">Existing Milestones</h2>

      <div className="space-y-3">
        {milestones.map((milestone) => (
          <div
            key={milestone.id}
            className="rounded-lg border p-4"
          >
            <h2 className="font-semibold">{milestone.title}</h2>

            <p className="mt-1">
              {milestone.description || "No description"}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Due date: {milestone.due_date || "No due date"}
            </p>

            <p className="text-sm text-gray-600">
              Completed: {milestone.completed_at || "Not completed"}
            </p>

            <p className="text-sm text-gray-500">
              Project: {milestone.project?.name || milestone.project_id || "Not assigned"}
            </p>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(milestone)}
                className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(milestone.id)}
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
