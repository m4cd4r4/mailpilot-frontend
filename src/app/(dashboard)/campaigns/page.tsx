"use client";

import { useState } from "react";
import useSWR, { mutate } from "swr";
import Link from "next/link";
import { api } from "@/lib/api";
import { Plus, Trash2, Send, Eye } from "lucide-react";

export default function CampaignsPage() {
  const { data: campaigns, error } = useSWR("campaigns", api.getCampaigns);
  const { data: lists } = useSWR("lists", api.getLists);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    from_name: "",
    from_email: "",
    html_content: "",
    list_ids: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.createCampaign(formData);
      mutate("campaigns");
      setFormData({
        name: "",
        subject: "",
        from_name: "",
        from_email: "",
        html_content: "",
        list_ids: [],
      });
      setShowForm(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (id: string) => {
    if (!confirm("Send this campaign now?")) return;

    try {
      const result = await api.sendCampaign(id);
      alert(`Campaign queued! Sending to ${result.total_recipients} recipients.`);
      mutate("campaigns");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send campaign");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this campaign?")) return;

    try {
      await api.deleteCampaign(id);
      mutate("campaigns");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete campaign");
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
    draft: "bg-gray-100 text-gray-700",
    scheduled: "bg-yellow-100 text-yellow-700",
    sending: "bg-blue-100 text-blue-700",
    sent: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Campaigns</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold mb-4">Create Campaign</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., January Newsletter"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., Your January Update"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  From Name
                </label>
                <input
                  type="text"
                  value={formData.from_name}
                  onChange={(e) =>
                    setFormData({ ...formData, from_name: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., Your Company"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  From Email
                </label>
                <input
                  type="email"
                  value={formData.from_email}
                  onChange={(e) =>
                    setFormData({ ...formData, from_email: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., hello@yourdomain.com"
                  required
                />
              </div>
            </div>

            {lists && lists.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Send to Lists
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
                      {list.name} ({list.subscriber_count})
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">
                Email Content (HTML)
              </label>
              <textarea
                value={formData.html_content}
                onChange={(e) =>
                  setFormData({ ...formData, html_content: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                rows={10}
                placeholder={`<html>
<body>
  <h1>Hello {{name}}!</h1>
  <p>Your email content here...</p>
  <a href="{{unsubscribe_url}}">Unsubscribe</a>
</body>
</html>`}
              />
              <p className="text-xs text-gray-500 mt-1">
                Use {"{{name}}"}, {"{{email}}"}, {"{{unsubscribe_url}}"} for
                personalization
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Campaign"}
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
          <p className="p-6 text-red-500">Failed to load campaigns</p>
        ) : !campaigns ? (
          <p className="p-6 text-gray-500">Loading...</p>
        ) : campaigns.length === 0 ? (
          <p className="p-6 text-gray-500">
            No campaigns yet. Create one to get started!
          </p>
        ) : (
          <table className="w-full">
            <thead className="border-b">
              <tr className="text-left text-sm text-gray-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Subject</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Created</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b last:border-0">
                  <td className="px-6 py-4 font-medium">{campaign.name}</td>
                  <td className="px-6 py-4 text-gray-500">{campaign.subject}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        statusColors[campaign.status]
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(campaign.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/campaigns/${campaign.id}`}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {campaign.status === "draft" && (
                        <button
                          onClick={() => handleSend(campaign.id)}
                          className="text-green-500 hover:text-green-700"
                          title="Send Now"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      )}
                      {campaign.status !== "sending" && (
                        <button
                          onClick={() => handleDelete(campaign.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
