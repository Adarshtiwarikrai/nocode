import './Modal.css';

export default function TextModal({ isOpen, onClose, onSave, config, setConfig }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Configure Text Node</h2>
        <div className="modal-form">
          <div className="form-group">
            <label>Node Label:</label>
            <input
              type="text"
              value={config.label}
              onChange={(e) => setConfig({ ...config, label: e.target.value })}
              placeholder="Text Node"
            />
          </div>
          <div className="form-group">
            <label>Text Content:</label>
            <textarea
              value={config.text}
              onChange={(e) => setConfig({ ...config, text: e.target.value })}
              placeholder="Enter text content here... Use {{context.variableName}} to insert dynamic values"
              rows="5"
            />
            <small>
              Use <code>{'{{context.apiResponse}}'}</code> to display API response,{' '}
              <code>{'{{context.userInput}}'}</code> for user input, etc.
            </small>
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

