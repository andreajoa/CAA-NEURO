"use client";
import { useEffect, useState } from "react";

export default function InstallAppButton({ className = "", children = "📲 Instalar App com 1 clique" }) {
  // Dentro do app da loja (ou já instalado como PWA) não faz sentido oferecer "baixar o app".
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const installed =
      Boolean(window.Capacitor?.isNativePlatform?.()) ||
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    setHidden(installed);
  }, []);

  if (hidden) return null;

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("caa-install-pwa"));
        }
      }}
    >
      {children}
    </button>
  );
}
