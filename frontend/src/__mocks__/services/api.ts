/**
 * Manual mock for the api axios instance.
 * All service tests that mock '../../services/api' will use this.
 */
const api = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
};

export default api;
