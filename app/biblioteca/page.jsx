"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function BibliotecaRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/pranchoteca");
  }, [router]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F2E8E1", fontFamily: "system-ui", color: "#1B2D5B" }}>
      Redirecionando para a Pranchoteca...
    </div>
  );
}
