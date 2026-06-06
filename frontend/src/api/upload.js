import client from './client';

export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await client.post('/api/upload/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}
