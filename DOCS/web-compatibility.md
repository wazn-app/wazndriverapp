# Web Compatibility Guide

This document describes how React Native components work on the web platform through `react-native-web` and `Capacitor`.

## Overview

The WAZN Driver App uses:
- **react-native-web@0.21.2** - Renders React Native components as web equivalents
- **react-native-safe-area-context@5.6.2** - Safe area handling with web support
- **Vite** - Fast dev server and build tool for web
- **Capacitor** - Packages web app as native iOS/Android app

## Component Mapping

### React Native to Web Equivalents

| React Native | Web Equivalent | Notes |
|--------------|----------------|-------|
| `View` | `<div>` | Flex container, column direction by default |
| `Text` | `<span>`, `<p>` | Inline or block based on usage |
| `TextInput` | `<input>`, `<textarea>` | Text input fields |
| `TouchableOpacity` | `<button>` | Clickable elements with activeOpacity |
| `ScrollView` | `<div style={{overflow: 'auto'}}>` | Scrollable container |
| `SafeAreaView` | `<div>` | No safe areas on web (insets are 0) |
| `ActivityIndicator` | CSS spinner | Animated loading indicator |
| `Alert` | `window.alert()` | Native browser alert dialogs |
| `Image` | `<img>` | Image display |
| `StyleSheet` | Inline styles / CSS | React Native's style system |

## Configuration Files

### vite.config.ts

The Vite configuration includes:
- **react-native alias**: Maps `react-native` imports to `react-native-web`
- **Internal module mocks**: Handles React Native internal modules
- **I18nManager mock**: Provides RTL support for web

```typescript
resolve: {
  alias: {
    'react-native': 'react-native-web',
  },
}
```

### index.css

Global CSS file with:
- Tailwind directives (`@tailwind base`, `@tailwind components`, `@tailwind utilities`)
- React Native Web compatibility styles
- Safe area padding helpers (`pb-safe`, `pt-safe`)

### babel.config.js

Babel configuration includes:
- NativeWind plugin for styling
- React Native preset

## Platform-Specific Code

### Detecting Web Platform

```typescript
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  // Web-specific code
} else {
  // Native-specific code
}
```

### I18nManager (RTL Support)

The web platform uses a custom I18nManager mock that:
- Sets `document.dir` based on RTL state
- Supports `allowRTL()` and `forceRTL()` methods
- Works with Arabic (ar) language for RTL layout

### SafeAreaView on Web

`react-native-safe-area-context` provides web support:
- Safe area insets return 0 on web
- SafeAreaView renders as a regular div
- No visual padding is added on web browsers

## Known Web-Only Limitations

### Biometric Authentication
- **Not available on web** - Device-specific feature
- Biometric buttons should be hidden or disabled on web
- Use `Platform.OS === 'web'` to conditionally render

### Native Modules
- Some Capacitor plugins have web mocks
- Features like haptics may not work in browsers

### Storage
- `@capacitor/preferences` uses localStorage on web
- Works transparently in most cases

## Development Workflow

### Running Dev Server

```bash
npm run dev
```

Opens at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

Creates optimized build in `dist/` folder.

### Syncing to Native Platforms

```bash
npm run sync
npm run sync:ios
npm run sync:android
```

## Testing on Web

1. Start dev server: `npm run dev`
2. Open browser to http://localhost:5173
3. Test all screens and interactions
4. Check browser console for errors
5. Use React DevTools for component inspection

### Testing Checklist

- [ ] All screens render without errors
- [ ] Buttons are clickable and trigger actions
- [ ] Text inputs accept user input
- [ ] Navigation works (tab switching, screen navigation)
- [ ] Scrollable content scrolls
- [ ] Loading states display correctly
- [ ] Dark mode toggles correctly
- [ ] All Tailwind classes apply

## Styling

### NativeWind with Tailwind CSS

NativeWind classes work on both native and web:
- **Native**: Processed at build time to inline styles
- **Web**: Processed by Tailwind CSS through Vite

### Dark Mode

Dark mode works through:
- `dark:` prefix in Tailwind classes
- `prefers-color-scheme: dark` media query

### Custom Colors

Morocco theme colors are defined in `tailwind.config.js`:
- `primary`: #006233 (Morocco Green)
- `secondary`: #C1272D (Morocco Red)

## Troubleshooting

### "Module not found: react-native/Libraries/..."

The Vite config has custom mocks for internal React Native modules. Check `vite.config.ts` if you see this error.

### Styles not applying

1. Ensure `src/index.css` is imported in `src/main.tsx`
2. Check Tailwind config includes all source files
3. Verify PostCSS is configured correctly

### I18nManager errors

The I18nManager mock is provided in `vite.config.ts`. Ensure `react-native/I18nManager` import is being intercepted.

### SafeAreaView not rendering

- `react-native-safe-area-context` has built-in web support
- Ensure SafeAreaProvider wraps your app (in `App.tsx`)
- Safe areas return 0 on web, so content may look different than native

## References

- [React Native Web Documentation](https://necolas.github.io/react-native-web/docs/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Vite Documentation](https://vitejs.dev/)
