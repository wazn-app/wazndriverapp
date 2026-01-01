/**
 * Routes tests
 */

import { ROUTES, AUTH_ROUTES, APP_ROUTES, isAuthRoute, DEFAULT_POST_AUTH_ROUTE, DEFAULT_AUTH_ROUTE } from '../routes';

describe('routes', () => {
  describe('AUTH_ROUTES', () => {
    it('should have all required auth routes', () => {
      expect(AUTH_ROUTES.SPLASH).toBe('/splash');
      expect(AUTH_ROUTES.LOGIN).toBe('/login');
      expect(AUTH_ROUTES.FORGOT_PASSWORD).toBe('/forgot-password');
      expect(AUTH_ROUTES.DEVICE_REGISTRATION).toBe('/device-registration');
      expect(AUTH_ROUTES.BIOMETRIC_SETUP).toBe('/biometric-setup');
    });
  });

  describe('APP_ROUTES', () => {
    it('should have all required app routes', () => {
      expect(APP_ROUTES.PRE_SHIFT).toBe('/pre-shift');
      expect(APP_ROUTES.ROUTE_HOME).toBe('/route');
      expect(APP_ROUTES.DELIVERY_LIST).toBe('/route/deliveries');
      expect(APP_ROUTES.DELIVERY).toBe('/delivery');
      expect(APP_ROUTES.CASH).toBe('/cash');
      expect(APP_ROUTES.PROFILE).toBe('/profile');
    });

    it('DELIVERY_DETAIL should return correct path', () => {
      expect(APP_ROUTES.DELIVERY_DETAIL('123')).toBe('/route/deliveries/123');
      expect(APP_ROUTES.DELIVERY_DETAIL('abc-def')).toBe('/route/deliveries/abc-def');
    });
  });

  describe('ROUTES', () => {
    it('should include both auth and app routes', () => {
      expect(ROUTES.SPLASH).toBe(AUTH_ROUTES.SPLASH);
      expect(ROUTES.ROUTE_HOME).toBe(APP_ROUTES.ROUTE_HOME);
    });
  });

  describe('isAuthRoute', () => {
    it('should return true for auth routes', () => {
      expect(isAuthRoute('/splash')).toBe(true);
      expect(isAuthRoute('/login')).toBe(true);
      expect(isAuthRoute('/forgot-password')).toBe(true);
      expect(isAuthRoute('/device-registration')).toBe(true);
      expect(isAuthRoute('/biometric-setup')).toBe(true);
    });

    it('should return false for non-auth routes', () => {
      expect(isAuthRoute('/route')).toBe(false);
      expect(isAuthRoute('/delivery')).toBe(false);
      expect(isAuthRoute('/cash')).toBe(false);
      expect(isAuthRoute('/profile')).toBe(false);
      expect(isAuthRoute('/pre-shift')).toBe(false);
      expect(isAuthRoute('/unknown')).toBe(false);
    });
  });

  describe('constants', () => {
    it('DEFAULT_POST_AUTH_ROUTE should point to route home', () => {
      expect(DEFAULT_POST_AUTH_ROUTE).toBe(APP_ROUTES.ROUTE_HOME);
    });

    it('DEFAULT_AUTH_ROUTE should point to login', () => {
      expect(DEFAULT_AUTH_ROUTE).toBe(AUTH_ROUTES.LOGIN);
    });
  });
});
