"use client";

import { useState } from "react";
import useSWR, { mutate } from "swr";
import { api } from "@/lib/api";
import { Plus, Trash2 } from "lucide-react";

export default function SubscribersPage() {
  const { data: subscribers, error } = useSWR("subscribers", api.getSubscribers);
  const { data: lists } = useSWR("lists", api.getLists);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    list_ids: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.createSubscriber(formData);
      mutate("subscribers");
      mutate("lists");
      setFormData({ email: "", name: "", list_ids: [] });
      setShowForm(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create subscriber");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this subscriber?")) return;

    try {
      await api.deleteSubscriber(id);
      mutate("subscribers");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete subscriber");
    }
  };

  const toggleList = (listId: string) => {
    setFormData((prev) => ({
      ...prev,
      list_ids: prev.list_ids.includes(listId)
        ? prev.list_ids.filter((id) => id !== listId)
        : [...prev.list_ids, listId],
    }));
  };

  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-700",
    unsubscribed: "bg-gray-100 text-gray-700",
    bounced: "bg-red-100 text-red-700",
    complained: "bg-orange-100 text-orange-700",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Subscribers</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Add Subscriber
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold mb-4">Add Subscriber</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            {lists && lists.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Add to Lists
                </label>
                <div className="flex flex-wrap gap-2">
                  {lists.map((list) => (
                    <label
                      key={list.id}
                      className={`flex items-center gap-2 px-3 py-1 rounded-full border cursor-pointer ${
                        formData.list_ids.includes(list.id)
                          ? "bg-blue-50 border-blue-300"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.list_ids.includes(list.id)}
                        onChange={() => toggleList(list.id)}
                        className="hidden"
                      />
                      {list.name}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Adding..." : "Add Subscriber"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {error ? (
          <p className="p-6 text-red-500">Failed to load subscribers</p>
        ) : !subscribers ? (
          <p className="p-6 text-gray-500">Loading...</p>
        ) : subscribers.length === 0 ? (
          <p className="p-6 text-gray-500">
            No subscribers yet. Add one to get started!
          </p>
        ) : (
          <table className="w-full">
            <thead className="border-b">
              <tr className="text-left text-sm text-gray-500">
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Added</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((sub) => (
                <tr key={sub.id} className="border-b last:border-0">
                  <td className="px-6 py-4 font-medium">{sub.email}</td>
                  <td className="px-6 py-4 text-gray-500">{sub.name || "-"}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        statusColors[sub.status]
                      }`}
                    >
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(sub.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDelete(sub.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
