import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function register(username: string, password: string, email?: string) {
  const response = await axios.post(`${API_URL}/v1/auth/register`, {
    username,
    password,
    email,
  });
  return response.data;
}

export async function login(username: string, password: string) {
  const response = await axios.post(`${API_URL}/v1/auth/login`, {
    username,
    password,
  });
  return response.data;
}

export async function refreshToken(refreshToken: string) {
  const response = await axios.post(`${API_URL}/v1/auth/refresh`, {
    refreshToken,
  });
  return response.data;
}
