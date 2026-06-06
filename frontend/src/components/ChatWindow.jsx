import { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble';

/* ─── Icons ─── */
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const SparklesIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-dark-500">
    <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
  </svg>
);

function LoadingDots() {
  return (
    <div className="flex items-end gap-2.5 mb-4 justify-start animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
        </svg>
      </div>
      <div className="message-assistant px-5 py-4 rounded-2xl">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-dark-400 loading-dot animate-dot-pulse" />
          <div className="w-2 h-2 rounded-full bg-dark-400 loading-dot animate-dot-pulse" />
          <div className="w-2 h-2 rounded-full bg-dark-400 loading-dot animate-dot-pulse" />
        </div>
      </div>
    </div>
  );
}

function CharacterHeader({ character }) {
  const colors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-amber-500',
    'from-pink-500 to-rose-500',
  ];
  const colorIndex = character.name ? character.name.charCodeAt(0) % colors.length : 0;

  return (
    <div className="glass border-b border-dark-700/50 px-6 py-3 flex items-center gap-3 flex-shrink-0">
      {character.avatar_path ? (
        <img
          src={`http://localhost:8001${character.avatar_path}`}
          alt={character.name}
          className="w-9 h-9 rounded-full object-cover shadow-md"
        />
      ) : (
        <div className={`w-9 h-9 bg-gradient-to-br ${colors[colorIndex]} rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-md`}>
          {character.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-dark-100 truncate">{character.name}</h2>
        {character.description && (
          <p className="text-xs text-dark-400 truncate">{character.description}</p>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-dark-400">Çevrimiçi</span>
      </div>
    </div>
  );
}

export default function ChatWindow({ character, messages, onSendMessage, isLoading }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading || !character) return;
    onSendMessage(text);
    setInput('');
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [input, isLoading, character, onSendMessage]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Empty state
  if (!character) {
    return (
      <div className="flex-1 flex items-center justify-center bg-dark-950">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-2xl bg-dark-800/50 border border-dark-700/30 flex items-center justify-center mx-auto mb-5">
            <SparklesIcon />
          </div>
          <h2 className="text-lg font-semibold text-dark-200 mb-2">
            LocalPersona AI
          </h2>
          <p className="text-dark-400 text-sm max-w-xs mx-auto leading-relaxed">
            Bir karakter seçin veya yeni bir karakter oluşturun
          </p>
          <div className="flex items-center justify-center gap-3 mt-6">
            <div className="w-8 h-px bg-dark-700" />
            <span className="text-[11px] text-dark-500 uppercase tracking-widest">Başlamak için</span>
            <div className="w-8 h-px bg-dark-700" />
          </div>
          <div className="mt-4 flex flex-col gap-2 text-xs text-dark-400">
            <p>← Sol panelden bir karakter seçin</p>
            <p>veya yeni bir karakter oluşturun</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-dark-950 min-w-0">
      {/* Header */}
      <CharacterHeader character={character} />

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 min-h-0">
        {messages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-full animate-fade-in">
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                {character.avatar_path ? (
                  <img
                    src={`http://localhost:8001${character.avatar_path}`}
                    alt={character.name}
                    className="w-64 h-64 rounded-[40px] object-cover shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-[12px] ring-dark-800/50 transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className={`w-64 h-64 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-[40px] flex items-center justify-center text-white text-7xl font-black shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-[12px] ring-dark-800/50 transition-transform duration-500 hover:scale-105`}>
                    {character.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                )}
              </div>
              <p className="text-dark-200 text-lg font-semibold mb-1">
                {character.name} ile sohbet başlatın
              </p>
              {character.description && (
                <p className="text-dark-400 text-sm mb-4 italic max-w-md mx-auto">
                  "{character.description}"
                </p>
              )}
              <p className="text-dark-500 text-sm">
                Mesajınızı yazın ve Enter'a basın
              </p>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <MessageBubble
            key={msg.id || idx}
            message={msg}
            characterAvatar={character.avatar_path}
            characterName={character.name}
          />
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 px-4 pb-4 pt-2">
        <div className="glass rounded-2xl px-4 py-3 flex items-end gap-3 max-w-4xl mx-auto">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mesajınızı yazın..."
            disabled={!character || isLoading}
            rows={1}
            className="flex-1 bg-transparent text-dark-100 placeholder-dark-500 text-sm
                       resize-none outline-none leading-normal max-h-[120px]
                       py-1.5 self-center
                       disabled:opacity-40 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || !character}
            className="flex-shrink-0 w-9 h-9 rounded-xl bg-accent hover:bg-accent-dark
                       flex items-center justify-center text-white
                       transition-all duration-200 ease-out
                       hover:shadow-lg hover:shadow-accent/20
                       active:scale-95
                       disabled:opacity-30 disabled:cursor-not-allowed
                       disabled:hover:shadow-none disabled:active:scale-100"
          >
            <SendIcon />
          </button>
        </div>
        <p className="text-[10px] text-dark-600 text-center mt-2">
          Shift+Enter ile yeni satır ekleyin
        </p>
      </div>
    </div>
  );
}
