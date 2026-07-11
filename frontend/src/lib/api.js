import axios from 'axios';

const apiBaseUrl =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '');

if (!apiBaseUrl) {
  throw new Error('Missing VITE_API_URL. Set it to your deployed backend URL.');
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000
});

export const fetchLanguages = async () => {
  const { data } = await api.get('/api/languages');
  return data.languages;
};

export const executeCode = async ({ language, code, stdin, socketId }) => {
  const { data } = await api.post('/api/execute', {
    language,
    code,
    stdin,
    socketId
  });
  return data;
};
