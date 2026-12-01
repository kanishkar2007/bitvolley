import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.volleyball.attendance',
  appName: 'BITVOLLEY',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
