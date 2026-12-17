import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL || "https://caaneuro.online";

const config: CapacitorConfig = {
  appId: "online.caaneuro.app",
  appName: "CAA Neuro",
  webDir: "mobile-shell",
  server: {
    url: serverUrl,
    cleartext: false,
    androidScheme: "https",
    iosScheme: "https",
    allowNavigation: [
      "caaneuro.online",
      "*.caaneuro.online",
      "*.clerk.accounts.dev",
      "*.clerk.com",
      "checkout.stripe.com",
    ],
  },
  ios: {
    contentInset: "automatic",
    allowsLinkPreview: false,
    backgroundColor: "#FFF9F4",
  },
  android: {
    backgroundColor: "#FFF9F4",
    allowMixedContent: false,
    // Android 15/16 desenha o app por baixo da barra de status; isso empurra
    // a prancha para a área visível.
    adjustMarginsForEdgeToEdge: "force",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1100,
      launchAutoHide: true,
      backgroundColor: "#FFF9F4",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#1B2D5B",
    },
    Keyboard: {
      resize: "body",
      resizeOnFullScreen: true,
    },
  },
};

export default config;
