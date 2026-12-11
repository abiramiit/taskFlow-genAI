import api from './api';

export async function generateBreakdown(payload) {
  const { data } = await api.post('/ai/breakdown', payload);
  return data;
}

export async function recommendPriority(payload) {
  const { data } = await api.post('/ai/priority', payload);
  return data;
}

export async function generateDescription(payload) {
  const { data } = await api.post('/ai/description', payload);
  return data;
}

export async function sendAssistantMessage(payload) {
  const { data } = await api.post('/ai/chat', payload);
  return data;
}
