"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function BoutonTheme() {
  const [sombre, setSombre] = useState(false);

  useEffect(() => {
    setSombre(document.documentElement.classList.contains("dark"));
  }, []);

  function basculerTheme() {
    const html = document.documentElement;
    const prochain = !sombre;
    if (prochain) {
      html.classList.add("dark");
      localStorage.setItem("djassa-theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("djassa-theme", "light");
    }
    setSombre(prochain);
  }

  return (
    <button
      type="button"
      onClick={basculerTheme}
      aria-label={sombre ? "Activer le mode clair" : "Activer le mode sombre"}
      title={sombre ? "Mode clair" : "Mode sombre"}
      className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-gray-700 text-gray-700 dark:text-amber-300 flex items-center justify-center transition cursor-pointer shrink-0"
    >
      {sombre ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}