/**
 * Phase 1 — authStore
 * Tests login, logout, setUser, and initial state.
 */

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

import { useAuthStore } from '../../store/authStore';

const MOCK_USER = { id: 'user-1', email: 'test@example.com', name: 'Test User' };
const MOCK_TOKEN = 'jwt.token.here';

beforeEach(() => {
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false });
});

describe('authStore', () => {

  describe('initial state', () => {
    it('starts unauthenticated with null user and token', () => {
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
    });
  });

  describe('login', () => {
    it('sets token, user, and isAuthenticated to true', () => {
      useAuthStore.getState().login(MOCK_TOKEN, MOCK_USER);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.token).toBe(MOCK_TOKEN);
      expect(state.user).toEqual(MOCK_USER);
    });
  });

  describe('logout', () => {
    it('clears token, user, and sets isAuthenticated to false', () => {
      useAuthStore.getState().login(MOCK_TOKEN, MOCK_USER);
      useAuthStore.getState().logout();
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.token).toBeNull();
      expect(state.user).toBeNull();
    });
  });

  describe('setUser', () => {
    it('updates user without affecting token or isAuthenticated', () => {
      useAuthStore.getState().login(MOCK_TOKEN, MOCK_USER);
      const updatedUser = { ...MOCK_USER, name: 'Updated Name' };
      useAuthStore.getState().setUser(updatedUser);
      const state = useAuthStore.getState();
      expect(state.user?.name).toBe('Updated Name');
      expect(state.token).toBe(MOCK_TOKEN);
      expect(state.isAuthenticated).toBe(true);
    });
  });
});
