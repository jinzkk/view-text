import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.viewtext.app',
  appName: 'View Text',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
