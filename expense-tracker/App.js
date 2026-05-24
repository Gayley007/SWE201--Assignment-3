// App entry point. Sets up the btoa polyfill, the safe-area context, and
// renders the root navigator which handles all routing.

// Polyfill btoa for React Native (used by the auth module to generate tokens).
if (typeof global.btoa === 'undefined') {
  global.btoa = (str) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let result = '';
    let i = 0;
    while (i < str.length) {
      const a = str.charCodeAt(i++);
      const b = i < str.length ? str.charCodeAt(i++) : 0;
      const c = i < str.length ? str.charCodeAt(i++) : 0;
      const triplet = (a << 16) | (b << 8) | c;
      result +=
        chars[(triplet >> 18) & 0x3f] +
        chars[(triplet >> 12) & 0x3f] +
        (i - 2 < str.length ? chars[(triplet >> 6) & 0x3f] : '=') +
        (i - 1 < str.length ? chars[triplet & 0x3f] : '=');
    }
    return result;
  };
}

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}