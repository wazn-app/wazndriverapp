import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import tsconfigPaths from 'vite-tsconfig-paths';
import type { Plugin } from 'vite';

/**
 * Vite Configuration for WAZN Driver App
 *
 * This config replaces Metro bundler with Vite for web-based development.
 * Path aliases (@/* → src/*) are preserved for compatibility with existing imports.
 * React Native components are mapped to react-native-web for web compatibility.
 */

/**
 * Custom plugin to handle React Native internal module imports
 *
 * React Native packages often import from internal paths like:
 * - react-native/Libraries/Utilities/Platform
 * - react-native/Libraries/Utilities/codegenNativeComponent
 *
 * These don't exist in react-native-web, so we need to provide mocks.
 */
const reactNativeInternalImports = (): Plugin => ({
  name: 'react-native-internal-imports',
  enforce: 'pre',

  resolveId(id) {
    // Handle both react-native/Libraries/... and react-native-web/Libraries/... prefixes
    // because the alias transforms react-native to react-native-web before resolveId runs

    if (id === 'react-native/Libraries/Utilities/codegenNativeComponent' ||
        id === 'react-native-web/Libraries/Utilities/codegenNativeComponent') {
      return {
        id: '\0virtual:codegenNativeComponent',
        external: false,
      };
    }
    if (id === 'react-native/Libraries/Utilities/Platform' ||
        id === 'react-native-web/Libraries/Utilities/Platform') {
      return {
        id: '\0virtual:rn-platform',
        external: false,
      };
    }
    if (id === 'react-native/Libraries/Utilities/RCTDeviceEventEmitter' ||
        id === 'react-native-web/Libraries/Utilities/RCTDeviceEventEmitter') {
      return {
        id: '\0virtual:rn-eventemitter',
        external: false,
      };
    }
    if (id === 'react-native/Libraries/ReactNative/AppContainer' ||
        id === 'react-native-web/Libraries/ReactNative/AppContainer') {
      return {
        id: '\0virtual:rn-appcontainer',
        external: false,
      };
    }
    if (id === 'react-native/I18nManager' ||
        id === 'react-native-web/I18nManager' ||
        id === 'react-native/Libraries/ReactNative/I18nManager' ||
        id === 'react-native-web/Libraries/ReactNative/I18nManager') {
      return {
        id: '\0virtual:rn-i18nmanager',
        external: false,
      };
    }

    // Redirect any other internal Libraries imports to react-native-web
    if ((id.startsWith('react-native/Libraries/') || id.startsWith('react-native-web/Libraries/')) &&
        !id.includes('react-native-web/dist')) {
      return {
        id: 'react-native-web',
        external: false,
      };
    }

    return null;
  },

  load(id) {
    // Provide mock implementations for virtual modules
    if (id === '\0virtual:codegenNativeComponent') {
      return {
        code: `// Mock for codegenNativeComponent
// Used by React Native components to define native modules
export default function(name) {
  // Return a React component that renders its children
  return function(props) {
    return props.children || null;
  };
}`,
        map: null,
      };
    }
    if (id === '\0virtual:rn-platform') {
      return {
        code: `// Mock for Platform module
export const OS = 'web';
export const Version = 'web';
export const select = (obj) => obj.web || obj.default;
const defaultExport = { OS, Version, select };
export default defaultExport;`,
        map: null,
      };
    }
    if (id === '\0virtual:rn-eventemitter') {
      return {
        code: `// Mock for RCTDeviceEventEmitter
// Simple browser-compatible event emitter (no Node.js dependency)
class DeviceEventEmitter {
  private listeners: Map<string | symbol, Set<Function>> = new Map();

  addListener(eventType: string | symbol, listener: Function) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(listener);
    return { remove: () => this.removeListener(eventType, listener) };
  }

  removeListener(eventType: string | symbol, listener: Function) {
    const set = this.listeners.get(eventType);
    if (set) {
      set.delete(listener);
    }
  }

  emit(eventType: string | symbol, ...args: any[]) {
    const set = this.listeners.get(eventType);
    if (set) {
      set.forEach(listener => listener(...args));
    }
  }

  removeAllListeners(eventType?: string | symbol) {
    if (eventType) {
      this.listeners.delete(eventType);
    } else {
      this.listeners.clear();
    }
  }
}

const emitter = new DeviceEventEmitter();
export default emitter;`,
        map: null,
      };
    }
    if (id === '\0virtual:rn-appcontainer') {
      return {
        code: `// Mock for AppContainer
export default function AppContainer({ children }) {
  return children;
}`,
        map: null,
      };
    }
    if (id === '\0virtual:rn-i18nmanager') {
      return {
        code: `// Mock for I18nManager
// Supports RTL (Right-to-Left) layout for web
let rtl = false;
// FIX: Use getter to return current value, not captured initial value
export const get isRTL() { return rtl; }
export const allowRTL = (value: boolean) => { rtl = value; };
export const forceRTL = (value: boolean) => {
  rtl = value;
  // Apply RTL to document for web
  if (typeof document !== 'undefined') {
    document.dir = value ? 'rtl' : 'ltr';
  }
};
export const swapLeftAndRightInRTL = true;
export const doLeftAndRightSwapInRTL = true;
const defaultExport = { get isRTL() { return rtl; }, allowRTL, forceRTL, swapLeftAndRightInRTL, doLeftAndRightSwapInRTL };
export default defaultExport;`,
        map: null,
      };
    }
    return null;
  },
});

export default defineConfig({
  plugins: [
    reactNativeInternalImports(),
    // Configure React plugin to use Babel for NativeWind compatibility
    // NativeWind 4.x requires Babel transformation to convert className to style objects
    react({
      // Use Babel instead of SWC for NativeWind compatibility
      // The babel config will be loaded from babel.config.js
      babel: {
        // Don't include nativewind/babel here - it's already in babel.config.js
        // Including it here causes merge conflicts with the existing babel config
      },
    }),
    // Automatically resolve path aliases from tsconfig.json
    tsconfigPaths(),
  ],

  // Path resolution for @/* imports and React Native -> Web
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      // Map React Native to react-native-web
      'react-native': 'react-native-web',
    },
  },

  // Development server configuration
  server: {
    port: 5173,
    host: true,
    // Open browser on dev start
    open: false,
    // Watch for file changes
    watch: {
      usePolling: false,
    },
  },

  // Public directory for static assets
  publicDir: 'public',

  // Optimize dependencies - pre-bundle React Native packages
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-redux',
      '@reduxjs/toolkit',
      'redux-persist',
      'i18next',
      'react-i18next',
      'react-native-web',
    ],
    exclude: [
      'react-native',
    ],
  },

  // Production build configuration
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Optimize for production
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
      },
    },
    // Chunk splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-redux'],
          'redux-vendor': ['@reduxjs/toolkit', 'redux-persist'],
          'navigation-vendor': ['react-router-dom', 'react-native-web'],
        },
      },
    },
  },

  // Define global constants
  define: {
    // Enable Fast Refresh
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
  },

  // CSS configuration for Tailwind
  css: {
    postcss: './postcss.config.js',
  },
});
