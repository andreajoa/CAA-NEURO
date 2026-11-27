# Publicação nas Lojas (Apple App Store & Google Play) — CAA Neuro 2.0

Este guia documenta os passos exatos para publicar o **CAA Neuro** na **Apple App Store** e na **Google Play Store** e ativar a cobrança quando a fase gratuita de validação terminar.

---

## 1. Estado Atual (Fase Gratuita de Validação)

- **PWA instalável em 1 clique:** já ativo via `public/manifest.json`, `public/sw.js` (v11 offline) e `app/components/PWABanner.jsx`.
- **Apps nativos Capacitor (`ios/` e `android/`):** configurados com `appId: "online.caaneuro.app"`, ponte nativa (`lib/nativeBridge.js` com Haptics, StatusBar, Back Button) e pipeline CI em `.github/workflows/build-mobile.yml`.
- **Modo Gratuito + Stripe pronto:** controlado por flags em `.env` (NexaCloud):
  - `FREE_BETA_MODE=true`
  - `BILLING_UI_ENABLED=false`
  - `NEXT_PUBLIC_BILLING_UI_ENABLED=false`

---

## 2. Como Ativar a Cobrança na Web/PWA (Stripe)

1. Crie no painel da Stripe os preços mensais e anuais para os 4 planos (`Família R$ 19,90`, `Profissional R$ 35`, `Clínica R$ 149`, `Instituição R$ 399`) e copie os `price_...` para:
   - `STRIPE_PRICE_FAMILIA`, `STRIPE_PRICE_FAMILIA_YEARLY`
   - `STRIPE_PRICE_INDIVIDUAL`, `STRIPE_PRICE_INDIVIDUAL_YEARLY`
   - `STRIPE_PRICE_CLINICA`, `STRIPE_PRICE_CLINICA_YEARLY`
   - `STRIPE_PRICE_INSTITUICAO`, `STRIPE_PRICE_INSTITUICAO_YEARLY`
2. Confirme que o webhook da Stripe aponta para `https://caaneuro.online/api/stripe/webhook` escutando `checkout.session.completed`, `invoice.paid` e `customer.subscription.deleted`.
3. Altere no NexaCloud:
   - `FREE_BETA_MODE=false`
   - `BILLING_UI_ENABLED=true`
   - `NEXT_PUBLIC_BILLING_UI_ENABLED=true`
4. O menu **Planos** aparece automaticamente no `AppShell`, os limites de plano entram em vigor e o botão **Gerenciar assinatura** (Stripe Customer Portal) funciona no `/perfil`.

---

## 3. Regras das Lojas Apple e Google ao Cobrar Dentro do App

- **Web/PWA e planos B2B (Clínica/Instituição):** podem usar **Stripe** diretamente sem restrição.
- **Assinaturas consumidor (Família/Profissional) dentro do app instalado pela App Store / Google Play:** Apple (Guideline 3.1.1) e Google Play exigem In-App Purchase (**StoreKit 2** no iOS / **Google Play Billing** no Android).
- A função `getBillingProvider()` em `lib/billing.js` já separa `"stripe"` (web/PWA) de `"apple_iap"` (iOS nativo) e `"google_play"` (Android nativo). Ao ativar cobrança nas lojas, basta plugar o SDK `@revenuecat/purchases-capacitor` apontando para os mesmos 4 planos.

---

## 4. Checklist Antes de Subir na Apple App Store e Google Play

### Apple iOS (`ios/App/App/Info.plist`)
- [ ] `NSMicrophoneUsageDescription`: *"Usado para gravar a voz dos pais/cuidadores nos cards de comunicação CAA e fazer despejo mental por voz."*
- [ ] `NSSpeechRecognitionUsageDescription`: *"Usado para transformar sua fala em tarefas organizadas no Assistente Neuro."*
- [ ] `NSCameraUsageDescription`: *"Usado para tirar fotos reais de objetos e pessoas para os cards da Prancha CAA."*
- [ ] `NSPhotoLibraryUsageDescription`: *"Usado para escolher fotos da sua galeria para personalizar os cards de comunicação."*
- [ ] Conta Apple Developer ativa (`online.caaneuro.app`) + certificados de distribuição no Xcode (`npm run cap:open:ios`).
- [ ] URLs obrigatórias já prontas:
  - Política de Privacidade: `https://caaneuro.online/privacidade`
  - Termos de Uso: `https://caaneuro.online/termos`
  - Suporte: `https://caaneuro.online/suporte`

### Google Play (`android/app/src/main/AndroidManifest.xml`)
- [ ] Permissões `INTERNET`, `RECORD_AUDIO`, `VIBRATE`.
- [ ] Preencher formulário **Data Safety** declarando criptografia em trânsito (TLS 1.3), criptografia em repouso (AES-256-GCM) e exclusão de conta disponível.
- [ ] Gerar `.aab` assinado no Android Studio (`npm run cap:open:android`) ou via GitHub Actions.
