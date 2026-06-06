import client from './client';

export async function getChats(characterId) {
  const params = characterId ? { character_id: characterId } : {};
  const response = await client.get('/api/chats', { params });
  return response.data;
}

export async function createChat(data) {
  const response = await client.post('/api/chats', data);
  return response.data;
}

export async function getChatMessages(chatId) {
  const response = await client.get(`/api/chats/${chatId}/messages`);
  return response.data;
}

export async function deleteChat(chatId) {
  const response = await client.delete(`/api/chats/${chatId}`);
  return response.data;
}

export async function sendMessage(data) {
  const response = await client.post('/api/chat/send', data);
  return response.data;
}

export async function sendMessageStream(data, onToken, onError) {
  try {
    const response = await fetch('http://127.0.0.1:8001/api/chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Akış başlatılamadı');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      
      // Keep the last partial line in the buffer
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        const content = trimmed.slice(6);
        if (content === '[DONE]') return;

        try {
          const parsed = JSON.parse(content);
          if (parsed.token) {
            onToken(parsed.token);
          } else if (parsed.error) {
            onError(parsed.error);
          }
        } catch (e) {
          // It might be a partial JSON, but split('\n') usually handles SSE lines well
          console.error('Failed to parse SSE data:', e, content);
        }
      }
    }
  } catch (err) {
    onError(err.message);
  }
}
