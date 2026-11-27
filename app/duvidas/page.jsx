import PublicShell from "../../components/PublicShell";
import Link from "next/link";
export default function Page() {
  return (<PublicShell>
    <main style={{minHeight:"100vh",fontFamily:"Arial,sans-serif",background:"#F2E8E1"}}>
      <div style={{background:"#0a1e0f",padding:"20px 40px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <Link href="/" style={{color:"#E8B4A8",fontWeight:700,fontSize:20,textDecoration:"none"}}>CAA Neuro</Link>
        <Link href="/sign-in" style={{color:"white",textDecoration:"none",fontSize:14}}>Entrar</Link>
      </div>
      <div style={{maxWidth:800,margin:"60px auto",padding:"0 40px"}}>
        <h1 style={{color:"#1B2D5B",fontSize:36,marginBottom:16}}>Dúvidas frequentes</h1>
        <p style={{color:"#405047",fontSize:16,lineHeight:1.8,marginBottom:40}}>Respondemos as perguntas mais comuns sobre o CAA Neuro.</p>
        <div style={{display:"flex",flexDirection:"column",gap:0}}>
          {[["O CAA Neuro é realmente gratuito?","Sim! Durante toda a fase aberta de validação, todos os recursos para TEA, TDAH, AuDHD, CAA e clínicas estão liberados gratuitamente, sem cartão de crédito."],["Posso instalar no celular com um toque?","Sim! O CAA Neuro é um aplicativo instalável (PWA) com um toque no celular, tablet ou computador — e já preparado para Apple App Store e Google Play."],["Meus dados e os dados dos pacientes são seguros?","Sim. Utilizamos criptografia AES-256-GCM em prontuários e diários, autenticação Clerk, conformidade com a LGPD e pseudonimização antes de qualquer análise por IA."],["Posso usar fotos reais e gravar minha própria voz nos cards?","Sim. Você pode enviar fotos reais e gravar a voz dos pais, cuidadores ou terapeutas diretamente nos cards de comunicação."],["O CAA Neuro funciona sem internet?","Sim! A Prancha CAA, o Modo Paciente com PIN, os sons calmos de foco e os pictogramas em cache funcionam mesmo sem conexão."],["Serve para quais idades e perfis?","Foi criado para crianças (2–11), adolescentes (12–17), adultos (18+) e idosos (60+), atendendo Autismo (TEA), TDAH, AuDHD, famílias, escolas e profissionais."],["Quem desenvolveu o CAA Neuro?","O CAA Neuro foi idealizado sob responsabilidade técnica da Neuropsicopedagoga Margareth Almeida, unindo prática clínica e tecnologia acessível."]].map(([q,a])=>(
            <div key={q} style={{padding:"24px 0",borderBottom:"1px solid #e4eaf0"}}>
              <h3 style={{color:"#1B2D5B",marginBottom:8,fontSize:16}}>{q}</h3>
              <p style={{color:"#405047",fontSize:14,lineHeight:1.7}}>{a}</p>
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
