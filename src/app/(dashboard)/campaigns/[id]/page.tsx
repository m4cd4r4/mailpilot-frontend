"use client";

import { use } from "react";
import useSWR from "swr";
import Link from "next/link";
import { api } from "@/lib/api";
import { ArrowLeft, Send, Mail, Eye, MousePointer, AlertTriangle } from "lucide-react";

function StatBox({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-lg p-4 border">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: campaign, error } = useSWR(`campaign-${id}`, () =>
    api.getCampaign(id)
  );

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load campaign</p>
        <Link href="/campaigns" className="text-blue-500 hover:underline mt-2">
          Back to campaigns
        </Link>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const openRate =
    campaign.delivered && campaign.opened
      ? ((campaign.opened / campaign.delivered) * 100).toFixed(1)
      : 0;

  const clickRate =
    campaign.opened && campaign.clicked
      ? ((campaign.clicked / campaign.opened) * 100).toFixed(1)
      : 0;

  return (
    <div>
      <Link
        href="/campaigns"
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Campaigns
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">{campaign.name}</h1>
          <p className="text-gray-500 mt-1">{campaign.subject}</p>
        </div>
        <span
          className={`text-sm px-3 py-1 rounded-full ${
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
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatBox
          label="Sent"
          value={campaign.sent || 0}
          icon={Send}
          color="bg-blue-500"
        />
        <StatBox
          label="Delivered"
          value={campaign.delivered || 0}
          icon={Mail}
          color="bg-green-500"
        />
        <StatBox
          label="Opened"
          value={campaign.opened || 0}
          icon={Eye}
          color="bg-purple-500"
        />
        <StatBox
          label="Clicked"
          value={campaign.clicked || 0}
          icon={MousePointer}
          color="bg-orange-500"
        />
      </div>

      {/* Rates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-sm text-gray-500">Open Rate</p>
          <p className="text-3xl font-bold text-purple-600">{openRate}%</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <p className="text-sm text-gray-500">Click Rate</p>
          <p className="text-3xl font-bold text-orange-600">{clickRate}%</p>
        </div>
        <div className="bg-white rounded-lg p-4 border">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <p className="text-sm text-gray-500">Bounced / Unsubscribed</p>
          </div>
          <p className="text-3xl font-bold text-red-600">
            {campaign.bounced || 0} / {campaign.unsubscribed || 0}
          </p>
        </div>
      </div>

      {/* Campaign Details */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <h2 className="text-lg font-semibold mb-4">Campaign Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">From</p>
            <p className="font-medium">
              {campaign.from_name} &lt;{campaign.from_email}&gt;
            </p>
          </div>
          <div>
            <p className="text-gray-500">Reply To</p>
            <p className="font-medium">{campaign.reply_to || "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Created</p>
            <p className="font-medium">
              {new Date(campaign.created_at).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Sent</p>
            <p className="font-medium">
              {campaign.sent_at
                ? new Date(campaign.sent_at).toLocaleString()
                : "-"}
            </p>
          </div>
        </div>

        {campaign.html_content && (
          <div className="mt-6">
            <p className="text-gray-500 text-sm mb-2">Email Preview</p>
            <div className="border rounded-lg p-4 bg-gray-50 max-h-96 overflow-auto">
              <div
                dangerouslySetInnerHTML={{ __html: campaign.html_content }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
