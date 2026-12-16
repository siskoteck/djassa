"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { GestionAlertesPush } from "@/components/GestionAlertesPush";

export default function MonProfilDjassaPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [email, setEmail] = useState<string | undefined>(undefined);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (!user) {
        router.replace("/auth/login");
        return;
      }
      setUserId(user.id);
      setEmail(user.email);
      setChargement(false);
    });
  }, [router]);

  if (chargement) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-gray-500">
        Chargement…
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mon compte DJASSA</h1>
        {email && <p className="text-sm text-gray-500 mt-1">{email}</p>}
      </div>

      <GestionAlertesPush userId={userId} />
    </div>
  );
}
