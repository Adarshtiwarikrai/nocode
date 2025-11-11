import { useState } from 'react';
import './Modal.css';

const API_TYPES = ['GET', 'POST', 'PUT', 'DELETE'];

export default function ApiModal({ isOpen, onClose, onSave, config, setConfig }) {
  const [parameters, setParameters] = useState(config.parameters || []);

  if (!isOpen) return null;

  const handleAddParameter = () => {
    setParameters([...parameters, { key: '', value: '' }]);
  };

  const handleUpdateParameter = (index, field, value) => {
    const newParams = [...parameters];
    newParams[index][field] = value;
    setParameters(newParams);
  };

  const handleRemoveParameter = (index) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave({ ...config, parameters });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Configure API Node</h2>
        <div className="modal-form">
          <div className="form-group">
            <label>API Method:</label>
            <select
              value={config.method}
              onChange={(e) => setConfig({ ...config, method: e.target.value })}
            >
              {API_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>API URL:</label>
            <input
              type="text"
              value={config.url}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              placeholder="https://api.example.com/endpoint"
            />
          </div>
          <div className="form-group">
            <label>Parameters:</label>
            <button className="add-param-btn" onClick={handleAddParameter}>
              + Add Parameter
            </button>
            {parameters.map((param, index) => (
              <div key={index} className="parameter-row">
                <input
                  type="text"
                  placeholder="Key"
                  value={param.key}
                  onChange={(e) => handleUpdateParameter(index, 'key', e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={param.value}
                  onChange={(e) => handleUpdateParameter(index, 'value', e.target.value)}
                />
                <button
                  className="remove-param-btn"
                  onClick={() => handleRemoveParameter(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="save-btn" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

