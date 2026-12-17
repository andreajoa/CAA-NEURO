"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth, useClerk } from "@clerk/nextjs";

export default function ExcluirConta() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState("");
  const [erro, setErro] = useState("");

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div style={box}>
        <strong>Para excluir pelo app, entre na sua conta.</strong>
        <p style={{ margin: "8px 0 12px", color: "#334155" }}>Depois volte a esta página (Perfil → Excluir conta).</p>
        <Link href="/sign-in?redirect_url=/excluir-conta" style={btn}>Entrar</Link>
      </div>
    );
  }

  if (estado === "ok") {
    return (
      <div style={{ ...box, borderColor: "#a7f3d0", background: "#ecfdf5" }}>
        <strong>Conta excluída.</strong> Seus dados foram apagados. Obrigado por ter usado o CAA Neuro.
      </div>
    );
  }

  async function excluir(e) {
    e.preventDefault();
    setErro("");
    setEstado("enviando");
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmacao: texto }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível excluir agora.");
      try {
        localStorage.clear();
      } catch {}
      setEstado("ok");
      setTimeout(() => signOut({ redirectUrl: "/" }), 2500);
    } catch (err) {
      setErro(err.message);
      setEstado("");
    }
  }

  return (
    <form onSubmit={excluir} style={{ ...box, borderColor: "#fecaca", background: "#fef2f2" }}>
      <strong style={{ color: "#b91c1c" }}>Isso não pode ser desfeito.</strong>
      <label style={{ display: "block", margin: "10px 0 6px", fontSize: 14 }}>
        Digite <strong>EXCLUIR</strong> para confirmar:
      </label>
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        autoComplete="off"
        style={{ width: "100%", boxSizing: "border-box", padding: 12, fontSize: 16, borderRadius: 10, border: "2px solid #fca5a5", marginBottom: 10 }}
      />
      {erro && <p style={{ color: "#b91c1c", fontWeight: 700, margin: "0 0 10px" }}>{erro}</p>}
      <button
        type="submit"
        disabled={texto.trim().toUpperCase() !== "EXCLUIR" || estado === "enviando"}
        style={{ ...btn, background: "#b91c1c", border: "none", opacity: texto.trim().toUpperCase() === "EXCLUIR" ? 1 : 0.5 }}
      >
        {estado === "enviando" ? "Excluindo…" : "Excluir minha conta e meus dados"}
      </button>
    </form>
  );
}

const box = { border: "1px solid #f0dcd3", background: "white", borderRadius: 16, padding: 16, margin: "20px 0", fontSize: 15, color: "#1B2D5B" };
const btn = { display: "inline-block", background: "#1B2D5B", color: "white", padding: "12px 18px", borderRadius: 10, fontWeight: 800, textDecoration: "none", cursor: "pointer", fontSize: 15 };
