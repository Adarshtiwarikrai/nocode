import { useState, useMemo } from 'react';
import './NodeSidebar.css';

const NODE_CATEGORIES = {
  'Input/Output': [
    { id: 'initializer', label: 'Start', icon: '🚀', description: 'Start flow' },
    { id: 'user', label: 'User', icon: '👤', description: 'User message' },
    { id: 'assistant', label: 'Assistant', icon: '🤖', description: 'Assistant response' },
    { id: 'input', label: 'User Input', icon: '⌨️', description: 'Collect user input' },
  ],
  'Actions': [
    { id: 'text', label: 'Text Node', icon: '📝', description: 'Display text' },
    { id: 'api', label: 'HTTP Request', icon: '🌐', description: 'API call' },
    { id: 'delay', label: 'Delay', icon: '⏱️', description: 'Wait/Delay' },
  ],
  'Logic': [
    { id: 'condition', label: 'If/Else', icon: '❓', description: 'Conditional logic' },
    { id: 'quickreply', label: 'Quick Reply', icon: '💬', description: 'Quick reply options' },
  ],
};

export default function NodeSidebar({ onAddNode, darkMode, edgeType, onEdgeTypeChange, edgeColor, onEdgeColorChange, edgeWidth, onEdgeWidthChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({
    'Input/Output': true,
    'Actions': true,
    'Logic': true,
  });

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return NODE_CATEGORIES;
    }

    const query = searchQuery.toLowerCase();
    const filtered = {};

    Object.keys(NODE_CATEGORIES).forEach(category => {
      const filteredNodes = NODE_CATEGORIES[category].filter(node =>
        node.label.toLowerCase().includes(query) ||
        node.description.toLowerCase().includes(query) ||
        node.id.toLowerCase().includes(query)
      );

      if (filteredNodes.length > 0) {
        filtered[category] = filteredNodes;
      }
    });

    return filtered;
  }, [searchQuery]);

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleNodeDragStart = (e, nodeType) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ id: nodeType }));
  };

  return (
    <div className={`node-sidebar ${darkMode ? 'dark-mode' : ''}`}>
      <div className="sidebar-header">
        <input
          type="text"
          className="sidebar-search"
          placeholder="Search nodes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="edge-type-selector">
        <label className="edge-type-label">Edge Type</label>
        <div className="edge-type-options">
          <button
            className={`edge-type-btn ${edgeType === 'smooth' ? 'active' : ''}`}
            onClick={() => onEdgeTypeChange('smooth')}
            title="Smooth curves (Bezier)"
          >
            <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
              <path d="M 5 10 Q 20 5, 35 10" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span>Smooth</span>
          </button>
          <button
            className={`edge-type-btn ${edgeType === 'straight' ? 'active' : ''}`}
            onClick={() => onEdgeTypeChange('straight')}
            title="Straight edges"
          >
            <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
              <line x1="5" y1="10" x2="35" y2="10" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>Straight</span>
          </button>
          <button
            className={`edge-type-btn ${edgeType === 'step' ? 'active' : ''}`}
            onClick={() => onEdgeTypeChange('step')}
            title="Step edges (orthogonal)"
          >
            <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
              <path d="M 5 10 L 20 10 L 20 5 L 35 5" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span>Step</span>
          </button>
        </div>
      </div>

      <div className="edge-color-selector">
        <label className="edge-color-label">Edge Color</label>
        <div className="edge-color-input-wrapper">
          <input
            type="color"
            className="edge-color-picker"
            value={edgeColor}
            onChange={(e) => onEdgeColorChange(e.target.value)}
            title="Select edge color"
          />
          <input
            type="text"
            className="edge-color-text"
            value={edgeColor}
            onChange={(e) => onEdgeColorChange(e.target.value)}
            placeholder="#666"
            title="Enter hex color code"
          />
        </div>
        <div className="edge-color-presets">
          {['#666', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map((color) => (
            <button
              key={color}
              className={`edge-color-preset ${edgeColor === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => onEdgeColorChange(color)}
              title={color}
            />
          ))}
        </div>
      </div>

      <div className="edge-width-selector">
        <label className="edge-width-label">Edge Width</label>
        <div className="edge-width-controls">
          <input
            type="range"
            className="edge-width-slider"
            min="1"
            max="10"
            step="0.5"
            value={edgeWidth}
            onChange={(e) => onEdgeWidthChange(parseFloat(e.target.value))}
            title="Adjust edge width"
          />
          <input
            type="number"
            className="edge-width-input"
            min="1"
            max="10"
            step="0.5"
            value={edgeWidth}
            onChange={(e) => {
              const value = parseFloat(e.target.value);
              if (!isNaN(value) && value >= 1 && value <= 10) {
                onEdgeWidthChange(value);
              }
            }}
            title="Enter edge width (1-10)"
          />
          <span className="edge-width-unit">px</span>
        </div>
        <div className="edge-width-presets">
          {[1, 2, 3, 4, 5].map((width) => (
            <button
              key={width}
              className={`edge-width-preset ${edgeWidth === width ? 'active' : ''}`}
              onClick={() => onEdgeWidthChange(width)}
              title={`${width}px`}
            >
              <div className="edge-width-preset-line" style={{ width: `${width * 4}px`, height: `${width}px` }} />
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-content">
        {Object.keys(filteredCategories).map(category => (
          <div key={category} className="sidebar-category">
            <button
              className="category-header"
              onClick={() => toggleCategory(category)}
            >
              <span className="category-name">{category}</span>
              <span className="category-toggle">
                {expandedCategories[category] ? '▼' : '▶'}
              </span>
            </button>

            {expandedCategories[category] && (
              <div className="category-nodes">
                {filteredCategories[category].map(node => (
                  <div
                    key={node.id}
                    className="sidebar-node-item"
                    draggable
                    onDragStart={(e) => handleNodeDragStart(e, node.id)}
                    onClick={() => onAddNode(node.id)}
                    title={node.description}
                  >
                    <span className="node-item-icon">{node.icon}</span>
                    <div className="node-item-info">
                      <span className="node-item-label">{node.label}</span>
                      <span className="node-item-description">{node.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {Object.keys(filteredCategories).length === 0 && (
          <div className="no-results">
            <span>No nodes found</span>
          </div>
        )}
      </div>
    </div>
  );
}

