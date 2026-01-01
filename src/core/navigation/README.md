# Navigation System

React Router DOM v7 navigation for the WAZN Driver App.

## Architecture

- **Router**: BrowserRouter with route definitions
- **ProtectedRoute**: Authentication guard component
- **MainLayout**: Bottom tab navigation for authenticated screens
- **AuthLayout**: Simple layout for authentication screens

## React 19 Compatibility Note

⚠️ **This project uses React Router DOM v7.11.0 with React 19.**

React Router DOM v7 officially supports React 18.x. React 19 support is expected in React Router v8.

### Current Status

The app was installed with `--legacy-peer-deps` to bypass peer dependency warnings. This is **safe for Capacitor web-based apps** because:

1. React Router's core functionality (routing, navigation, hooks) is stable and compatible
2. The incompatible peer dependency is primarily for React 18's concurrent features (Suspense, transitions)
3. Our app doesn't heavily rely on React 19-specific features that would conflict

### Monitoring

Watch for these potential issues:
- Suspense boundaries behaving unexpectedly
- useTransition or useDeferredValue conflicts
- Concurrent rendering issues with navigation

### Upgrade Path

When React Router v8 is released with official React 19 support:
1. Update `react-router-dom` to latest version
2. Remove `--legacy-peer-deps` from install commands
3. Test all navigation flows
4. Verify Suspense and lazy loading still work

## Route Structure

### Auth Routes (public)
- `/splash` - Initial splash screen
- `/login` - Login screen
- `/forgot-password` - Password recovery
- `/device-registration` - Device registration flow
- `/biometric-setup` - Biometric authentication setup

### App Routes (protected)
- `/pre-shift` - Pre-shift checklist (Epic 4)
- `/route` - Route management tab (Epic 3)
  - `/route` - Route home
  - `/route/deliveries` - Delivery list
  - `/route/deliveries/:id` - Delivery detail
- `/delivery` - Delivery execution tab (Epic 4)
- `/cash` - Cash management tab (Epic 5)
- `/profile` - Profile and settings tab (Epic 7)

## Development Mode

To bypass authentication in development:

```bash
# Set environment variable
VITE_BYPASS_AUTH=true

# Or set DEV_MODE in Router.tsx (only for local development)
```

⚠️ **SECURITY**: Always ensure `BYPASS_AUTH` is false in production builds!

## Back Button Handling

Hardware back button is handled via Capacitor App API:

```tsx
import { useBackButton, useDisableBackButton } from '@/core/navigation';

// Enable back button (default)
useBackButton();

// Disable back button (for splash, login, etc.)
useDisableBackButton();

// Custom handler
useBackButton({
  handler: () => console.log('Custom back action'),
});
```

## Migration Notes

Migrated from React Navigation to React Router DOM in Story 0-7:
- Replaced `@react-navigation/*` packages with `react-router-dom`
- Migrated `useNavigation()` to `useNavigate()`
- Migrated `useRoute()` to `useParams()` and `useLocation()`
- Implemented custom bottom tab navigation with `MainLayout`
- Added Capacitor back button handling via `useBackButton` hook
