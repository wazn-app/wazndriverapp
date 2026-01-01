## 3. Integration Tests (Mock)

Since backend might be pending, mock the API calls in `src/services/api/authApi.ts`:

```typescript
export const login = async (creds: LoginCredentials) => {
  await delay(1000);
  if (creds.email === 'test@wazn.app') {
    return { token: 'mock-jwt', user: { id: 1, name: 'Ahmed' } };
  }
  throw new Error('Invalid credentials');
};