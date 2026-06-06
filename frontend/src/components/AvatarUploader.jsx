import { useState, useRef } from 'react';
import { uploadAvatar } from '../api/upload';

const UploadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const UserIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-dark-500">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export default function AvatarUploader({ currentAvatar, onAvatarChange }) {
  const [preview, setPreview] = useState(
    currentAvatar ? `http://localhost:8001${currentAvatar}` : null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;

    // Show local preview immediately
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    // Upload
    setIsUploading(true);
    try {
      const result = await uploadAvatar(file);
      const avatarPath = result.path || result.avatar_path || result.url;
      onAvatarChange(avatarPath);
    } catch (error) {
      console.error('Avatar upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-[120px] h-[120px] rounded-full cursor-pointer
          overflow-hidden group transition-all duration-200
          ${isDragOver
            ? 'ring-2 ring-accent ring-offset-2 ring-offset-dark-800'
            : 'hover:ring-2 hover:ring-accent/30 hover:ring-offset-2 hover:ring-offset-dark-800'
          }
          ${isUploading ? 'opacity-60 pointer-events-none' : ''}
        `}
      >
        {/* Avatar or placeholder */}
        {preview ? (
          <img
            src={preview}
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-dark-700 border-2 border-dashed border-dark-500 rounded-full flex items-center justify-center">
            <UserIcon />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-dark-900/70 flex items-center justify-center
                        opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full">
          {isUploading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <UploadIcon />
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      <p className="text-xs text-dark-400">
        {isUploading ? 'Yükleniyor...' : 'Tıklayın veya sürükleyin'}
      </p>
    </div>
  );
}
