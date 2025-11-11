import './Modal.css';

export default function InputModal({ isOpen, onClose, onSave, config, setConfig }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Configure User Input Node</h2>
        <div className="modal-form">
          <div className="form-group">
            <label>Node Label:</label>
            <input
              type="text"
              value={config.label}
              onChange={(e) => setConfig({ ...config, label: e.target.value })}
              placeholder="User Input"
            />
          </div>
          <div className="form-group">
            <label>Variable Name:</label>
            <input
              type="text"
              value={config.variableName}
              onChange={(e) => setConfig({ ...config, variableName: e.target.value })}
              placeholder="e.g., userInput, name, email"
            />
            <small>
              This variable will be saved in context and can be used in conditions and other nodes
            </small>
          </div>
          <div className="form-group">
            <label>Prompt Text:</label>
            <textarea
              value={config.prompt}
              onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
              placeholder="Enter the prompt text to show to the user..."
              rows="4"
            />
          </div>
        </div>
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="save-btn" onClick={onSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

