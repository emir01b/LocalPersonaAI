import { useState, useEffect, useCallback } from 'react';
import { getModels, createModel, updateModel, deleteModel } from '../api/models';
import ModelForm from './ModelForm';

/* ─── Icons ─── */
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const ServerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
    <line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" />
  </svg>
);

export default function SettingsModal({ isOpen, onClose }) {
  const [models, setModels] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingModel, setEditingModel] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState(null);

  const fetchModels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getModels();
      setModels(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchModels();
      setShowForm(false);
      setEditingModel(null);
      setDeleteConfirm(null);
    }
  }, [isOpen, fetchModels]);

  const handleSave = async (formData) => {
    try {
      if (editingModel) {
        await updateModel(editingModel.id, formData);
      } else {
        await createModel(formData);
      }
      setShowForm(false);
      setEditingModel(null);
      await fetchModels();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteModel(id);
      setDeleteConfirm(null);
      await fetchModels();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (model) => {
    setEditingModel(model);
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingModel(null);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingModel(null);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="modal-content w-full max-w-2xl mx-4 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-700/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <ServerIcon />
            </div>
            <div>
              <h2 className="text-base font-semibold text-dark-100">Ayarlar</h2>
              <p className="text-xs text-dark-400">GGUF Model Yönetimi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-2 rounded-lg"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 max-h-[65vh] overflow-y-auto">
          {/* Error */}
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
              {error}
            </div>
          )}

          {/* Model Form */}
          {showForm ? (
            <div className="animate-slide-up">
              <h3 className="text-sm font-medium text-dark-200 mb-4">
                {editingModel ? 'Model Düzenle' : 'Yeni Model Ekle'}
              </h3>
              <ModelForm
                model={editingModel}
                onSave={handleSave}
                onCancel={handleCancelForm}
              />
            </div>
          ) : (
            <>
              {/* Add Model Button */}
              <button
                onClick={handleAddNew}
                className="btn-primary w-full mb-4"
              >
                <PlusIcon />
                Yeni Model Ekle
              </button>

              {/* Model List */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                </div>
              ) : models.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <div className="w-14 h-14 rounded-xl bg-dark-800/60 border border-dark-700/30 flex items-center justify-center mx-auto mb-3">
                    <ServerIcon />
                  </div>
                  <p className="text-dark-400 text-sm mb-1">Henüz model eklenmemiş</p>
                  <p className="text-dark-500 text-xs">Yukarıdaki butona tıklayarak yeni bir model ekleyin</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {models.map((model) => (
                    <div
                      key={model.id}
                      className="glass-light rounded-xl p-4 transition-all duration-200 hover:border-dark-600/50 animate-slide-up"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-semibold text-dark-100 truncate">
                              {model.name}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              model.is_active
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-dark-600/50 text-dark-400 border border-dark-600/30'
                            }`}>
                              {model.is_active ? 'Aktif' : 'Pasif'}
                            </span>
                          </div>
                          <p className="text-xs text-dark-400 truncate mb-2">{model.file_path}</p>
                          <div className="flex flex-wrap gap-2 text-[11px]">
                            <span className="px-2 py-1 rounded-lg bg-dark-800/60 text-dark-300 border border-dark-700/30">
                              CTX: {model.context_length}
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-dark-800/60 text-dark-300 border border-dark-700/30">
                              GPU: {model.gpu_layers}
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-dark-800/60 text-dark-300 border border-dark-700/30">
                              Temp: {model.temperature}
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-dark-800/60 text-dark-300 border border-dark-700/30">
                              {model.chat_format}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={() => handleEdit(model)}
                            className="btn-ghost p-2 text-dark-400 hover:text-accent"
                            title="Düzenle"
                          >
                            <EditIcon />
                          </button>
                          {deleteConfirm === model.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(model.id)}
                                className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                              >
                                Sil
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="text-xs px-2 py-1 rounded bg-dark-700/50 text-dark-300 hover:bg-dark-700 transition-colors"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(model.id)}
                              className="btn-ghost p-2 text-dark-400 hover:text-red-400"
                              title="Sil"
                            >
                              <TrashIcon />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
