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

export default function NodeSidebar({ onAddNode, darkMode }) {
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

