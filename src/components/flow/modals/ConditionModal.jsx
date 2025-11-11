import { useState } from 'react';
import './Modal.css';

export default function ConditionModal({ isOpen, onClose, onSave, config, setConfig, nodes }) {
  const [elseIfConditions, setElseIfConditions] = useState(config.elseIfConditions || []);

  if (!isOpen) return null;

  const handleAddElseIf = () => {
    setElseIfConditions([...elseIfConditions, { condition: '', node: null }]);
  };

  const handleUpdateElseIf = (index, field, value) => {
    const newElseIfs = [...elseIfConditions];
    newElseIfs[index][field] = value;
    setElseIfConditions(newElseIfs);
  };

  const handleRemoveElseIf = (index) => {
    setElseIfConditions(elseIfConditions.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave({ ...config, elseIfConditions });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content condition-modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Configure If-Else Condition</h2>
        <div className="modal-form">
          <div className="condition-section">
            <h3 className="condition-section-title">IF</h3>
            <div className="form-group">
              <label>IF Condition:</label>
              <input
                type="text"
                value={config.ifCondition}
                onChange={(e) => setConfig({ ...config, ifCondition: e.target.value })}
                placeholder="e.g., context.value > 10"
              />
            </div>
            <div className="form-group">
              <label>IF Node (connect after saving):</label>
              <select
                value={config.ifNode || ''}
                onChange={(e) => setConfig({ ...config, ifNode: e.target.value || null })}
              >
                <option value="">Select node...</option>
                {nodes.map(node => (
                  <option key={node.id} value={node.id}>{node.data?.label || node.id}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="condition-section">
            <div className="condition-section-header">
              <h3 className="condition-section-title">ELSE IF</h3>
              <button className="add-elseif-btn" onClick={handleAddElseIf}>
                + Add ELSE IF
              </button>
            </div>
            {elseIfConditions.map((elseIf, index) => (
              <div key={index} className="elseif-item">
                <div className="form-group">
                  <label>ELSE IF Condition {index + 1}:</label>
                  <input
                    type="text"
                    value={elseIf.condition}
                    onChange={(e) => handleUpdateElseIf(index, 'condition', e.target.value)}
                    placeholder="e.g., context.value === 5"
                  />
                </div>
                <div className="form-group">
                  <label>ELSE IF Node {index + 1}:</label>
                  <div className="elseif-row">
                    <select
                      value={elseIf.node || ''}
                      onChange={(e) => handleUpdateElseIf(index, 'node', e.target.value || null)}
                    >
                      <option value="">Select node...</option>
                      {nodes.map(node => (
                        <option key={node.id} value={node.id}>{node.data?.label || node.id}</option>
                      ))}
                    </select>
                    <button
                      className="remove-elseif-btn"
                      onClick={() => handleRemoveElseIf(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="condition-section">
            <h3 className="condition-section-title">ELSE (Optional)</h3>
            <div className="form-group">
              <label>ELSE Node:</label>
              <select
                value={config.elseNode || ''}
                onChange={(e) => setConfig({ ...config, elseNode: e.target.value || null })}
              >
                <option value="">No ELSE (optional)</option>
                {nodes.map(node => (
                  <option key={node.id} value={node.id}>{node.data?.label || node.id}</option>
                ))}
              </select>
            </div>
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

