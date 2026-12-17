import Link from "next/link";
import { SignIn } from "@clerk/nextjs";

const ptBR = {
  locale: "pt-BR",
  socialButtonsBlockButton: "Continuar com {{provider}}",
  dividerText: "ou",
  formFieldLabel__emailAddress: "E-mail",
  formFieldLabel__password: "Senha",
  formFieldLabel__firstName: "Nome",
  formFieldLabel__lastName: "Sobrenome",
  formFieldLabel__username: "Nome de usuário",
  formFieldPlaceholder__emailAddress: "seu@email.com",
  formFieldPlaceholder__password: "Sua senha",
  formButtonPrimary: "Continuar",
  footerActionLink__useAnotherMethod: "Usar outro método",
  badge__primary: "Principal",
  badge__thisDevice: "Este dispositivo",
  badge__userDevice: "Dispositivo do usuário",
  badge__otherIssues: "Outros problemas",
  signUp: {
    start: {
      title: "Crie sua conta",
      subtitle: "para continuar no CAA Neuro",
      actionText: "Já tem uma conta?",
      actionLink: "Entrar",
    },
  },
  signIn: {
    start: {
      title: "Entre na sua conta",
      subtitle: "para continuar no CAA Neuro",
      actionText: "Não tem uma conta?",
      actionLink: "Criar conta",
    },
  },
  userButton: {
    action__signOut: "Sair",
    action__signOutAll: "Sair de todas as contas",
    action__manageAccount: "Gerenciar conta",
  },
  userProfile: {
    navbar: {
      title: "Perfil",
      description: "Gerencie as informações da sua conta",
      account: "Conta",
      security: "Segurança",
    },
  },
};

export default function Page() {
  return (
    <main
      className="authPage"
      style={{
        minHeight: "100vh",
        padding:
          "max(16px, env(safe-area-inset-top, 16px)) 16px max(32px, env(safe-area-inset-bottom, 32px))",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#1B2D5B",
            textDecoration: "none",
            fontWeight: "700",
            fontSize: "14px",
            padding: "8px 12px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.72)",
            border: "1px solid rgba(27,45,91,0.12)",
          }}
        >
          ← Início
        </Link>
        <Link
          href="/sign-up"
          style={{
            color: "#C76B4A",
            textDecoration: "none",
            fontWeight: "800",
            fontSize: "14px",
          }}
        >
          Criar conta →
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: "16px", padding: "0 8px", maxWidth: "420px" }}>
        <h1 style={{ fontSize: "clamp(20px, 5vw, 24px)", fontWeight: "800", color: "#1B2D5B", margin: "0 0 6px" }}>
          Bem-vindo de volta 👋
        </h1>
        <p style={{ color: "#4b5563", fontSize: "14px", margin: 0 }}>
          Entre com seu e-mail<span className="caa-web-only"> ou conta do Google</span>
        </p>
      </div>

      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/inicio"
        forceRedirectUrl="/inicio"
        localization={ptBR}
        appearance={{
          elements: {
            rootBox: { width: "100%", maxWidth: "420px" },
            cardBox: { width: "100%", maxWidth: "420px" },
          },
        }}
      />
    </main>
  );
}
