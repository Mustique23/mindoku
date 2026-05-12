"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CircleUserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthStatus() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return (
    <Button asChild className="hidden sm:inline-flex" variant={email ? "outline" : "secondary"}>
      <Link href="/profile">
        <CircleUserRound className="h-4 w-4" />
        {email ? "Profile" : "Sign in"}
      </Link>
    </Button>
  );
}
