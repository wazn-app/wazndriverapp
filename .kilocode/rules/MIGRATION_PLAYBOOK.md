# MIGRATION_PLAYBOOK.md

# 04. Migration Playbook: HTML to React Native

**Goal:** Standardize the process of converting the high-fidelity HTML prototypes into production-ready React Native screens using NativeWind.

**Example Case:** Converting `01_Launch/03_login/main/code.html` (Login Screen) to `src/features/auth/screens/LoginScreen.tsx`.

---

## Phase 1: Analysis & Mapping

Before writing code, map the HTML elements to React Native primitives.

| HTML Element | React Native Component | Notes |
| :--- | :--- | :--- |
| `<div>` | `<View>` | Standard container. |
| `<h1>`, `<p>`, `<span>` | `<Text>` | All text must be wrapped in `<Text>`. |
| `<input>` | `<TextInput>` | Requires value/onChangeText props. |
| `<button>` | `<TouchableOpacity>` | For interactive touch handling. |
| `<img>` | `<Image>` | Requires source object. |
| `<form>` | `n/a` | Handled by React state / React Hook Form. |

---

## Phase 2: Step-by-Step Conversion

### Step 1: Scaffold the Screen
Create the file and add the basic structure with `SafeAreaView`.

```tsx
// src/features/auth/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { useTranslation } from 'react-i18next';

export const LoginScreen = () => {
  const { t } = useTranslation();

  return (
    <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark">
       {/* Content goes here */}
    </SafeAreaView>
  );
};
```

### Step 2: Extract & Adapt Tailwind Classes
Copy classes from HTML, but adapt them for NativeWind where necessary.

**HTML Source:**
```html
<div class="w-full max-w-[400px] bg-surface-light rounded-xl shadow-lg border border-gray-100 ...">
  <div class="p-8 flex flex-col items-center w-full">
    <!-- Logo -->
    <div class="w-20 h-20 bg-primary/10 rounded-2xl ...">...</div>
```

**React Native Implementation:**
*   *Note: Shadow implementation differs in RN. Use `elevation` for Android or custom shadow classes.*
*   *Note: `max-w` usually isn't needed if using Flexbox properly on mobile.*

```tsx
<View className="flex-1 justify-center items-center px-4">
  <View className="w-full bg-surface-light rounded-xl border border-gray-100 p-8 items-center">
    
    {/* Logo */}
    <View className="w-20 h-20 bg-primary/10 rounded-2xl items-center justify-center mb-6 overflow-hidden">
      <Image 
        source={require('@/assets/images/logo.png')} 
        className="w-full h-full" 
        resizeMode="cover"
      />
    </View>

    {/* Title */}
    <Text className="text-gray-900 text-xl font-bold text-center">
      {t('auth.login.title')}
    </Text>
    
    <Text className="text-gray-500 text-xs mt-1 text-center mb-6">
      {t('auth.login.subtitle')}
    </Text>

  </View>
</View>
```

### Step 3: Inputs & Interactivity (The Form)
Replace `<input>` with Controlled Components.

**HTML Source:**
```html
<input class="block w-full pl-10 pr-3 h-12 rounded-lg border-gray-300 ..." placeholder="Enter your ID" />
```

**React Native Implementation:**
```tsx
const [email, setEmail] = useState('');

// ...

<View className="w-full space-y-4">
  {/* Email Input Group */}
  <View className="space-y-1.5">
    <Text className="text-sm font-medium text-gray-700">
      {t('auth.login.email_label')}
    </Text>
    <View className="relative">
      {/* Icon (Absolute positioning works same as web) */}
      <View className="absolute inset-y-0 left-0 pl-3 justify-center z-10">
        <Icon name="person" size={20} color="#9CA3AF" /> 
      </View>
      
      <TextInput
        className="w-full pl-10 pr-3 h-12 rounded-lg border border-gray-300 bg-white text-gray-900"
        placeholder={t('auth.login.email_placeholder')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
    </View>
  </View>
</View>
```

### Step 4: Buttons & Actions

**HTML Source:**
```html
<button class="w-full h-[56px] mt-2 bg-primary ... flex items-center justify-center gap-2">
  <span>Log in</span>
  <span class="material-symbols-outlined">arrow_forward</span>
</button>
```

**React Native Implementation:**
```tsx
<TouchableOpacity 
  className="w-full h-[56px] mt-6 bg-primary rounded-lg flex-row items-center justify-center space-x-2 active:opacity-90"
  onPress={handleLogin}
>
  <Text className="text-white font-medium text-base">
    {t('auth.login.button')}
  </Text>
  <Icon name="arrow-forward" size={20} color="white" />
</TouchableOpacity>
```

---

## Phase 3: Critical Checklist

Before committing a migrated screen, verify:

1.  **[ ] SafeArea:** Is the content visible on notches/dynamic islands?
2.  **[ ] Keyboard:** Does the keyboard cover the input? (Wrap in `KeyboardAvoidingView` if needed).
3.  **[ ] Scroll:** Can I scroll if the device is small (iPhone SE)? (Wrap inner content in `ScrollView`).
4.  **[ ] Touch Targets:** Are buttons at least 44x44pt?
5.  **[ ] Text Strings:** Are **ALL** strings replaced with `t('...')` keys?
6.  **[ ] Dark Mode:** Does `dark:bg-surface-dark` work when toggled?

---

## Phase 4: Common Pitfalls

1.  **Shadows:** Web `box-shadow` does not translate 1:1. Use NativeWind's `shadow-sm`, `shadow-md` (which map to iOS shadow props) and `elevation-{n}` for Android.
2.  **Flexbox defaults:** React Native Flexbox defaults to `flex-direction: column`. Web defaults to `row`.
3.  **Borders:** RN does not support `border-style` other than solid/dotted/dashed cleanly.
4.  **SVGs:** Do not paste SVG code directly. Use `react-native-svg` and convert icons to components or use an icon font (e.g., Material Symbols).