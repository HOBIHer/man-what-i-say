"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { friendlyError, type Gender } from "@/lib/copy";
import { createClient } from "@/lib/supabase/client";

export function OnboardingForm({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [gender, setGender] = useState<Gender>("female");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.from("profiles").insert({
      id: userId,
      display_name: displayName.trim(),
      gender,
    });

    setLoading(false);

    if (error) {
      setMessage(friendlyError(error.message));
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <section className="card">
      <p className="text-sm font-bold tracking-[0.25em] text-rose-700">
        ONBOARDING
      </p>
      <h1 className="mt-3 text-3xl font-black">完善资料</h1>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        {email ? `${email} · ` : null}每个账号只能设置一次角色资料。
      </p>

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <label className="block">
          <span className="label">显示名称</span>
          <input
            className="field mt-1"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={40}
            required
          />
        </label>

        <div>
          <span className="label">性别</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              ["female", "女生"],
              ["male", "男生"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`rounded-md border px-4 py-3 text-sm font-semibold transition ${
                  gender === value
                    ? "border-black bg-black text-white"
                    : "border-stone-300 bg-white text-stone-700"
                }`}
                onClick={() => setGender(value as Gender)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {message ? (
          <p className="rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
            {message}
          </p>
        ) : null}

        <button className="button-primary w-full" disabled={loading}>
          {loading ? "保存中..." : "保存并进入"}
        </button>
      </form>
    </section>
  );
}
