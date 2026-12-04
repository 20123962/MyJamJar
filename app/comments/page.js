
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function CommentsPage() {
  const [comments, setComments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    content: "",
    commentable_type: "Task",
    commentable_id: "",
  });

  const fetchData = async () => {
    const [commentsRes, tasksRes, projectsRes] = await Promise.all([
      api.get("/comments"),
      api.get("/tasks"),
      api.get("/projects"),
    ]);

    setComments(commentsRes.data.data || commentsRes.data);
    setTasks(tasksRes.data.data || tasksRes.data);
    setProjects(projectsRes.data.data || projectsRes.data);
  };

  useEffect(() => {
    if (!sessionStorage.getItem("token")) {
      window.location.href = "/login";
      return;
    }

    fetchData()
      .catch(() => setError("Failed to load comments."))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.post("/comments", {
        content: form.content,
        commentable_type: form.commentable_type,
        commentable_id: form.commentable_id,
      });

      setSuccess("Comment creation request accepted.");
      setForm({
        content: "",
        commentable_type: "Task",
        commentable_id: "",
      });

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create comment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (comment) => {
    setEditingId(comment.id);
    setForm({
      content: comment.content || "",
      commentable_type: comment.commentable?.type || "Task",
      commentable_id: comment.commentable?.id || "",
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
        await api.put(`/comments/${editingId}`, {
        content: form.content,
        commentable_type: form.commentable_type,
        commentable_id: form.commentable_id,
        });

        setSuccess("Comment updated.");
        setEditingId(null);
        setForm({
        content: "",
        commentable_type: "Task",
        commentable_id: "",
        });

        await fetchData();
    } catch (err) {
        setError(
        err.response?.data?.message || "Failed to update comment."
        );
    } finally {
        setSaving(false);
    }
    };

    const handleDelete = async (id) => {
      if (!window.confirm("Are you sure you want to delete this comment?")) {
        return;
      }

      setError("");
      setSuccess("");

      try {
        await api.delete(`/comments/${id}`);

        setSuccess("Comment deleted successfully.");

        if (editingId === id) {
          handleCancel();
        }

        await fetchData();
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to delete comment."
        );
      }
    };

  const handleCancel = () => {
    setEditingId(null);
    setForm({
      content: "",
      commentable_type: "Task",
      commentable_id: "",
    });
    setError("");
    setSuccess("");
  };

  const relatedItems =
    form.commentable_type === "Task" ? tasks : projects;

  if (loading) {
    return <p className="p-6">Loading comments...</p>;
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Comments</h1>

      <form
        onSubmit={editingId ? handleUpdate : handleCreate}
        className="mb-8 space-y-4 rounded-lg border p-4"
      >
        <h2 className="text-xl font-semibold">
          {editingId ? "Edit Comment" : "Create Comment"}
        </h2>

        <div>
          <label className="mb-1 block font-medium">Comment</label>
          <textarea
            value={form.content}
            onChange={(e) =>
              setForm({ ...form, content: e.target.value })
            }
            required
            rows="3"
            className="w-full rounded border p-2"
            placeholder="Enter your comment"
          />
        </div>

        {(
          <>
            <div>
              <label className="mb-1 block font-medium">
                Related To
              </label>
              <select
                value={form.commentable_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    commentable_type: e.target.value,
                    commentable_id: "",
                  })
                }
                className="w-full rounded border p-2"
              >
                <option value="Task">Task</option>
                <option value="Project">Project</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Select {form.commentable_type}
              </label>
              <select
                value={form.commentable_id}
                onChange={(e) =>
                  setForm({ ...form, commentable_id: e.target.value })
                }
                required
                className="w-full rounded border p-2"
              >
                <option value="">Select an item</option>
                {relatedItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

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
                : "Create Comment"}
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

      <h2 className="mb-4 text-xl font-semibold">Existing Comments</h2>

      <div className="space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="rounded-lg border p-4">
            <p>{comment.content}</p>

            <p className="mt-2 text-sm text-gray-600">
              Related to: {comment.commentable?.type || "Unknown"}
            </p>

            <p className="text-sm text-gray-600">
              Related ID: {comment.commentable?.id || "Unknown"}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Created: {comment.created?.human || "Unknown"}
            </p>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(comment)}
                  className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(comment.id)}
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
