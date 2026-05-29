import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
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
