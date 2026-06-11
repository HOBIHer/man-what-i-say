import Link from "next/link";
import { redirect } from "next/navigation";

import { FemaleDashboard } from "@/components/FemaleDashboard";
import { MaleDashboard } from "@/components/MaleDashboard";
import { friendlyError, type MaleSummary } from "@/lib/copy";
import {
  getFemaleRequests,
  getMaleHistory,
  getMalePendingRequests,
  getMaleProfiles,
  getMaleSummary,
  getSessionProfile,
  getWallet,
} from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { user, profile } = await getSessionProfile(supabase);

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/onboarding");
  }

  if (profile.gender === "female") {
    const [walletResult, malesResult, requestsResult] = await Promise.all([
      getWallet(supabase),
      getMaleProfiles(supabase),
      getFemaleRequests(supabase),
    ]);

    return (
      <DashboardShell displayName={profile.display_name} role="女生">
        <FemaleDashboard
          wallet={walletResult.data}
          maleProfiles={malesResult.data}
          requests={requestsResult.data}
          initialError={[
            walletResult.error?.message,
            malesResult.error?.message,
            requestsResult.error?.message,
          ]
            .filter(Boolean)
            .map((message) => friendlyError(message))
            .join(" ")}
        />
      </DashboardShell>
    );
  }

  const [summaryResult, pendingResult, historyResult] = await Promise.all([
    getMaleSummary(supabase, profile.id),
    getMalePendingRequests(supabase),
    getMaleHistory(supabase),
  ]);

  const summary: MaleSummary = summaryResult.data ?? {
    male_id: profile.id,
    display_name: profile.display_name,
    total_score: 0,
    supporter_count: 0,
    average_points: 0,
    revoked_count: 0,
  };

  return (
    <DashboardShell displayName={profile.display_name} role="男生">
      <MaleDashboard
        profileId={profile.id}
        summary={summary}
        pendingRequests={pendingResult.data}
        history={historyResult.data}
        initialError={[
          summaryResult.error?.message,
          pendingResult.error?.message,
          historyResult.error?.message,
        ]
          .filter(Boolean)
          .map((message) => friendlyError(message))
          .join(" ")}
      />
    </DashboardShell>
  );
}

function DashboardShell({
  children,
  displayName,
  role,
}: {
  children: React.ReactNode;
  displayName: string;
  role: string;
}) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 py-6 md:px-8">
      <header className="mb-6 flex flex-col gap-4 rounded-lg border border-stone-200 bg-white/90 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-rose-700">
            DASHBOARD
          </p>
          <h1 className="mt-1 text-2xl font-black">
            {displayName} · {role}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="button-secondary">
            首页
          </Link>
          <Link href="/auth/sign-out" className="button-secondary">
            退出
          </Link>
        </div>
      </header>
      {children}
    </main>
  );
}
