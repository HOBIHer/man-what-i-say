"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  formatDate,
  friendlyError,
  relationshipCopy,
  statusCopy,
  type MaleSummary,
} from "@/lib/copy";
import type { MaleRequestRow } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

export function MaleDashboard({
  profileId,
  summary,
  pendingRequests,
  history,
  initialError,
}: {
  profileId: string;
  summary: MaleSummary;
  pendingRequests: MaleRequestRow[];
  history: MaleRequestRow[];
  initialError?: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState(initialError ?? "");
  const [shareUrl, setShareUrl] = useState(`/m/${profileId}`);
  const [workingId, setWorkingId] = useState<string | null>(null);

  useEffect(() => {
    setShareUrl(`${window.location.origin}/m/${profileId}`);
  }, [profileId]);

  async function handleRespond(requestId: string, accept: boolean) {
    setWorkingId(`${requestId}:${accept ? "accept" : "decline"}`);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.rpc("respond_score_request", {
      p_request_id: requestId,
      p_accept: accept,
    });

    setWorkingId(null);

    if (error) {
      setMessage(friendlyError(error.message));
      return;
    }

    setMessage(accept ? "已接受背书请求。" : "已拒绝背书请求。");
    router.refresh();
  }

  async function copyShareUrl() {
    await navigator.clipboard.writeText(shareUrl);
    setMessage("公开摘要链接已复制。");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="space-y-5">
        <div className="card">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-black">我的分数摘要</h2>
              <p className="mt-1 text-sm text-stone-500">
                只统计已接受的背书请求。
              </p>
            </div>
            <Link href={`/m/${profileId}`} className="button-secondary">
              打开公开页
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SummaryCard label="总分" value={summary.total_score} />
            <SummaryCard label="支持人数" value={summary.supporter_count} />
            <SummaryCard label="平均分" value={summary.average_points} />
            <SummaryCard label="撤回次数" value={summary.revoked_count} />
          </div>

          <div className="mt-5 rounded-md border border-stone-200 bg-stone-50 p-3">
            <p className="text-sm font-semibold">分享链接</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input className="field" readOnly value={shareUrl} />
              <button
                type="button"
                className="button-primary sm:w-24"
                onClick={copyShareUrl}
              >
                复制
              </button>
            </div>
          </div>

          {message ? (
            <p className="mt-4 rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
              {message}
            </p>
          ) : null}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black">待确认请求</h2>
            <span className="pill">{pendingRequests.length} 条</span>
          </div>

          <div className="space-y-3">
            {pendingRequests.length === 0 ? (
              <EmptyState text="现在没有待确认的背书请求。" />
            ) : (
              pendingRequests.map((request) => (
                <article
                  key={request.id}
                  className="rounded-md border border-stone-200 bg-white p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-black">
                        {request.giver?.display_name ?? "未知女生"}
                      </h3>
                      <p className="mt-2 text-sm text-stone-600">
                        {request.points} 分 ·{" "}
                        {relationshipCopy[request.relationship_type]} ·{" "}
                        {formatDate(request.created_at)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="button-primary"
                        disabled={workingId === `${request.id}:accept`}
                        onClick={() => handleRespond(request.id, true)}
                      >
                        {workingId === `${request.id}:accept`
                          ? "接受中..."
                          : "接受"}
                      </button>
                      <button
                        type="button"
                        className="button-secondary"
                        disabled={workingId === `${request.id}:decline`}
                        onClick={() => handleRespond(request.id, false)}
                      >
                        {workingId === `${request.id}:decline`
                          ? "拒绝中..."
                          : "拒绝"}
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-black">已接受 / 已撤回记录</h2>
          <span className="pill">{history.length} 条</span>
        </div>

        <div className="space-y-3">
          {history.length === 0 ? (
            <EmptyState text="还没有已接受或已撤回的背书记录。" />
          ) : (
            history.map((request) => (
              <article
                key={request.id}
                className="rounded-md border border-stone-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-black">
                    {request.giver?.display_name ?? "未知女生"}
                  </h3>
                  <span className="pill">{statusCopy[request.status]}</span>
                </div>
                <p className="mt-2 text-sm text-stone-600">
                  {request.points} 分 ·{" "}
                  {relationshipCopy[request.relationship_type]} ·{" "}
                  {formatDate(request.responded_at ?? request.created_at)}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed border-stone-300 bg-stone-50 p-5 text-sm text-stone-500">
      {text}
    </div>
  );
}
