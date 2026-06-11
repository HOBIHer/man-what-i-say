"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { friendlyError } from "@/lib/copy";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient();
    const authAction =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
          });

    const { data, error } = await authAction;
    setLoading(false);

    if (error) {
      setMessage(friendlyError(error.message));
      return;
    }

    if (data.session) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    setMessage("注册成功，请打开邮箱完成验证后再登录。");
  }

  return (
    <section className="card">
      <div className="mb-7">
        <p className="text-sm font-bold tracking-[0.25em] text-rose-700">
          MAN WHAT I SAY
        </p>
        <h1 className="mt-3 text-3xl font-black">登录到关系信誉 demo</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          用邮箱和密码创建两个测试账号：一个女生，一个男生。
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-md bg-stone-100 p-1">
        <button
          type="button"
          className={`rounded-md px-3 py-2 text-sm font-semibold ${
            mode === "signin" ? "bg-white shadow-sm" : "text-stone-600"
          }`}
          onClick={() => setMode("signin")}
        >
          登录
        </button>
        <button
          type="button"
          className={`rounded-md px-3 py-2 text-sm font-semibold ${
            mode === "signup" ? "bg-white shadow-sm" : "text-stone-600"
          }`}
          onClick={() => setMode("signup")}
        >
          注册
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="label">邮箱</span>
          <input
            className="field mt-1"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="label">密码</span>
          <input
            className="field mt-1"
            type="password"
            autoComplete={
              mode === "signin" ? "current-password" : "new-password"
            }
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {message ? (
          <p className="rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
            {message}
          </p>
        ) : null}

        <button className="button-primary w-full" disabled={loading}>
          {loading ? "处理中..." : mode === "signin" ? "登录" : "创建账号"}
        </button>
      </form>
    </section>
  );
}
