"use client";

import useSWR from "swr";
import { api } from "@/lib/api";
import { Mail, Users, List, Send } from "lucide-react";

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: lists } = useSWR("lists", api.getLists);
  const { data: subscribers } = useSWR("subscribers", api.getSubscribers);
  const { data: campaigns } = useSWR("campaigns", api.getCampaigns);

  const totalSubscribers = subscribers?.length || 0;
  const totalLists = lists?.length || 0;
  const totalCampaigns = campaigns?.length || 0;
  const sentCampaigns = campaigns?.filter((c) => c.status === "sent").length || 0;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Subscribers"
          value={totalSubscribers}
          icon={Users}
          color="bg-blue-500"
        />
        <StatCard
          title="Mailing Lists"
          value={totalLists}
          icon={List}
          color="bg-green-500"
        />
        <StatCard
          title="Total Campaigns"
          value={totalCampaigns}
          icon={Mail}
          color="bg-purple-500"
        />
        <StatCard
          title="Campaigns Sent"
          value={sentCampaigns}
          icon={Send}
          color="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Campaigns */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Recent Campaigns</h2>
          {campaigns && campaigns.length > 0 ? (
            <ul className="space-y-3">
              {campaigns.slice(0, 5).map((campaign) => (
                <li
                  key={campaign.id}
                  className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                >
                  <div>
                    <p className="font-medium">{campaign.name}</p>
                    <p className="text-sm text-gray-500">{campaign.subject}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      campaign.status === "sent"
                        ? "bg-green-100 text-green-700"
                        : campaign.status === "draft"
                        ? "bg-gray-100 text-gray-700"
                        : campaign.status === "sending"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {campaign.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No campaigns yet</p>
          )}
        </div>

        {/* Recent Lists */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4">Mailing Lists</h2>
          {lists && lists.length > 0 ? (
            <ul className="space-y-3">
              {lists.slice(0, 5).map((list) => (
                <li
                  key={list.id}
                  className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                >
                  <div>
                    <p className="font-medium">{list.name}</p>
                    <p className="text-sm text-gray-500">{list.description}</p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {list.subscriber_count} subscribers
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No lists yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
