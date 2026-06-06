import { useState, useMemo, useEffect, useCallback, useRef } from 'react';

/* ─── SVG Icons ─── */
const PlusIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const ChatIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const TrashIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const EditIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

function LargeAvatar({ character, isActive }) {
  const colors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-amber-500',
    'from-pink-500 to-rose-500',
    'from-indigo-500 to-blue-500',
  ];

  const colorIndex = character.name
    ? character.name.charCodeAt(0) % colors.length
    : 0;

  if (character.avatar_path) {
    return (
      <div className={`relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg transition-transform duration-300 ${isActive ? 'ring-2 ring-accent ring-offset-2 ring-offset-dark-950 scale-95' : 'group-hover:scale-105'}`}>
        <img
          src={`http://localhost:8001${character.avatar_path}`}
          alt={character.name}
          className="w-full h-full object-cover"
        />
        {isActive && <div className="absolute inset-0 bg-accent/20" />}
      </div>
    );
  }

  const initials = character.name
    ? character.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div
      className={`w-full aspect-square bg-gradient-to-br ${colors[colorIndex]} rounded-2xl flex items-center justify-center font-bold text-white shadow-lg transition-transform duration-300 ${isActive ? 'ring-2 ring-accent ring-offset-2 ring-offset-dark-950 scale-95' : 'group-hover:scale-105'}`}
      style={{ fontSize: '1.5rem' }}
    >
      {initials}
    </div>
  );
}

export default function Sidebar({
  width,
  onResize,
  characters,
  chats,
  activeCharacterId,
  activeChatId,
  onSelectCharacter,
  onSelectChat,
  onNewChat,
  onNewCharacter,
  onEditCharacter,
  onDeleteCharacter,
  onOpenSettings,
  onDeleteChat,
}) {
  const [hoveredChat, setHoveredChat] = useState(null);
  const [hoveredChar, setHoveredChar] = useState(null);
  const isResizing = useRef(false);

  const startResizing = useCallback((e) => {
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
  }, []);

  const stopResizing = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'default';
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (isResizing.current) {
      onResize(e.clientX);
    }
  }, [onResize]);

  return (
    <aside 
      className="relative flex flex-col glass-strong border-r border-dark-700/50 flex-shrink-0"
      style={{ width: `${width}px` }}
    >
      {/* Resize Handle */}
      <div
        onMouseDown={startResizing}
        className="absolute right-0 top-0 w-1 h-full cursor-col-resize hover:bg-accent/30 transition-colors z-50"
      />

      {/* ─── Logo ─── */}
      <div className="px-5 pt-5 pb-4">
        <h1 className="text-xl font-bold text-gradient tracking-tight">
          LocalPersona AI
        </h1>
      </div>

      {/* ─── New Chat Button ─── */}
      <div className="px-4 pb-3">
        <button
          onClick={onNewChat}
          disabled={!activeCharacterId}
          className="btn-primary w-full text-sm py-2.5"
        >
          <PlusIcon />
          Yeni Sohbet
        </button>
      </div>

      <div className="h-px bg-dark-700/50 mx-4" />

      {/* ─── Characters Section (Grid Layout) ─── */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-dark-400 uppercase tracking-wider">
          Karakterler
        </h2>
        <button
          onClick={onNewCharacter}
          className="text-dark-400 hover:text-accent transition-colors p-1 rounded-lg hover:bg-dark-700/50"
        >
          <PlusIcon size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 min-h-0 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3 pb-4">
          {characters.map((char) => {
            const isActive = char.id === activeCharacterId;
            return (
              <div
                key={char.id}
                className="relative group"
                onMouseEnter={() => setHoveredChar(char.id)}
                onMouseLeave={() => setHoveredChar(null)}
              >
                <button
                  onClick={() => onSelectCharacter(char.id)}
                  className="w-full flex flex-col items-center gap-2 group"
                >
                  <LargeAvatar character={char} isActive={isActive} />
                  <span className={`text-[11px] font-medium truncate w-full text-center transition-colors ${isActive ? 'text-accent' : 'text-dark-300 group-hover:text-dark-100'}`}>
                    {char.name}
                  </span>
                </button>

                {/* Edit/Delete Overlay */}
                {hoveredChar === char.id && (
                  <div className="absolute top-1 right-1 flex flex-col gap-1 z-10 animate-fade-in">
                    <button
                      onClick={(e) => { e.stopPropagation(); onEditCharacter(char); }}
                      className="p-1.5 rounded-lg bg-dark-900/80 text-dark-200 hover:text-accent backdrop-blur-md shadow-lg transition-all"
                    >
                      <EditIcon size={12} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteCharacter(char.id); }}
                      className="p-1.5 rounded-lg bg-dark-900/80 text-dark-200 hover:text-red-400 backdrop-blur-md shadow-lg transition-all"
                    >
                      <TrashIcon size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ─── Chat History Section ─── */}
        {activeCharacterId && (
          <div className="mt-2">
            <div className="h-px bg-dark-700/50 mb-4" />
            <h2 className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2">
              Sohbetler
            </h2>
            <div className="space-y-1 pb-4">
              {chats.length === 0 && (
                <p className="text-dark-500 text-[11px] py-2">Henüz sohbet yok</p>
              )}
              {chats.map((chat) => {
                const isActive = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    className="relative group"
                    onMouseEnter={() => setHoveredChat(chat.id)}
                    onMouseLeave={() => setHoveredChat(null)}
                  >
                    <button
                      onClick={() => onSelectChat(chat.id)}
                      className={`
                        w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all
                        ${isActive ? 'bg-dark-700/60 text-dark-100' : 'hover:bg-dark-700/30 text-dark-300'}
                      `}
                    >
                      <ChatIcon />
                      <span className="text-xs truncate flex-1">{chat.title || 'Yeni Sohbet'}</span>
                    </button>
                    {hoveredChat === chat.id && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-dark-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <TrashIcon size={12} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ─── Bottom Settings ─── */}
      <div className="border-t border-dark-700/50 p-3">
        <button
          onClick={onOpenSettings}
          className="btn-ghost w-full justify-start gap-3 py-2 px-3 hover:bg-dark-700/30"
        >
          <SettingsIcon />
          <span className="text-sm">Ayarlar</span>
        </button>
      </div>
    </aside>
  );
}
