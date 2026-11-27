"use client";

export default function InstallAppButton({ className = "", children = "📲 Instalar App com 1 clique" }) {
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
