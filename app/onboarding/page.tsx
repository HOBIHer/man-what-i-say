import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/OnboardingForm";
import { getSessionProfile } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { user, profile } = await getSessionProfile(supabase);

  if (!user) {
    redirect("/login");
  }

  if (profile) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-5 py-10">
      <OnboardingForm userId={user.id} email={user.email ?? ""} />
    </main>
  );
}
