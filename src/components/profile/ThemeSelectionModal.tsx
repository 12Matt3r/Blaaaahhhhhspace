import React, { useState, useEffect } from 'react';
import { socialApi } from '../../lib/api';

interface ThemeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: string;
  currentTheme: any;
  onThemeUpdate: (updatedTheme: any) => void;
}

const THEME_PRESETS = [
  { name: 'Zen Garden', bg: '#F0F4F8', accent: '#6366f1', text: '#000000' },
  { name: 'Neon City', bg: '#1A202C', accent: '#F50057', text: '#FFFFFF' },
  { name: 'Arcade Retro', bg: '#0D0D0D', accent: '#00F0A0', text: '#FFFFFF' },
  { name: 'Dark Academia', bg: '#4A3F35', accent: '#D4B996', text: '#FFFFFF' },
  { name: 'Cosmic', bg: '#000020', accent: '#A0B0FF', text: '#FFFFFF' },
  { name: 'Organic', bg: '#F0EAD6', accent: '#4CAF50', text: '#000000' },
];

const LivePreview = ({ theme }) => (
  <div className="p-4 rounded-lg shadow-inner" style={{ backgroundColor: theme.bg }}>
    <div className="flex items-center space-x-2">
      <div className="w-8 h-8 rounded-full border-2" style={{ borderColor: theme.accent, backgroundColor: '#C4C4C4' }}></div>
      <div>
        <h3 className="text-sm font-bold" style={{ color: theme.accent }}>@username</h3>
        <p className="text-xs" style={{ color: theme.text }}>This is a bio preview...</p>
      </div>
    </div>
    <div className="mt-2 space-y-1">
        <div className="h-2 rounded-full" style={{ backgroundColor: theme.accent, width: '80%' }}></div>
        <div className="h-2 rounded-full" style={{ backgroundColor: theme.accent, width: '60%' }}></div>
    </div>
  </div>
);

const ThemeSelectionModal: React.FC<ThemeSelectionModalProps> = ({ isOpen, onClose, profileId, currentTheme, onThemeUpdate }) => {
  const [selectedTheme, setSelectedTheme] = useState(currentTheme);
  const [previewTheme, setPreviewTheme] = useState(currentTheme);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSelectedTheme(currentTheme);
    setPreviewTheme(currentTheme);
  }, [currentTheme]);

  const handlePresetSelect = (preset: any) => {
    setSelectedTheme({
      ...selectedTheme,
      theme_name: preset.name,
      background_type: 'color',
      background_value: preset.bg,
      accent_color: preset.accent,
    });
  };

  const handlePreview = (preset: any) => {
    setPreviewTheme({ bg: preset.bg, accent: preset.accent, text: preset.text });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updatedTheme = await socialApi.updateTheme(selectedTheme);
      onThemeUpdate(updatedTheme);
      onClose();
    } catch (error) {
      console.error('Error updating theme:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 text-white p-6 rounded-lg shadow-lg w-full max-w-4xl border-2 border-purple-500 grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <h2 className="text-2xl font-bold mb-4 text-cyan-400" style={{ fontFamily: '"Press Start 2P", cursive' }}>CUSTOMIZE YOUR SPACE</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-2 text-pink-500">PRESET THEMES</h3>
              <div className="grid grid-cols-3 gap-4">
                {THEME_PRESETS.map((preset) => (
                  <div
                    key={preset.name}
                    onClick={() => handlePresetSelect(preset)}
                    onMouseEnter={() => handlePreview(preset)}
                    onMouseLeave={() => setPreviewTheme({ bg: selectedTheme.background_value, accent: selectedTheme.accent_color, text: THEME_PRESETS.find(p => p.name === selectedTheme.theme_name)?.text || '#000000' })}
                    className={`p-4 rounded-md cursor-pointer border-2 ${selectedTheme.theme_name === preset.name ? 'border-cyan-400' : 'border-gray-600'}`}
                    style={{ backgroundColor: preset.bg }}
                  >
                    <h4 className="font-bold" style={{ color: preset.accent }}>{preset.name}</h4>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-8">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
              >
                {isSaving ? 'SAVING...' : 'SAVE & EXIT'}
              </button>
            </div>
          </form>
        </div>
        <div className="col-span-1">
          <h3 className="text-lg font-bold mb-2 text-pink-500">LIVE PREVIEW</h3>
          <div className="bg-gray-900 p-4 rounded-lg">
            <LivePreview theme={previewTheme} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSelectionModal;
