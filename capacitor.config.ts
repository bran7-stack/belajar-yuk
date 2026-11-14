import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.kkninstiki.belajaryuk",
  appName: "Belajar Yuk!",
  webDir: "dist",
  backgroundColor: "#FFF9EE",
  android: {
    backgroundColor: "#FFF9EE",
    allowMixedContent: false,
  },
};

export default config;
