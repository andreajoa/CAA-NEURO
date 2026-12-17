# CAA Neuro na App Store: passo a passo

O lado técnico está pronto e o projeto do iPhone e iPad está no código:
- arquitetura arm64;
- criptografia declarada como isenta;
- ícone de 1024 sem transparência;
- versão 1.0.0;
- arquivo de build na nuvem (`codemagic.yaml`).

Seu Mac Intel com Sonoma não roda o Xcode que a Apple exige hoje. Por isso o app é compilado no **Codemagic**: um Mac na nuvem, grátis até 500 minutos por mês, e cada build leva uns 10 minutos.

## O que já foi resolvido para passar na revisão da Apple

- **Login só por e-mail dentro do app.** O botão "Continuar com Google" some no app.
  - O Google bloqueia esse login dentro de apps.
  - Se o botão ficasse, a Apple exigiria também "Entrar com Apple" (regra 4.8).
  - No site, o Google continua normal.
- **Excluir conta dentro do app** (regra 5.1.1): Perfil → Excluir conta, ou caaneuro.online/excluir-conta.
- **Nenhuma venda dentro do app** (regra 3.1.1): as páginas de compra não abrem no app.
- **Sem citar Android** nos textos e nas imagens que aparecem no iPhone.
- **Modo Paciente no iPhone:** o iOS não deixa um app travar o aparelho. O app ensina a ligar o **Acesso Guiado**, o recurso da própria Apple para isso.

## O que está nesta pasta

| Arquivo | Para que serve |
|---|---|
| `1-TEXTOS-DA-APP-STORE.md` | Nome, subtítulo, palavras-chave, descrição, links, categoria e idade |
| `imagens/iphone-*.png` | 5 capturas de 6,9" (1320 × 2868) |
| `imagens/ipad-*.png` | 5 capturas de iPad 13" (2048 × 2732) |

---

## Passo 1: conta de desenvolvedor Apple (US$ 99 por ano)

1. Acesse https://developer.apple.com/programs/enroll com o seu Apple ID (precisa da verificação em dois fatores ligada).
2. Escolha **Pessoa física (Individual)**. A conta de empresa exige CNPJ e número D-U-N-S.
   - Na loja, o vendedor aparece com o seu nome.
3. Pague e aguarde a aprovação. Costuma levar de 1 a 2 dias.

## Passo 2: registrar o app

1. Em https://developer.apple.com/account → **Identificadores** → **+** → **App IDs** → **App**.
   - Descrição: `CAA Neuro`.
   - Bundle ID **explícito**: `online.caaneuro.app`.
   - Não precisa marcar nenhum recurso extra.
2. Em https://appstoreconnect.apple.com → **Apps** → **+** → **Novo app**.
   - Plataforma: iOS.
   - Nome: `CAA Neuro: Prancha CAA com IA`.
   - Idioma principal: Português (Brasil).
   - Bundle ID: `online.caaneuro.app`.
   - SKU: `caaneuro-ios`.

## Passo 3: chave para o Codemagic enviar o app

1. App Store Connect → **Usuários e acesso** → **Integrações** → **API do App Store Connect** → **Chaves de equipe** → **+**.
   - Nome: `Codemagic`.
   - Acesso: **App Manager**.
2. Baixe o arquivo `.p8`. Ele só pode ser baixado uma vez.
3. Anote o **Issuer ID** e o **Key ID**.
4. Guarde o `.p8` em `~/.config/caaneuro/`, e o Claude cuida do resto.

## Passo 4: Codemagic (grátis)

1. **Antes:** peça ao Claude para enviar a branch `feat/play-ia-prefeituras` ao GitHub.
   - O repositório `andreajoa/CAA-NEURO` é **público**, então o envio publica o código.
   - Não há senhas nem chaves nele.
2. Entre em https://codemagic.io com o GitHub e adicione o app `CAA-NEURO`. O Codemagic lê o `codemagic.yaml` sozinho.
3. **Teste sem conta Apple:** rode o workflow **"iOS – conferir se compila"**. Isso prova que o projeto compila, mesmo antes de pagar a Apple.
4. **Ligar à Apple:** em **Team settings → Integrations → App Store Connect**, crie uma integração com o nome exato `CAA Neuro ASC` e coloque Issuer ID, Key ID e o `.p8`.
5. **Assinatura:** em **Team settings → Code signing identities → iOS certificates** → **Generate certificate** (tipo *Apple Distribution*). Depois, em **iOS provisioning profiles** → **Fetch profiles** (App Store, `online.caaneuro.app`).
6. Rode o workflow **"iOS – App Store (TestFlight)"**. Ele gera o app e envia ao TestFlight.

## Passo 5: testar no seu iPhone

1. Instale o app **TestFlight** da App Store.
2. App Store Connect → seu app → **TestFlight** → adicione o seu e-mail como testador interno.
3. Abra o convite no iPhone e instale o CAA Neuro. Teste:
   - entrar com e-mail;
   - Prancha com IA;
   - Modo Paciente com o Acesso Guiado;
   - Perfil → Excluir conta (com uma conta de teste).

Diferente do Google Play, a Apple **não exige** 12 testadores por 14 dias.

## Passo 6: preencher a ficha e enviar para revisão

**Página do app (versão 1.0.0):** cole os textos de `1-TEXTOS-DA-APP-STORE.md`, envie as imagens e escolha o build que veio do TestFlight.

**Privacidade do app** (o que coletamos, conforme o código):

| Tipo de dado | Ligado à pessoa? | Para quê |
|---|---|---|
| Informações de contato → E-mail | Sim | Funcionalidade do app (login) |
| Informações de contato → Nome | Sim | Funcionalidade do app (perfil profissional, opcional) |
| Saúde e condicionamento → Saúde | Sim | Funcionalidade do app (anotações de pacientes, Diário ABA, humor, medicação; opcional) |
| Conteúdo do usuário → Fotos | Sim | Funcionalidade do app (fotos nos cartões, opcional) |
| Uso → Interação com o produto | Sim | Análises e funcionalidade do app |
| Diagnóstico → Falhas | Sim | Análises (correção de erros) |

- **Rastreamento:** Não. O app não rastreia ninguém entre apps e sites de outras empresas.
- **Gravações de voz:** não marque. Elas ficam só no aparelho.

**Classificação etária:** responda "Nenhum" em tudo → **4+**.
**Preço:** Gratuito, em todos os países ou só no Brasil.

**Notas para a revisão** (em inglês, no campo "App Review Information"):

```
Demo account: <e-mail de teste> / <senha>
CAA Neuro is a free Augmentative and Alternative Communication (AAC) app for
non-speaking people (autism, apraxia, aphasia). Key flows:
- "Prancha com IA": type a situation (e.g. "consulta no dentista") and the app
  builds a picture communication board that speaks each card aloud.
- Modo Paciente: full-screen board for the child; exit requires the caregiver
  PIN (default 1234, set in Perfil). We recommend Apple's Guided Access.
- Native features: local reminder notifications (Rotina), haptics, offline
  board (works without internet after first load), microphone to record the
  family's voice on each card.
- Account deletion: Perfil > Excluir conta.
No in-app purchases, no ads, no tracking.
```

Use a mesma conta de teste criada para o Google Play.

Clique em **Enviar para revisão**. A Apple costuma responder em 1 a 3 dias.

## Se a Apple recusar

A recusa mais comum para apps que abrem um site é a **4.2 (funcionalidade mínima)**. Mande o texto da Apple ao Claude.

Os argumentos para responder já existem:
- prancha offline;
- lembretes nativos;
- gravação de voz;
- Acesso Guiado;
- acessibilidade com acionador.

Se a Apple pedir mais, dá para acrescentar recursos nativos e reenviar.

## Atualizações futuras

Igual ao Android: o que for publicado no site aparece no app na hora. Só precisa enviar um novo build quando mudar algo nativo, como ícone, permissão ou plugin. Basta rodar de novo o workflow, e o número do build sobe sozinho.
