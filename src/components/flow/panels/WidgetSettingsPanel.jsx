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
            <h3>Widget Size</h3>
            <div className="setting-field">
              <label>Widget Width:</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  value={localSettings.widgetWidth || 30}
                  onChange={(e) => handleChange('widgetWidth', parseFloat(e.target.value) || 30)}
                  min="10"
                  max="100"
                  step="1"
                  placeholder="30"
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#666', fontSize: '0.9rem' }}>%</span>
              </div>
              <small>Width of the chatbot widget as percentage of viewport (10-100%)</small>
            </div>
            <div className="setting-field">
              <label>Widget Height:</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  value={localSettings.widgetHeight || 100}
                  onChange={(e) => handleChange('widgetHeight', parseFloat(e.target.value) || 100)}
                  min="30"
                  max="100"
                  step="1"
                  placeholder="100"
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#666', fontSize: '0.9rem' }}>%</span>
              </div>
              <small>Height of the chatbot widget as percentage of viewport (30-100%)</small>
            </div>
            <div className="setting-field">
              <label>Widget Position:</label>
              <select
                value={localSettings.widgetPosition || 'bottom-right'}
                onChange={(e) => handleChange('widgetPosition', e.target.value)}
                style={{ width: '100%', padding: '0.5rem', border: '2px solid #ddd', borderRadius: '6px', fontSize: '0.9rem' }}
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-left">Top Left</option>
              </select>
              <small>Position of the chatbot widget on the screen</small>
            </div>
            <div className="setting-field">
              <label>Widget Edge Spacing:</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  value={localSettings.widgetSpacing || 5}
                  onChange={(e) => handleChange('widgetSpacing', parseFloat(e.target.value) || 5)}
                  min="0"
                  max="50"
                  step="1"
                  placeholder="5"
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#666', fontSize: '0.9rem' }}>px</span>
              </div>
              <small>Space from the screen edges (0-50px)</small>
            </div>
          </div>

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
              <label>Quick Reply Button Background:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.quickReplyBgColor || '#e0e0e0'}
                  onChange={(e) => handleChange('quickReplyBgColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.quickReplyBgColor || '#e0e0e0'}
                  onChange={(e) => handleChange('quickReplyBgColor', e.target.value)}
                  placeholder="#e0e0e0"
                />
              </div>
              <small>Background color of quick reply option buttons</small>
            </div>
            <div className="setting-field">
              <label>Quick Reply Button Border:</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={localSettings.quickReplyBorderColor || '#ddd'}
                  onChange={(e) => handleChange('quickReplyBorderColor', e.target.value)}
                />
                <input
                  type="text"
                  value={localSettings.quickReplyBorderColor || '#ddd'}
                  onChange={(e) => handleChange('quickReplyBorderColor', e.target.value)}
                  placeholder="#ddd"
                />
              </div>
              <small>Border color of quick reply option buttons</small>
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
              <small>Icon shown outside bot messages (emoji/text or uploaded image)</small>
            </div>
            <div className="setting-field">
              <label>Bot Icon Size:</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', color: '#666' }}>Width (%):</label>
                  <input
                    type="number"
                    value={localSettings.botIconWidth || 8}
                    onChange={(e) => handleChange('botIconWidth', parseFloat(e.target.value) || 8)}
                    min="1"
                    max="20"
                    step="0.5"
                    placeholder="8"
                    style={{ width: '100%', marginTop: '0.25rem' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.85rem', color: '#666' }}>Height (%):</label>
                  <input
                    type="number"
                    value={localSettings.botIconHeight || 8}
                    onChange={(e) => handleChange('botIconHeight', parseFloat(e.target.value) || 8)}
                    min="1"
                    max="20"
                    step="0.5"
                    placeholder="8"
                    style={{ width: '100%', marginTop: '0.25rem' }}
                  />
                </div>
              </div>
              <small>Size of the bot icon as percentage of message container width</small>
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

