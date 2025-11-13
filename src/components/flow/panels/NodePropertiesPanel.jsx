import { memo, useRef, useState, useEffect } from 'react';
import { calculateMinNodeSize } from '../nodes/utils/nodeSizeCalculator';
import './NodePropertiesPanel.css';

const API_TYPES = ['GET', 'POST', 'PUT', 'DELETE'];

// Component for Quick Reply message editor with local state
const QuickReplyMessageEditor = memo(({ node, updateNode, nodes, onNodeUpdate, setNodes }) => {
  const [messageValue, setMessageValue] = useState(node.data.message || '');
  
  useEffect(() => {
    setMessageValue(node.data.message || '');
  }, [node.data.message]);
  
  return (
    <>
      <div className="edit-field">
        <label>Label:</label>
        <input
          type="text"
          value={node.data.label || 'Quick Reply'}
          onChange={(e) => updateNode({ label: e.target.value })}
          placeholder="Quick Reply"
        />
      </div>
      <div className="edit-field">
        <label>Message:</label>
        <textarea
          value={messageValue}
          onChange={(e) => {
            const newValue = e.target.value;
            setMessageValue(newValue);
            updateNode({ message: newValue });
            // Update child branch nodes when message changes
            if (onNodeUpdate) {
              setTimeout(() => {
                const updatedNodes = nodes.map((n) => {
                  if (n.parentId === node.id && n.type === 'branch') {
                    return { ...n, data: { ...n.data } };
                  }
                  return n;
                });
                onNodeUpdate(updatedNodes);
              }, 800);
            }
          }}
          placeholder="Enter the message/question to show to the user..."
          rows="3"
        />
      </div>
      <div className="edit-field">
        <label>Quick Reply Options:</label>
        <button
          className="add-elseif-inline-btn"
          onClick={() => {
            const currentOptions = node.data.options || [];
            const newOptions = [...currentOptions, { text: '', value: '' }];
            const optionIndex = currentOptions.length;
            
            // Update both options and children immediately, and auto-resize
            setNodes((nds) => {
              const updated = nds.map((n) => {
                if (n.id === node.id) {
                  // Calculate required height for new option count - immediate stable update
                  // Use generous calculation that already includes buffers
                  const { requiredHeight } = calculateMinNodeSize({
                    handleCount: newOptions.length,
                    handleSpacingPercent: 12,
                    baseMinHeight: 80,
                  });
                  
                  // The calculation already includes generous buffers, so we use it directly
                  // This ensures instant, stable height without vibration
                  const finalHeight = requiredHeight;
                  
                  return {
                    ...n,
                    height: finalHeight, // Immediate stable height
                    data: {
                      ...n.data,
                      options: newOptions,
                      children: [
                        ...(n.data.children || []),
                        {
                          id: `option-${optionIndex}`,
                          label: `Option ${optionIndex + 1}`,
                          preview: '',
                          text: '',
                        }
                      ]
                    }
                  };
                }
                return n;
              });
              
              // Sync to parent
              if (onNodeUpdate) {
                setTimeout(() => {
                  onNodeUpdate(updated);
                }, 100);
              }
              return updated;
            });
          }}
        >
          + Add Option
        </button>
        {(node.data.options || []).map((option, index) => (
          <div key={index} className="elseif-inline-item">
            <input
              type="text"
              placeholder={`Option ${index + 1} text`}
              value={option.text || ''}
              onChange={(e) => {
                const currentOptions = node.data.options || [];
                const newOptions = [...currentOptions];
                if (!newOptions[index]) {
                  newOptions[index] = { text: '', value: '' };
                }
                newOptions[index].text = e.target.value;
                newOptions[index].value = e.target.value;
                const optionId = `option-${index}`;
                
                // Update both options and children immediately
                setNodes((nds) => {
                  const updated = nds.map((n) => {
                    if (n.id === node.id) {
                      return {
                        ...n,
                        data: {
                          ...n.data,
                          options: newOptions,
                          children: (n.data.children || []).map(c => 
                            c.id === optionId 
                              ? { ...c, preview: e.target.value, text: e.target.value }
                              : c
                          )
                        }
                      };
                    }
                    return n;
                  });
                  
                  // Sync to parent
                  if (onNodeUpdate) {
                    setTimeout(() => {
                      onNodeUpdate(updated);
                    }, 100);
                  }
                  return updated;
                });
              }}
            />
            <button
              className="remove-elseif-inline-btn"
              onClick={() => {
                const currentOptions = node.data.options || [];
                const newOptions = currentOptions.filter((_, i) => i !== index);
                
                // Update both options and children immediately, and auto-resize
                setNodes((nds) => {
                  const updated = nds.map((n) => {
                    if (n.id === node.id) {
                      // Calculate required height for new option count - immediate stable update
                      // Use generous calculation that already includes buffers
                      const { requiredHeight } = calculateMinNodeSize({
                        handleCount: newOptions.length,
                        handleSpacingPercent: 12,
                        baseMinHeight: 80,
                      });
                      
                      // The calculation already includes generous buffers, so we use it directly
                      // This ensures instant, stable height without vibration
                      const finalHeight = requiredHeight;
                      
                      return {
                        ...n,
                        height: finalHeight, // Immediate stable height
                        data: {
                          ...n.data,
                          options: newOptions,
                          children: (n.data.children || []).filter((c, i) => i !== index)
                        }
                      };
                    }
                    return n;
                  });
                  
                  // Sync to parent
                  if (onNodeUpdate) {
                    setTimeout(() => {
                      onNodeUpdate(updated);
                    }, 100);
                  }
                  return updated;
                });
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  );
});

QuickReplyMessageEditor.displayName = 'QuickReplyMessageEditor';

// Component for API body editor with local state
const ApiBodyEditor = memo(({ node, updateNode }) => {
  const [bodyValue, setBodyValue] = useState(node.data.body || '');
  
  useEffect(() => {
    setBodyValue(node.data.body || '');
  }, [node.data.body]);
  
  return (
    <div className="edit-field">
      <label>Body:</label>
      <textarea
        value={bodyValue}
        onChange={(e) => {
          const newValue = e.target.value;
          setBodyValue(newValue);
          updateNode({ body: newValue, useBody: true });
        }}
        placeholder='Enter JSON body or use {{context.variableName}} for dynamic values'
        rows="4"
      />
      <small>
        Use <code>{'{{context.userInput}}'}</code> to insert user input,{' '}
        <code>{'{{context.apiResponse}}'}</code> for API responses, etc.
      </small>
    </div>
  );
});

ApiBodyEditor.displayName = 'ApiBodyEditor';

const NodePropertiesPanel = memo(({ node, nodes, setNodes, onClose, onNodeUpdate }) => {
  if (!node) return null;

  const updateTimeoutRef = useRef(null);

  const updateNode = (updates) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === node.id
          ? { ...n, data: { ...n.data, ...updates } }
          : n
      )
    );
    // Sync to parent after property update (heavily debounced to prevent loops)
    if (onNodeUpdate) {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
      updateTimeoutRef.current = setTimeout(() => {
        const updatedNodes = nodes.map((n) =>
          n.id === node.id
            ? { ...n, data: { ...n.data, ...updates } }
            : n
        );
        onNodeUpdate(updatedNodes);
      }, 1500); // Very long debounce
    }
  };

  return (
    <div className="node-properties-panel">
      <div className="panel-header">
        <h3>Node Properties</h3>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>
      <div className="panel-content">
        {node.type === 'initializer' && (
          <>
            <div className="edit-field">
              <label>Label:</label>
              <input
                type="text"
                value={node.data.label || 'Initializer'}
                onChange={(e) => updateNode({ label: e.target.value })}
                placeholder="Initializer"
              />
            </div>
            <div className="edit-field">
              <small>
                The flow will start from this node and execute connected nodes sequentially.
              </small>
            </div>
          </>
        )}

        {node.type === 'text' && (
          <>
            <div className="edit-field">
              <label>Label:</label>
              <input
                type="text"
                value={node.data.label || ''}
                onChange={(e) => updateNode({ label: e.target.value })}
                placeholder="Node label"
              />
            </div>
            <div className="edit-field">
              <label>Text:</label>
              <textarea
                value={node.data.text || ''}
                onChange={(e) => updateNode({ text: e.target.value })}
                placeholder="Enter text content... Use {{context.variableName}} to insert dynamic values"
                rows="3"
              />
              <small>
                Use <code>{'{{context.apiResponse}}'}</code> to display API response,{' '}
                <code>{'{{context.userInput}}'}</code> for user input, etc.
              </small>
            </div>
          </>
        )}

        {node.type === 'api' && (
          <>
            <div className="edit-field">
              <label>Method:</label>
              <select
                value={node.data.apiMethod || 'GET'}
                onChange={(e) => updateNode({ apiMethod: e.target.value })}
              >
                {API_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="edit-field">
              <label>URL:</label>
              <input
                type="text"
                value={node.data.apiUrl || ''}
                onChange={(e) => updateNode({ apiUrl: e.target.value })}
                placeholder="https://api.example.com/endpoint"
              />
            </div>
            {['POST', 'PUT', 'DELETE'].includes(node.data.apiMethod || 'GET') && (
              <ApiBodyEditor node={node} updateNode={updateNode} />
            )}
            <div className="edit-field">
              <label>Parameters:</label>
              <button
                className="add-param-inline-btn"
                onClick={() => {
                  const newParams = [...(node.data.parameters || []), { key: '', value: '' }];
                  updateNode({ parameters: newParams });
                }}
              >
                + Add
              </button>
              {(node.data.parameters || []).map((param, index) => (
                <div key={index} className="param-inline-row">
                  <input
                    type="text"
                    placeholder="Key"
                    value={param.key || ''}
                    onChange={(e) => {
                      const newParams = [...(node.data.parameters || [])];
                      newParams[index].key = e.target.value;
                      updateNode({ parameters: newParams });
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={param.value || ''}
                    onChange={(e) => {
                      const newParams = [...(node.data.parameters || [])];
                      newParams[index].value = e.target.value;
                      updateNode({ parameters: newParams });
                    }}
                  />
                  <button
                    className="remove-param-inline-btn"
                    onClick={() => {
                      const newParams = (node.data.parameters || []).filter((_, i) => i !== index);
                      updateNode({ parameters: newParams });
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {node.type === 'condition' && (
          <>
            <div className="edit-field">
              <small>
                Condition nodes now use container + branch structure. Edit branches in the properties panel.
              </small>
            </div>
          </>
        )}

        {node.type === 'container' && node.data.ifCondition !== undefined && (
          <>
            <div className="edit-field">
              <label>Container Label:</label>
              <input
                type="text"
                value={node.data.label || 'If-Else'}
                onChange={(e) => updateNode({ label: e.target.value })}
                placeholder="If-Else"
              />
            </div>
            <div className="edit-field">
              <small>
                Each branch (IF, ELSE IF, ELSE) is now a separate node inside this container. 
                Connect from branch nodes to create your flow.
              </small>
            </div>
          </>
        )}

        {node.type === 'branch' && (
          <>
            <div className="edit-field">
              <label>Branch Label:</label>
              <input
                type="text"
                value={node.data.label || ''}
                onChange={(e) => updateNode({ label: e.target.value })}
                placeholder="Branch label"
              />
            </div>
            <div className="edit-field">
              <label>Condition/Text:</label>
              <input
                type="text"
                value={node.data.condition || ''}
                onChange={(e) => updateNode({ condition: e.target.value })}
                placeholder="Condition or option text"
              />
            </div>
          </>
        )}

        {node.type === 'input' && (
          <>
            <div className="edit-field">
              <label>Label:</label>
              <input
                type="text"
                value={node.data.label || ''}
                onChange={(e) => updateNode({ label: e.target.value })}
                placeholder="Node label"
              />
            </div>
            <div className="edit-field">
              <label>Variable Name:</label>
              <input
                type="text"
                value={node.data.variableName || ''}
                onChange={(e) => updateNode({ variableName: e.target.value })}
                placeholder="e.g., userInput, name, email"
              />
              <small>
                This variable will be available in context and can be used in conditions and other nodes
              </small>
            </div>
            <div className="edit-field">
              <label>Prompt Text:</label>
              <textarea
                value={node.data.prompt || ''}
                onChange={(e) => updateNode({ prompt: e.target.value })}
                placeholder="Enter the prompt text to show to the user..."
                rows="3"
              />
            </div>
          </>
        )}

        {node.type === 'delay' && (
          <>
            <div className="edit-field">
              <label>Delay (milliseconds):</label>
              <input
                type="number"
                value={node.data.delayMs || 1000}
                onChange={(e) => updateNode({ delayMs: parseInt(e.target.value) || 1000 })}
                placeholder="1000"
                min="0"
              />
              <small>
                Wait time in milliseconds before continuing to next node
              </small>
            </div>
          </>
        )}

        {(node.type === 'quickreply' || node.type === 'container') && node.data.message !== undefined && (
          <QuickReplyMessageEditor 
            node={node} 
            updateNode={updateNode} 
            nodes={nodes}
            onNodeUpdate={onNodeUpdate}
            setNodes={setNodes}
          />
        )}
      </div>
    </div>
  );
});

NodePropertiesPanel.displayName = 'NodePropertiesPanel';

export default NodePropertiesPanel;

