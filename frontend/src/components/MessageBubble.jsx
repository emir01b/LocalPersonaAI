import { useMemo } from 'react';

function formatTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function renderContent(text, isAssistant) {
  if (!text) {
    if (isAssistant) {
      return (
        <div className="flex items-center gap-1.5 py-1">
          <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-pulse" />
          <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-pulse delay-75" />
          <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-pulse delay-150" />
        </div>
      );
    }
    return null;
  }

  // Split by code blocks
  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, i) => {
    // Code block
    if (part.startsWith('```') && part.endsWith('```')) {
      const content = part.slice(3, -3);
      const firstNewline = content.indexOf('\n');
      const code = firstNewline > -1 ? content.slice(firstNewline + 1) : content;
      return (
        <pre key={i} className="bg-dark-900/80 border border-dark-700/50 rounded-lg p-3 my-2 overflow-x-auto text-sm">
          <code className="text-dark-200">{code}</code>
        </pre>
      );
    }

    // Inline code
    const inlineParts = part.split(/(`[^`]+`)/g);
    return (
      <span key={i}>
        {inlineParts.map((inline, j) => {
          if (inline.startsWith('`') && inline.endsWith('`')) {
            return (
              <code key={j} className="bg-dark-800/60 text-accent-light px-1.5 py-0.5 rounded text-sm">
                {inline.slice(1, -1)}
              </code>
            );
          }
          // Handle line breaks
          return inline.split('\n').map((line, k, arr) => (
            <span key={`${j}-${k}`}>
              {line}
              {k < arr.length - 1 && <br />}
            </span>
          ));
        })}
      </span>
    );
  });
}

function CharacterAvatarSmall({ name, avatarPath }) {
  const colors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-amber-500',
    'from-pink-500 to-rose-500',
  ];

  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;

  if (avatarPath) {
    return (
      <img
        src={`http://localhost:8001${avatarPath}`}
        alt={name}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0 shadow-md"
      />
    );
  }

  const initials = name
    ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div
      className={`w-8 h-8 bg-gradient-to-br ${colors[colorIndex]} rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold text-white shadow-md`}
    >
      {initials}
    </div>
  );
}

export default function MessageBubble({ message, characterAvatar, characterName }) {
  const isUser = message.role === 'user';

  const animationClass = useMemo(() => {
    return isUser ? 'animate-slide-right' : 'animate-slide-left';
  }, [isUser]);

  return (
    <div
      className={`flex items-end gap-2.5 mb-4 ${isUser ? 'justify-end' : 'justify-start'} ${animationClass}`}
    >
      {/* Assistant avatar */}
      {!isUser && (
        <CharacterAvatarSmall name={characterName} avatarPath={characterAvatar} />
      )}

      <div className={`max-w-[75%] ${isUser ? 'order-1' : ''}`}>
        {/* Name label for assistant */}
        {!isUser && characterName && (
          <p className="text-[11px] text-dark-400 mb-1 ml-1 font-medium">
            {characterName}
          </p>
        )}

        {/* Bubble */}
        <div
          className={`
            px-4 py-3 text-sm leading-relaxed
            ${isUser ? 'message-user' : 'message-assistant'}
          `}
        >
          <div className="message-content">
            {renderContent(message.content, !isUser)}
          </div>
        </div>

        {/* Timestamp */}
        <p className={`text-[10px] text-dark-500 mt-1 ${isUser ? 'text-right mr-1' : 'ml-1'}`}>
          {formatTime(message.created_at || message.timestamp)}
        </p>
      </div>
    </div>
  );
}
