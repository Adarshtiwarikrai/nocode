import { useState, useEffect } from 'react';
import './WidgetSettingsPanel.css';

export default function WidgetSettingsPanel({ isOpen, onClose, settings, onSave }) {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="widget-settings-overlay" onClick={onClose}>
      <div className="widget-settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="widget-settings-header">
          <h2>Widget UI Settings</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        
        <div className="widget-settings-content">
          <div className="settings-section">
            <h3>Widget Background</h3>
            <div className="setting-field">
              <label>Widget Background Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.backgroundColor || '#ffffff'}
                  onChange={(e) => handleChange('backgroundColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.backgroundColor || '#ffffff'}
                  onChange={(e) => handleChange('backgroundColor', e.target.value)}
                  placeholder="#ffffff"
                />
              </div>
              <small>Background color of the chatbot widget</small>
            </div>
          </div>

          <div className="settings-section">
            <h3>Header</h3>
            <div className="setting-field">
              <label>Header Background Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.headerBackgroundColor || '#2196F3'}
                  onChange={(e) => handleChange('headerBackgroundColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.headerBackgroundColor || '#2196F3'}
                  onChange={(e) => handleChange('headerBackgroundColor', e.target.value)}
                  placeholder="#2196F3"
                />
              </div>
              <small>Background color of the header bar</small>
            </div>
          </div>

          <div className="settings-section">
            <h3>Bot Message</h3>
            <div className="setting-field">
              <label>Bot Message Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.botMessageColor || '#2196F3'}
                  onChange={(e) => handleChange('botMessageColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.botMessageColor || '#2196F3'}
                  onChange={(e) => handleChange('botMessageColor', e.target.value)}
                  placeholder="#2196F3"
                />
              </div>
            </div>
            <div className="setting-field">
              <label>Bot Message Text Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.botMessageTextColor || '#ffffff'}
                  onChange={(e) => handleChange('botMessageTextColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.botMessageTextColor || '#ffffff'}
                  onChange={(e) => handleChange('botMessageTextColor', e.target.value)}
                  placeholder="#ffffff"
                />
              </div>
            </div>
            <div className="setting-field">
              <label>Bot Icon:</label>
              <div className="icon-input-wrapper">
                <input
                  type="text"
                  value={localSettings.botIcon || '💬'}
                  onChange={(e) => handleChange('botIcon', e.target.value)}
                  placeholder="💬"
                  maxLength="2"
                />
                <span className="icon-separator">OR</span>
                <label className="icon-upload-btn">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          handleChange('botIconImage', event.target.result);
                          handleChange('botIcon', ''); // Clear text icon when image is uploaded
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                  📷 Upload Image
                </label>
              </div>
              {localSettings.botIconImage && (
                <div className="icon-preview">
                  <img src={localSettings.botIconImage} alt="Bot icon preview" />
                  <button
                    type="button"
                    className="remove-icon-btn"
                    onClick={() => {
                      handleChange('botIconImage', '');
                      handleChange('botIcon', '💬');
                    }}
                  >
                    ✕ Remove
                  </button>
                </div>
              )}
              <small>Icon shown in bot messages (emoji/text or uploaded image)</small>
            </div>
          </div>

          <div className="settings-section">
            <h3>User Message</h3>
            <div className="setting-field">
              <label>User Message Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.userMessageColor || '#e0e0e0'}
                  onChange={(e) => handleChange('userMessageColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.userMessageColor || '#e0e0e0'}
                  onChange={(e) => handleChange('userMessageColor', e.target.value)}
                  placeholder="#e0e0e0"
                />
              </div>
            </div>
            <div className="setting-field">
              <label>User Message Text Color:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.userMessageTextColor || '#333333'}
                  onChange={(e) => handleChange('userMessageTextColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.userMessageTextColor || '#333333'}
                  onChange={(e) => handleChange('userMessageTextColor', e.target.value)}
                  placeholder="#333333"
                />
              </div>
            </div>
          </div>

          <div className="settings-section">
            <h3>Toggle Button Icon</h3>
            <div className="setting-field">
              <label>Floating Button Icon:</label>
              <div className="icon-input-wrapper">
                <input
                  type="text"
                  value={localSettings.buttonIcon || '💬'}
                  onChange={(e) => handleChange('buttonIcon', e.target.value)}
                  placeholder="💬"
                  maxLength="2"
                />
                <span className="icon-separator">OR</span>
                <label className="icon-upload-btn">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          handleChange('buttonImage', event.target.result);
                          handleChange('buttonIcon', ''); // Clear text icon when image is uploaded
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                  📷 Upload Image
                </label>
              </div>
              {localSettings.buttonImage && (
                <div className="icon-preview">
                  <img src={localSettings.buttonImage} alt="Button icon preview" />
                  <button
                    type="button"
                    className="remove-icon-btn"
                    onClick={() => {
                      handleChange('buttonImage', '');
                      handleChange('buttonIcon', '💬');
                    }}
                  >
                    ✕ Remove
                  </button>
                </div>
              )}
              <small>Icon shown on the floating button that opens the chatbot</small>
            </div>
          </div>

          <div className="settings-section">
            <h3>Text Settings</h3>
            <div className="setting-field">
              <label>Text Size:</label>
              <input
                type="number"
                value={localSettings.textSize || 14}
                onChange={(e) => handleChange('textSize', parseInt(e.target.value) || 14)}
                min="10"
                max="24"
                placeholder="14"
              />
              <small>Font size in pixels (10-24)</small>
            </div>
          </div>
        </div>

        <div className="widget-settings-footer">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="save-btn" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}

