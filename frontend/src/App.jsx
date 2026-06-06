import { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import CharacterFormModal from './components/CharacterFormModal';
import SettingsModal from './components/SettingsModal';
import { getCharacters, createCharacter, updateCharacter, deleteCharacter } from './api/characters';
import { getChats, createChat, getChatMessages, deleteChat, sendMessage, sendMessageStream } from './api/chats';
import { getModels } from './api/models';

/* ─── Toast Notification ─── */
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`
      fixed top-4 right-4 z-[100] animate-slide-up
      px-4 py-3 rounded-xl text-sm font-medium shadow-xl
      ${type === 'error'
        ? 'bg-red-500/10 border border-red-500/20 text-red-400 backdrop-blur-lg'
        : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 backdrop-blur-lg'
      }
    `}>
      <div className="flex items-center gap-2">
        {type === 'error' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        )}
        <span>{message}</span>
        <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function App() {
  /* ─── State ─── */
  const [characters, setCharacters] = useState([]);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [models, setModels] = useState([]);
  const [activeCharacterId, setActiveCharacterId] = useState(null);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modals
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  // Sidebar width state
  const [sidebarWidth, setSidebarWidth] = useState(300);

  // Toast
  const [toast, setToast] = useState(null);

  // Ref to prevent message fetch collision during auto-chat creation
  const skipFetchForChatId = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  /* ─── Fetch characters on mount ─── */
  useEffect(() => {
    fetchCharacters();
    fetchModels();
  }, []);

  const fetchCharacters = async () => {
    try {
      const data = await getCharacters();
      setCharacters(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || 'Karakterler yüklenemedi', 'error');
    }
  };

  const fetchModels = async () => {
    try {
      const data = await getModels();
      setModels(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch models:', err);
    }
  };

  /* ─── Fetch chats when character selected ─── */
  useEffect(() => {
    if (activeCharacterId) {
      fetchChats(activeCharacterId);
    } else {
      setChats([]);
      setActiveChatId(null);
      setMessages([]);
    }
  }, [activeCharacterId]);

  const fetchChats = async (characterId) => {
    try {
      const data = await getChats(characterId);
      setChats(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('Sohbetler yüklenemedi', 'error');
    }
  };

  /* ─── Fetch messages when chat selected ─── */
  useEffect(() => {
    if (activeChatId) {
      if (skipFetchForChatId.current === activeChatId) {
        skipFetchForChatId.current = null;
        return;
      }
      fetchMessages(activeChatId);
    } else {
      setMessages([]);
    }
  }, [activeChatId]);

  const fetchMessages = async (chatId) => {
    try {
      const data = await getChatMessages(chatId);
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('Mesajlar yüklenemedi', 'error');
    }
  };

  /* ─── Character selection ─── */
  const handleSelectCharacter = useCallback((charId) => {
    setActiveCharacterId(charId);
    setActiveChatId(null);
    setMessages([]);
  }, []);

  /* ─── Chat selection ─── */
  const handleSelectChat = useCallback((chatId) => {
    setActiveChatId(chatId);
  }, []);

  /* ─── New chat ─── */
  const handleNewChat = useCallback(async () => {
    if (!activeCharacterId) return;
    try {
      const newChat = await createChat({
        character_id: activeCharacterId,
        title: 'Yeni Sohbet',
      });
      await fetchChats(activeCharacterId);
      setActiveChatId(newChat.id);
      setMessages([]);
    } catch (err) {
      showToast('Sohbet oluşturulamadı', 'error');
    }
  }, [activeCharacterId, showToast]);

  /* ─── Delete chat ─── */
  const handleDeleteChat = useCallback(async (chatId) => {
    try {
      await deleteChat(chatId);
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
      if (activeCharacterId) {
        await fetchChats(activeCharacterId);
      }
    } catch (err) {
      showToast('Sohbet silinemedi', 'error');
    }
  }, [activeChatId, activeCharacterId, showToast]);

  /* ─── Send message ─── */
  const handleSendMessage = useCallback(async (content) => {
    if (!activeCharacterId) return;

    let currentChatId = activeChatId;

    // Auto-create chat if none selected
    if (!currentChatId) {
      try {
        const newChat = await createChat({
          character_id: activeCharacterId,
          title: content.slice(0, 30) + (content.length > 30 ? '...' : ''),
        });
        currentChatId = newChat.id;
        skipFetchForChatId.current = currentChatId;
        setActiveChatId(currentChatId);
        // Refresh sidebar list
        fetchChats(activeCharacterId);
      } catch (err) {
        showToast('Sohbet başlatılamadı', 'error');
        return;
      }
    }

    // Add user message optimistically
    const userMsg = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };
    
    // Add an empty assistant message to be filled by the stream
    const assistantMsgId = `temp-assistant-${Date.now()}`;
    const initialAssistantMsg = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg, initialAssistantMsg]);
    setIsLoading(true);

    try {
      await sendMessageStream(
        { chat_id: currentChatId, content },
        (token) => {
          setIsLoading(false); // Hide global loading dots as soon as stream starts
          // Update assistant message token by token
          setMessages(prev => prev.map(msg => 
            msg.id === assistantMsgId 
              ? { ...msg, content: msg.content + token }
              : msg
          ));
        },
        (error) => {
          showToast(error || 'Akış sırasında bir hata oluştu', 'error');
          setIsLoading(false);
        }
      );
    } catch (err) {
      showToast(err.message || 'Mesaj gönderilemedi', 'error');
      // Remove optimistic messages on total failure
      setMessages(prev => prev.filter(m => m.id !== userMsg.id && m.id !== assistantMsgId));
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId, activeCharacterId, showToast]);

  /* ─── Character CRUD ─── */
  const handleNewCharacter = useCallback(() => {
    setEditingCharacter(null);
    fetchModels(); // refresh models list
    setShowCharacterModal(true);
  }, []);

  const handleEditCharacter = useCallback((char) => {
    setEditingCharacter(char);
    fetchModels();
    setShowCharacterModal(true);
  }, []);

  const handleDeleteCharacter = useCallback(async (charId) => {
    if (!window.confirm('Bu karakteri ve tüm sohbetlerini silmek istediğinize emin misiniz?')) return;
    try {
      await deleteCharacter(charId);
      showToast('Karakter silindi');
      if (activeCharacterId === charId) {
        setActiveCharacterId(null);
        setActiveChatId(null);
        setMessages([]);
      }
      await fetchCharacters();
    } catch (err) {
      showToast(err.message || 'Karakter silinemedi', 'error');
    }
  }, [activeCharacterId, showToast]);

  const handleSaveCharacter = useCallback(async (formData) => {
    try {
      if (editingCharacter) {
        await updateCharacter(editingCharacter.id, formData);
        showToast('Karakter güncellendi');
      } else {
        await createCharacter(formData);
        showToast('Karakter oluşturuldu');
      }
      setShowCharacterModal(false);
      setEditingCharacter(null);
      await fetchCharacters();
    } catch (err) {
      showToast(err.message || 'Karakter kaydedilemedi', 'error');
    }
  }, [editingCharacter, showToast]);

  /* ─── Settings ─── */
  const handleOpenSettings = useCallback(() => {
    setShowSettings(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setShowSettings(false);
    fetchModels(); // Refresh models after settings change
  }, []);

  /* ─── Sidebar Resize ─── */
  const handleSidebarResize = useCallback((newWidth) => {
    if (newWidth >= 260 && newWidth <= 600) {
      setSidebarWidth(newWidth);
    }
  }, []);

  /* ─── Active character object ─── */
  const activeCharacter = characters.find(c => c.id === activeCharacterId) || null;

  return (
    <div className="flex h-screen overflow-hidden bg-dark-950">
      {/* Sidebar */}
      <Sidebar
        width={sidebarWidth}
        onResize={handleSidebarResize}
        characters={characters}
        chats={chats}
        activeCharacterId={activeCharacterId}
        activeChatId={activeChatId}
        onSelectCharacter={handleSelectCharacter}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onNewCharacter={handleNewCharacter}
        onEditCharacter={handleEditCharacter}
        onDeleteCharacter={handleDeleteCharacter}
        onOpenSettings={handleOpenSettings}
        onDeleteChat={handleDeleteChat}
      />

      {/* Main Chat Area */}
      <ChatWindow
        character={activeCharacter}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />

      {/* Character Form Modal */}
      <CharacterFormModal
        isOpen={showCharacterModal}
        onClose={() => { setShowCharacterModal(false); setEditingCharacter(null); }}
        onSave={handleSaveCharacter}
        models={models}
        character={editingCharacter}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={handleCloseSettings}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
