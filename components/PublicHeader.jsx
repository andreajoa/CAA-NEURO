import Link from "next/link";
import { Brain } from "lucide-react";

export default function PublicHeader() {
  return (
    <header className="landingNav">
      <Link href="/" className="brand">
        <Brain size={42} />
        <div><strong>CAA</strong><span>NEURO</span></div>
      </Link>

      <nav>
        <Link href="/prancha-ia">Prancha com IA</Link>
        <Link href="/recursos">Recursos</Link>
        <Link href="/para-quem">Para quem é</Link>
        <Link href="/como-funciona">Como funciona</Link>
        <Link href="/depoimentos">Depoimentos</Link>
        <Link href="/prefeituras">Prefeituras</Link>
        <Link href="/duvidas">Dúvidas</Link>
      </nav>

      <div className="navActions">
        <Link href="/sign-in" className="loginBtn">Entrar</Link>
        <Link href="/sign-up" className="primaryBtn">Cadastrar grátis</Link>
      </div>
    </header>
  );
}
