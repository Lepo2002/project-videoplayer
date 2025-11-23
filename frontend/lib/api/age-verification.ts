import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function initiateAgeVerification(token: string) {
  const response = await axios.post(
    `${API_URL}/v1/age-verification/init`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data;
}

export async function getAgeVerificationStatus(token: string) {
  const response = await axios.get(`${API_URL}/v1/age-verification/status`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}
