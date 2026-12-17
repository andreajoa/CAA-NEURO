import PublicShell from "../../components/PublicShell";
import ExcluirConta from "./ExcluirConta";

export const metadata = {
  title: "Excluir conta e dados | CAA Neuro",
  description: "Como excluir sua conta do CAA Neuro e todos os seus dados, pelo app ou por e-mail.",
  alternates: { canonical: "https://caaneuro.online/excluir-conta" },
};

export default function Page() {
  return (
    <PublicShell>
      <main style={{ background: "#FFF9F4", minHeight: "70vh", padding: "clamp(28px,5vw,56px) 16px", fontFamily: "system-ui,sans-serif", color: "#1B2D5B" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <h1 style={{ fontSize: "clamp(26px,5vw,36px)", margin: "0 0 12px", fontWeight: 900 }}>Excluir minha conta do CAA Neuro</h1>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: "#334155" }}>
            Você pode apagar sua conta e todos os seus dados a qualquer momento, sem custo.
          </p>
          <h2 style={{ fontSize: 20, margin: "24px 0 8px" }}>O que é apagado</h2>
          <ul style={{ lineHeight: 1.8, color: "#334155", fontSize: 15 }}>
            <li>Seu login (e-mail e senha).</li>
            <li>Pacientes, sessões, anotações, Diário ABA, agenda e relatórios.</li>
            <li>Pranchas, cartões, fotos enviadas, rotinas, humor, medicação e progresso do Dino.</li>
            <li>Preferências e cartão de emergência.</li>
          </ul>
          <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>
            Fica guardado só o registro de que a conta foi excluída (data e código interno), por segurança. As fotos enviadas
            saem do armazenamento em até 30 dias. Gravações de voz e pranchas salvas só no seu aparelho somem quando você
            desinstala o app ou limpa os dados do navegador.
          </p>
          <ExcluirConta />
          <h2 style={{ fontSize: 20, margin: "28px 0 8px" }}>Sem acesso ao app?</h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: "#334155" }}>
            Envie um e-mail para <a href="mailto:privacidade@caaneuro.online?subject=Excluir%20minha%20conta" style={{ color: "#C76B4A", fontWeight: 700 }}>privacidade@caaneuro.online</a>{" "}
            com o assunto “Excluir minha conta”, a partir do e-mail cadastrado. Excluímos tudo em até 30 dias e avisamos por e-mail.
          </p>
        </div>
      </main>
    </PublicShell>
  );
}
