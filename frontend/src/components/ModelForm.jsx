import { useState, useEffect } from 'react';

export default function ModelForm({ onSave, onCancel, model }) {
  const [form, setForm] = useState({
    name: '',
    file_path: '',
    description: '',
    context_length: 4096,
    gpu_layers: 0,
    temperature: 0.7,
    chat_format: 'chatml',
    is_active: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (model) {
      setForm({
        name: model.name || '',
        file_path: model.file_path || '',
        description: model.description || '',
        context_length: model.context_length ?? 4096,
        gpu_layers: model.gpu_layers ?? 0,
        temperature: model.temperature ?? 0.7,
        chat_format: model.chat_format || 'chatml',
        is_active: model.is_active ?? true,
      });
    }
  }, [model]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Model adı gerekli';
    if (!form.file_path.trim()) errs.file_path = 'Dosya yolu gerekli';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      context_length: parseInt(form.context_length) || 4096,
      gpu_layers: parseInt(form.gpu_layers) || 0,
      temperature: parseFloat(form.temperature) || 0.7,
    });
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Model Name */}
      <div>
        <label className="block text-xs font-medium text-dark-300 mb-1.5">
          Model Adı <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="Örn: Llama 3.2 7B"
          className={`input-premium ${errors.name ? 'border-red-500/50 focus:border-red-500/50' : ''}`}
        />
        {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
      </div>

      {/* File Path */}
      <div>
        <label className="block text-xs font-medium text-dark-300 mb-1.5">
          GGUF Dosya Yolu <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <input
            type="text"
            value={form.file_path}
            onChange={(e) => updateField('file_path', e.target.value)}
            placeholder="C:\models\model.gguf"
            className={`input-premium pl-10 ${errors.file_path ? 'border-red-500/50 focus:border-red-500/50' : ''}`}
          />
        </div>
        {errors.file_path && <p className="text-xs text-red-400 mt-1">{errors.file_path}</p>}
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
          placeholder="Model hakkında kısa açıklama"
          className="input-premium"
        />
      </div>

      {/* Two columns: Context Length + GPU Layers */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-dark-300 mb-1.5">
            Context Length
          </label>
          <input
            type="number"
            value={form.context_length}
            onChange={(e) => updateField('context_length', e.target.value)}
            min={512}
            max={131072}
            className="input-premium"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-dark-300 mb-1.5">
            GPU Layers
          </label>
          <input
            type="number"
            value={form.gpu_layers}
            onChange={(e) => updateField('gpu_layers', e.target.value)}
            min={0}
            max={100}
            className="input-premium"
          />
        </div>
      </div>

      {/* Temperature */}
      <div>
        <label className="block text-xs font-medium text-dark-300 mb-1.5">
          Temperature: <span className="text-accent-light">{form.temperature}</span>
        </label>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={form.temperature}
          onChange={(e) => updateField('temperature', e.target.value)}
          className="w-full h-1.5 bg-dark-700 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent
                     [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-accent/30
                     [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform
                     [&::-webkit-slider-thumb]:hover:scale-110"
        />
        <div className="flex justify-between text-[10px] text-dark-500 mt-1">
          <span>Kesin</span>
          <span>Yaratıcı</span>
        </div>
      </div>

      {/* Chat Format */}
      <div>
        <label className="block text-xs font-medium text-dark-300 mb-1.5">
          Chat Format
        </label>
        <input
          type="text"
          value={form.chat_format}
          onChange={(e) => updateField('chat_format', e.target.value)}
          placeholder="chatml"
          className="input-premium"
        />
      </div>

      {/* Active Toggle */}
      <div className="flex items-center justify-between py-1">
        <label className="text-sm text-dark-200">Aktif</label>
        <button
          type="button"
          onClick={() => updateField('is_active', !form.is_active)}
          className="toggle-switch"
          data-checked={form.is_active.toString()}
        >
          <span className="toggle-knob" />
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">
          {model ? 'Güncelle' : 'Kaydet'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          İptal
        </button>
      </div>
    </form>
  );
}
