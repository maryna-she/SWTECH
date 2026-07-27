import type { BackendUser, LoginRequest, AuthResponse, User } from '../types';
import { API } from './apiClient';

export const login = (data: LoginRequest): Promise<AuthResponse> =>
  API.post('/auth/login', data).then((res) => res.data as AuthResponse);

const toUser = (user: BackendUser): User => ({
  id: user.id,
  email: user.email,
  name: [user.firstName, user.lastName].filter(Boolean).join(' '),
  role: user.role,
  avatarUrl: user.avatarUrl ?? null,
});

// Saves the profile photo (data URL) on the server and returns the updated user.
export const setAvatar = (avatar: string): Promise<User> =>
  API.put('/auth/users/me/avatar', { avatar }).then((res) => toUser(res.data as BackendUser));

export const removeAvatar = (): Promise<User> =>
  API.delete('/auth/users/me/avatar').then((res) => toUser(res.data as BackendUser));

export const getCurrentUser = (): Promise<User> =>
  API.get('/auth/users/me').then((res) => toUser(res.data as BackendUser));

export interface UpdateProfileRequest {
  firstName: string;
  secondName: string;
  email: string;
}

export const updateProfile = (data: UpdateProfileRequest): Promise<User> =>
  API.put('/auth/users/me', data).then((res) => toUser(res.data as BackendUser));

export const changePassword = (currentPassword: string, newPassword: string): Promise<void> =>
  API.post('/auth/users/me/password', { currentPassword, newPassword }).then(() => undefined);

export const loginWithProfile = async (data: LoginRequest) => {
  const auth = await login(data);
  localStorage.setItem('token', auth.token);
  const user = await getCurrentUser();
  return { token: auth.token, user };
};

export const logout = (): Promise<void> =>
  API.post('/auth/logout').then(() => undefined);

export const deleteAccount = (userId: string, password: string): Promise<void> =>
  API.delete(`/auth/users/${userId}`, { data: { password } }).then(() => undefined);

