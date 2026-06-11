import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getMaleSummary, getSessionProfile } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MaleSummaryPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { user, profile } = await getSessionProfile(supabase);

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/onboarding");
  }

  const { data: summary, error } = await getMaleSummary(supabase, id);

  if (error || !summary) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-5 py-10">
      <section className="card">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-bold tracking-[0.25em] text-rose-700">
              男生公开摘要
            </p>
            <h1 className="mt-3 text-4xl font-black">
              {summary.display_name}
            </h1>
          </div>
          <Link href="/dashboard" className="button-secondary">
            回到仪表盘
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryCard label="总分" value={summary.total_score} />
          <SummaryCard label="支持人数" value={summary.supporter_count} />
          <SummaryCard label="平均分" value={summary.average_points} />
          <SummaryCard label="撤回次数" value={summary.revoked_count} />
        </div>

        <p className="mt-8 rounded-md bg-stone-100 p-4 text-sm leading-6 text-stone-700">
          该分数来自双方确认过的关系背书。这里不展示给分人身份，也不展示任何私密记录。
        </p>
      </section>
    </main>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}
