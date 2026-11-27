import PublicShell from "../../components/PublicShell";
import Link from "next/link";
export default function Page() {
  return (<PublicShell>
    <main style={{minHeight:"100vh",fontFamily:"Arial,sans-serif",background:"#F2E8E1"}}>
      <div style={{maxWidth:900,margin:"0 auto",padding:"clamp(28px, 5vw, 60px) clamp(16px, 4vw, 32px)"}}>
        <h1 style={{color:"#1B2D5B",fontSize:"clamp(28px, 6vw, 36px)",margin:"0 0 16px"}}>Recursos</h1>
        <p style={{color:"#405047",fontSize:16,lineHeight:1.8,marginBottom:32}}>O CAA Neuro oferece um conjunto completo de recursos para profissionais da saúde e educação que trabalham com Comunicação Aumentativa e Alternativa.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 260px), 1fr))",gap:20}}>
          {[["🃏 Biblioteca de Cards","Mais de 3.000 imagens organizadas por categoria, nível e tema. Personalize com fotos reais do paciente."],["📋 Pranchas por Nível","Níveis infantil, intermediário e avançado. Cada nível adaptado ao desenvolvimento comunicativo do paciente."],["👤 Gestão de Pacientes","Cadastre pacientes, organize sessões e acompanhe a evolução de cada um individualmente."],["📊 Histórico de Sessões","Registre observações clínicas, anotações de sessão e acompanhe a progressão ao longo do tempo."],["📱 Responsivo","Funciona em celular, tablet e computador. Use no consultório ou durante o atendimento domiciliar."],["🔒 Seguro e Privado","Login seguro com Clerk. Dados protegidos conforme a LGPD. Cada profissional acessa apenas seus pacientes."]].map(([t,d])=>(
            <div key={t} style={{background:"white",borderRadius:12,padding:24,border:"1px solid #e4eaf0"}}>
              <h3 style={{color:"#1B2D5B",marginBottom:8,fontSize:16}}>{t}</h3>
              <p style={{color:"#405047",fontSize:14,lineHeight:1.7}}>{d}</p>
            </div>
          ))}
        </div>
        <div style={{marginTop:40,textAlign:"center"}}>
          <Link href="/sign-up" style={{background:"#1d9e75",color:"white",padding:"14px 32px",borderRadius:8,textDecoration:"none",fontWeight:"bold",fontSize:16}}>Começar gratuitamente →</Link>
        </div>
      </div>
    </main>
  </PublicShell>
  );
}
