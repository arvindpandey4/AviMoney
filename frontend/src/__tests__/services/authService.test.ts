/**
 * Phase 5 — authService
 * Tests Google OAuth authentication API calls.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { googleAuth } from '../../services/authService';

const mockApi = api as jest.Mocked<typeof api>;

describe('authService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('googleAuth', () => {
    it('sends idToken to backend and returns token and user', async () => {
      const mockResponse = {
        token: 'jwt-token-123',
        user: {
          id: 'u1',
          email: 'user@example.com',
          name: 'Test User',
          googleId: 'g123',
        },
      };

      mockApi.post.mockResolvedValue({ data: mockResponse });

      const result = await googleAuth('google-id-token');

      expect(mockApi.post).toHaveBeenCalledWith('/auth/google', { idToken: 'google-id-token' });
      expect(result).toEqual(mockResponse);
    });

    it('throws error when authentication fails', async () => {
      mockApi.post.mockRejectedValue(new Error('Invalid token'));

      await expect(googleAuth('invalid-token')).rejects.toThrow('Invalid token');
    });

    it('throws error when backend returns error', async () => {
      mockApi.post.mockRejectedValue(new Error('Server error'));

      await expect(googleAuth('valid-token')).rejects.toThrow('Server error');
    });
  });
});
