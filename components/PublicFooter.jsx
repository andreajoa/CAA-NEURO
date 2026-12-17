import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="publicFooter">
      <div>
        <h3>CAA Neuro</h3>
        <p>Plataforma completa para Autismo (TEA), TDAH, AuDHD e Comunicação Aumentativa e Alternativa (CAA) — para famílias, pessoas neurodivergentes e profissionais.</p>
        <p>Responsável técnica:<br/><strong>Margareth Almeida</strong><br/>Neuropsicopedagoga</p>
      </div>

      <div>
        <h4>Plataforma</h4>
        <Link href="/prancha-ia">Prancha com IA</Link>
        <Link href="/recursos">Recursos</Link>
        <Link href="/como-funciona">Como funciona</Link>
        <Link href="/beneficios">Benefícios</Link>
        <Link href="/depoimentos">Depoimentos</Link>
      </div>

      <div>
        <h4>Para quem</h4>
        <Link href="/para-quem">Fonoaudiólogos</Link>
        <Link href="/para-quem">Terapeutas Ocupacionais</Link>
        <Link href="/para-quem">Psicólogos</Link>
        <Link href="/para-quem">Educadores</Link>
        <Link href="/prefeituras">Prefeituras</Link>
      </div>

      <div>
        <h4>Suporte</h4>
        <Link href="/duvidas">Dúvidas frequentes</Link>
        <Link href="/suporte">Suporte</Link>
        <Link href="/sign-up">Criar conta</Link>
        <Link href="/sign-in">Entrar</Link>
      </div>

      <div className="footerBottom">
        <span>© 2026 CAA Neuro · Todos os direitos reservados</span>
        <span>Dados protegidos pela LGPD</span>
      </div>
    </footer>
  );
}
