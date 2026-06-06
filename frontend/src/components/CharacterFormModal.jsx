import { useState, useEffect, useCallback } from 'react';
import AvatarUploader from './AvatarUploader';

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export default function CharacterFormModal({ isOpen, onClose, onSave, models, character }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    system_prompt: '',
    avatar_path: '',
    model_id: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (character) {
        setForm({
          name: character.name || '',
          description: character.description || '',
          system_prompt: character.system_prompt || '',
          avatar_path: character.avatar_path || '',
          model_id: character.model_id?.toString() || '',
        });
      } else {
        setForm({
          name: '',
          description: '',
          system_prompt: '',
          avatar_path: '',
          model_id: models?.[0]?.id?.toString() || '',
        });
      }
      setErrors({});
    }
  }, [isOpen, character, models]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Karakter adı gerekli';
    if (!form.system_prompt.trim()) errs.system_prompt = 'System prompt gerekli';
    if (!form.model_id) errs.model_id = 'Model seçimi gerekli';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      model_id: parseInt(form.model_id),
    });
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="modal-content w-full max-w-lg mx-4 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-700/50">
          <h2 className="text-base font-semibold text-dark-100">
            {character ? 'Karakter Düzenle' : 'Yeni Karakter Oluştur'}
          </h2>
          <button
            onClick={onClose}
            className="btn-ghost p-2 rounded-lg"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Avatar */}
          <div className="flex justify-center">
            <AvatarUploader
              currentAvatar={form.avatar_path}
              onAvatarChange={(path) => updateField('avatar_path', path)}
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-1.5">
              Karakter Adı <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Örn: Asistan, Yazar, Kodlayıcı..."
              className={`input-premium ${errors.name ? 'border-red-500/50' : ''}`}
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-1.5">
              Açıklama
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Kısa bir açıklama"
              className="input-premium"
            />
          </div>

          {/* System Prompt */}
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-1.5">
              System Prompt <span className="text-red-400">*</span>
            </label>
            <textarea
              value={form.system_prompt}
              onChange={(e) => updateField('system_prompt', e.target.value)}
              placeholder="Karakterin davranışını ve kişiliğini tanımlayın..."
              rows={6}
              className={`textarea-premium ${errors.system_prompt ? 'border-red-500/50' : ''}`}
            />
            {errors.system_prompt && <p className="text-xs text-red-400 mt-1">{errors.system_prompt}</p>}
          </div>

          {/* Model Selection */}
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-1.5">
              Model Seçimi <span className="text-red-400">*</span>
            </label>
            <select
              value={form.model_id}
              onChange={(e) => updateField('model_id', e.target.value)}
              className={`input-premium appearance-none cursor-pointer ${errors.model_id ? 'border-red-500/50' : ''}`}
            >
              <option value="" className="bg-dark-800">Model seçin...</option>
              {(models || []).map(m => (
                <option key={m.id} value={m.id} className="bg-dark-800">
                  {m.name} {m.is_active ? '(Aktif)' : ''}
                </option>
              ))}
            </select>
            {errors.model_id && <p className="text-xs text-red-400 mt-1">{errors.model_id}</p>}
            {(!models || models.length === 0) && (
              <p className="text-xs text-amber-400 mt-1">
                Önce Ayarlar'dan bir model eklemelisiniz
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">
              {character ? 'Güncelle' : 'Oluştur'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              İptal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
