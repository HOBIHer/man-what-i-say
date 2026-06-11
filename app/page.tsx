import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen overflow-hidden">
      <section className="mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 gap-10 px-5 py-8 md:grid-cols-[1fr_0.85fr] md:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-12">
          <nav className="flex items-center justify-between">
            <Link href="/" className="text-sm font-black tracking-[0.25em]">
              MAN WHAT I SAY
            </Link>
            <div className="flex items-center gap-2">
              {user ? (
                <Link href="/auth/sign-out" className="button-secondary">
                  退出
                </Link>
              ) : null}
              <Link href="/dashboard" className="button-primary">
                Dashboard
              </Link>
            </div>
          </nav>

          <div className="max-w-4xl">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.35em] text-rose-700">
              Relationship Reputation Demo
            </p>
            <h1 className="text-6xl font-black leading-[0.92] text-black sm:text-7xl lg:text-8xl">
              男人查，
              <br />
              查男人
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-stone-700">
              一个关系背书 MVP：女生拥有 100
              点终身信任额度，发出请求后由男生确认，确认后才计入公开信誉摘要。
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/login" className="button-primary">
                登录 / 注册
              </Link>
              <Link href="/dashboard" className="button-secondary">
                进入仪表盘
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-sm font-semibold text-stone-700">
            <div className="border-t border-black pt-3">100 点终身额度</div>
            <div className="border-t border-black pt-3">双方确认才计分</div>
            <div className="border-t border-black pt-3">撤回不返还额度</div>
          </div>
        </div>

        <div className="relative min-h-[520px] overflow-hidden rounded-lg bg-black text-white shadow-2xl">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,#111_0%,#111_42%,#f6eee4_42%,#f6eee4_60%,#0f766e_60%,#0f766e_100%)]" />
          <div className="absolute left-8 top-8 w-28 border-t-8 border-white pt-3 text-3xl font-black leading-none">
            TRUST SCORE
          </div>
          <div className="absolute bottom-8 left-8 right-8">
            <div className="grid grid-cols-[1fr_auto] items-end gap-4">
              <div>
                <p className="text-sm font-bold tracking-[0.4em] text-rose-200">
                  ACCEPTED ONLY
                </p>
                <p className="mt-3 max-w-sm text-2xl font-black leading-tight">
                  每一分都来自双方确认过的关系背书。
                </p>
              </div>
              <div className="flex h-32 w-24 items-center justify-center rounded-md bg-white text-5xl font-black text-black">
                10
              </div>
            </div>
          </div>
          <div className="absolute right-7 top-8 h-72 w-36 rounded-t-full border-[14px] border-white/85" />
          <div className="absolute right-16 top-32 h-44 w-24 bg-rose-700" />
          <div className="absolute right-2 top-56 h-52 w-44 rotate-12 bg-stone-900/80" />
        </div>
      </section>
    </main>
  );
}
