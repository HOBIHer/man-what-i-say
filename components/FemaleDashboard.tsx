"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import {
  formatDate,
  friendlyError,
  relationshipCopy,
  relationshipOptions,
  statusCopy,
  type RelationshipType,
  type Wallet,
} from "@/lib/copy";
import type { FemaleRequestRow, ProfileSummary } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

export function FemaleDashboard({
  wallet,
  maleProfiles,
  requests,
  initialError,
}: {
  wallet: Wallet;
  maleProfiles: ProfileSummary[];
  requests: FemaleRequestRow[];
  initialError?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedMaleId, setSelectedMaleId] = useState(
    maleProfiles[0]?.id ?? "",
  );
  const [points, setPoints] = useState(10);
  const [relationshipType, setRelationshipType] =
    useState<RelationshipType>("dating");
  const [message, setMessage] = useState(initialError ?? "");
  const [loading, setLoading] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const filteredMales = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) {
      return maleProfiles;
    }

    return maleProfiles.filter((profile) =>
      profile.display_name.toLowerCase().includes(keyword),
    );
  }, [maleProfiles, query]);

  const selectedMale =
    maleProfiles.find((profile) => profile.id === selectedMaleId) ?? null;

  async function handleCreateRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedMaleId) {
      setMessage("请先选择一个男生。");
      return;
    }

    setLoading(true);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.rpc("create_score_request", {
      p_receiver_id: selectedMaleId,
      p_points: Number(points),
      p_relationship_type: relationshipType,
    });

    setLoading(false);

    if (error) {
      setMessage(friendlyError(error.message));
      return;
    }

    setMessage("请求已发送，等待对方确认。");
    setPoints(10);
    router.refresh();
  }

  async function handleRevoke(requestId: string) {
    setRevokingId(requestId);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.rpc("revoke_score_request", {
      p_request_id: requestId,
    });

    setRevokingId(null);

    if (error) {
      setMessage(friendlyError(error.message));
      return;
    }

    setMessage("背书已撤回；已使用额度不会返还。");
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <WalletCard label="总额度" value={wallet.total_points} />
          <WalletCard label="已使用" value={wallet.used_points} />
          <WalletCard label="可用" value={wallet.available_points} />
        </div>

        <div className="card">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">男生列表</h2>
              <p className="mt-1 text-sm text-stone-500">搜索并选择背书对象。</p>
            </div>
            <span className="pill">{maleProfiles.length} 人</span>
          </div>

          <input
            className="field"
            placeholder="搜索显示名称"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="mt-4 max-h-[390px] space-y-2 overflow-auto pr-1">
            {filteredMales.length === 0 ? (
              <EmptyState text="还没有可选择的男生账号。" />
            ) : (
              filteredMales.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  className={`w-full rounded-md border p-3 text-left transition ${
                    selectedMaleId === profile.id
                      ? "border-black bg-black text-white"
                      : "border-stone-200 bg-white hover:border-black"
                  }`}
                  onClick={() => setSelectedMaleId(profile.id)}
                >
                  <span className="block font-bold">{profile.display_name}</span>
                  <span className="mt-1 block truncate text-xs opacity-70">
                    {profile.id}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="card">
          <h2 className="text-xl font-black">发送背书请求</h2>
          <form className="mt-5 space-y-4" onSubmit={handleCreateRequest}>
            <div>
              <span className="label">当前对象</span>
              <div className="mt-1 rounded-md border border-stone-200 bg-stone-50 p-3 text-sm">
                {selectedMale ? selectedMale.display_name : "暂无可选男生"}
              </div>
            </div>

            <label className="block">
              <span className="label">分数</span>
              <input
                className="field mt-1"
                type="number"
                min={1}
                max={100}
                value={points}
                onChange={(event) => setPoints(Number(event.target.value))}
                required
              />
            </label>

            <label className="block">
              <span className="label">关系类型</span>
              <select
                className="field mt-1"
                value={relationshipType}
                onChange={(event) =>
                  setRelationshipType(event.target.value as RelationshipType)
                }
              >
                {relationshipOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {message ? (
              <p className="rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
                {message}
              </p>
            ) : null}

            <button
              className="button-primary w-full"
              disabled={loading || !selectedMaleId}
            >
              {loading ? "发送中..." : "发送请求"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black">我的发出记录</h2>
            <span className="pill">{requests.length} 条</span>
          </div>

          <div className="space-y-3">
            {requests.length === 0 ? (
              <EmptyState text="还没有发出过背书请求。" />
            ) : (
              requests.map((request) => (
                <article
                  key={request.id}
                  className="rounded-md border border-stone-200 bg-white p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-black">
                          {request.receiver?.display_name ?? "未知男生"}
                        </h3>
                        <span className="pill">{statusCopy[request.status]}</span>
                      </div>
                      <p className="mt-2 text-sm text-stone-600">
                        {request.points} 分 ·{" "}
                        {relationshipCopy[request.relationship_type]} ·{" "}
                        {formatDate(request.created_at)}
                      </p>
                      {request.receiver ? (
                        <Link
                          className="mt-2 inline-block text-sm font-semibold text-teal-700 hover:text-teal-900"
                          href={`/m/${request.receiver.id}`}
                        >
                          查看公开摘要
                        </Link>
                      ) : null}
                    </div>

                    {request.status === "accepted" ? (
                      <button
                        type="button"
                        className="button-danger"
                        disabled={revokingId === request.id}
                        onClick={() => handleRevoke(request.id)}
                      >
                        {revokingId === request.id ? "撤回中..." : "撤回背书"}
                      </button>
                    ) : null}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function WalletCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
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
