import client from './client';

export async function getCharacters() {
  const response = await client.get('/api/characters');
  return response.data;
}

export async function createCharacter(data) {
  const response = await client.post('/api/characters', data);
  return response.data;
}

export async function updateCharacter(id, data) {
  const response = await client.put(`/api/characters/${id}`, data);
  return response.data;
}

export async function deleteCharacter(id) {
  const response = await client.delete(`/api/characters/${id}`);
  return response.data;
}
