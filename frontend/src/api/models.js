import client from './client';

export async function getModels() {
  const response = await client.get('/api/models');
  return response.data;
}

export async function createModel(data) {
  const response = await client.post('/api/models', data);
  return response.data;
}

export async function updateModel(id, data) {
  const response = await client.put(`/api/models/${id}`, data);
  return response.data;
}

export async function deleteModel(id) {
  const response = await client.delete(`/api/models/${id}`);
  return response.data;
}
