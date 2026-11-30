
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const fetchTags = async () => {
    try {
      const response = await api.get("/tags");
      setTags(response.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tags.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionStorage.getItem("token")) {
      router.push("/login");
      return;
    }

    fetchTags();
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/tags/${editingId}`, { name, color });
        setMessage("Tag updated successfully.");
      } else {
        await api.post("/tags", { name, color });
        setMessage("Tag created successfully.");
      }

      setName("");
      setColor("");
      setEditingId(null);
      await fetchTags();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save tag.");
    }
  };

  const handleEdit = (tag) => {
    setEditingId(tag.id);
    setName(tag.name || "");
    setColor(tag.color || "");
    setError("");
    setMessage("");
  };

  const handleCancel = () => {
    setEditingId(null);
    setName("");
    setColor("");
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this tag?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.delete(`/tags/${id}`);
      setMessage("Tag deleted successfully.");
      await fetchTags();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete tag.");
    }
  };

  if (loading) {
    return <p className="p-6">Loading tags...</p>;
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-6">Tags</h1>

      <form onSubmit={handleSubmit} className="mb-8 rounded border p-4 space-y-4">
        <h2 className="text-xl font-semibold">
          {editingId ? "Edit Tag" : "Create Tag"}
        </h2>

        <div>
          <label className="block mb-1">Name</label>
          <input
            className="w-full border rounded p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block mb-1">Color</label>
          <input
            className="w-full border rounded p-2"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            required
          />
        </div>

        <div className="flex gap-2">
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
            {editingId ? "Save Changes" : "Create Tag"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="text-red-500 mb-4">{error}</p>}
      {message && <p className="text-green-600 mb-4">{message}</p>}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border p-3">Name</th>
              <th className="border p-3">Color</th>
              <th className="border p-3">ID</th>
              <th className="border p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {tags.map((tag) => (
              <tr key={tag.id}>
                <td className="border p-3">{tag.name}</td>
                <td className="border p-3">{tag.color}</td>
                <td className="border p-3 break-all">{tag.id}</td>
                <td className="border p-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(tag)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(tag.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
