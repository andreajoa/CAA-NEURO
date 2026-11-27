import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import HeroPuzzleStage from "./components/HeroPuzzleStage";
import InstallAppButton from "./components/InstallAppButton";
import styles from "./home.module.css";

export default function AppWelcomeScreen() {
  return (
    <main className={`${styles.appScreen} ${GeistSans.className}`}>
      <h1 className="sr-only">
        CAA Neuro — Aplicativo Gratuito para Autismo (TEA), TDAH, AuDHD e Comunicação Alternativa (CAA) no Brasil
      </h1>
      {/* Logo e nome no canto superior esquerdo — aparência 100% de app */}
      <header className={styles.topBar}>
        <Link href="/" className={styles.brand} aria-label="CAA Neuro">
          <img src="/logo.png" alt="CAA Neuro" className={styles.brandLogo} />
          <span className={styles.brandName}>
            CAA <span>Neuro</span>
          </span>
        </Link>
      </header>

      {/* Centro: Animação do quebra-cabeça estilo Autismo e TDAH */}
      <section className={styles.centerStage}>
        <HeroPuzzleStage />
      </section>

      {/* Rodapé do app: apenas os dois botões Entrar e Cadastrar + baixar app */}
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
    </main>
  );
}
