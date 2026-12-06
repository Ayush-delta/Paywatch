"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SettingsSidebar from "@/components/settings/SettingsSidebar";

export default function SettingsRootPage() {
  const router = useRouter();

  useEffect(() => {
    // If desktop or tablet landscape, redirect to profile as the primary section
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      router.replace("/settings/profile");
    }
  }, [router]);

  return (
    <div className="md:hidden pw-card p-4">
      <SettingsSidebar />
    </div>
  );
}
