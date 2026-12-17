"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { initNativeShell, isNativeApp } from "../../lib/nativeBridge";

// No app da loja (Google Play) não mostramos venda de conteúdo digital fora do
// sistema de pagamento da loja: a página de venda de PDF leva para a prancha com IA.
const NATIVE_BLOCKED = ["/prancha", "/planos", "/upgrade"];

export default function NativeInit() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    initNativeShell();
    // Marca o app das lojas: o CSS esconde o login com Google (bloqueado pelo
    // Google dentro de WebView e, no iPhone, exigiria "Entrar com Apple").
    if (isNativeApp()) document.documentElement.classList.add("caa-native");
  }, []);

  useEffect(() => {
    if (!isNativeApp() || !pathname) return;
    if (NATIVE_BLOCKED.some((p) => pathname === p || pathname.startsWith(`${p}/obrigado`) || pathname.startsWith(`${p}/sucesso`))) {
      router.replace(pathname.startsWith("/prancha") ? "/prancha-ia" : "/inicio");
    }
  }, [pathname, router]);

  return null;
}
