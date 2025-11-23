import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function recordConsent(
  consentType: 'essential' | 'analytics' | 'marketing' | 'profiling',
  granted: boolean,
) {
  try {
    const response = await axios.post(
      `${API_URL}/v1/consent`,
      { consentType, granted },
      { withCredentials: true },
    );
    return response.data;
  } catch (error) {
    console.error('Failed to record consent:', error);
    throw error;
  }
}

export async function getMyConsents(token: string) {
  try {
    const response = await axios.get(`${API_URL}/v1/consent/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch consents:', error);
    throw error;
  }
}
