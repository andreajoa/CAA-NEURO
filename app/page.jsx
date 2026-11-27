import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import HeroPuzzleStage from "./components/HeroPuzzleStage";
import InstallAppButton from "./components/InstallAppButton";
import styles from "./home.module.css";

export default function AppWelcomeScreen() {
  return (
    <main className={`${styles.appScreen} ${GeistSans.className}`}>
      <h1 className={`sr-only ${styles.srOnly}`}>
        CAA Neuro — Aplicativo Gratuito para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA) no Brasil
      </h1>

      {/* Logo no canto superior esquerdo — visual limpo de aplicativo */}
      <header className={styles.topBar}>
        <Link href="/" className={styles.brand} aria-label="CAA Neuro — Página inicial">
          <img src="/logo.png" alt="CAA Neuro" className={styles.brandLogo} />
        </Link>
      </header>

      <div className={styles.bodyGrid}>
        {/* Centro: Animação do quebra-cabeça estilo Autismo e TDAH */}
        <section className={styles.centerStage} aria-label="Ilustração interativa TEA, TDAH, Foco e CAA">
          <HeroPuzzleStage />
        </section>

        {/* Ações principais: Entrar, Cadastrar e baixar app */}
        <footer className={styles.bottomActions}>
          <div className={styles.buttonRow}>
            <Link href="/sign-in" className={styles.btnSecondary}>
              Entrar
            </Link>
            <Link href="/sign-up" className={styles.btnPrimary}>
              Cadastrar
            </Link>
          </div>

          <InstallAppButton className={styles.installTrigger}>
            🦕 Baixar App no celular
          </InstallAppButton>
        </footer>
      </div>
    </main>
  );
}
