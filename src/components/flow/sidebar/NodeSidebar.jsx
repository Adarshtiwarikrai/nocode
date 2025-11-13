import { useState, useMemo, useRef, useEffect } from 'react';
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

const EDGE_TYPES = [
  { id: 'smooth', label: 'Smooth', icon: 'S', svg: 'M 5 10 Q 20 5, 35 10' },
  { id: 'straight', label: 'Straight', icon: '—', svg: 'M 5 10 L 35 10' },
  { id: 'step', label: 'Step', icon: '└', svg: 'M 5 10 L 20 10 L 20 5 L 35 5' },
];

const COLOR_PRESETS = ['#666', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const WIDTH_PRESETS = [1, 2, 3, 4, 5];

export default function NodeSidebar({ 
  onAddNode, 
  darkMode, 
  edgeType, 
  onEdgeTypeChange, 
  edgeColor, 
  onEdgeColorChange, 
  edgeWidth, 
  onEdgeWidthChange, 
  onAddEdge, 
  isEdgeMode,
  onExportJSON,
  onImportJSON,
  onExportScript,
  onShowWidgetSettings,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [hoveredSubmenu, setHoveredSubmenu] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });
  const [submenuPosition, setSubmenuPosition] = useState({ left: 0, top: 0 });
  const [isClickingAction, setIsClickingAction] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({
    'Input/Output': true,
    'Actions': true,
    'Logic': true,
  });

  const nodesMenuRef = useRef(null);
  const edgesMenuRef = useRef(null);
  const actionsMenuRef = useRef(null);
  
  // Update dropdown position when menu is hovered
  useEffect(() => {
    if (hoveredMenu === 'nodes' && nodesMenuRef.current) {
      const rect = nodesMenuRef.current.getBoundingClientRect();
      setDropdownPosition({
        left: rect.right + 8,
        top: rect.top,
      });
    } else if (hoveredMenu === 'edges' && edgesMenuRef.current) {
      const rect = edgesMenuRef.current.getBoundingClientRect();
      setDropdownPosition({
        left: rect.right + 8,
        top: rect.top,
      });
    } else if (hoveredMenu === 'actions' && actionsMenuRef.current) {
      const rect = actionsMenuRef.current.getBoundingClientRect();
      setDropdownPosition({
        left: rect.right + 8,
        top: rect.top,
      });
    }
  }, [hoveredMenu]);
  
  // Update submenu position when submenu is hovered
  useEffect(() => {
    if (hoveredSubmenu && edgesMenuRef.current) {
      const rect = edgesMenuRef.current.getBoundingClientRect();
      const submenuTop = hoveredSubmenu === 'type' ? rect.top : 
                        hoveredSubmenu === 'color' ? rect.top + 50 : 
                        rect.top + 100;
      setSubmenuPosition({
        left: rect.right + 296,
        top: submenuTop,
      });
    }
  }, [hoveredSubmenu]);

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

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (nodesMenuRef.current && !nodesMenuRef.current.contains(event.target)) {
        setHoveredMenu(null);
      }
      if (edgesMenuRef.current && !edgesMenuRef.current.contains(event.target)) {
        setHoveredMenu(null);
        setHoveredSubmenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

      {/* Modern Dropdown Menu System */}
      <div className="modern-menu-container">
        {/* Add Edge Button */}
            <button
          className={`modern-menu-button add-edge-button ${isEdgeMode ? 'active' : ''}`}
          onClick={onAddEdge}
          title={isEdgeMode ? 'Click to exit edge creation mode' : 'Click to enter edge creation mode, then click source and target nodes'}
        >
          <span className="menu-icon">🔗</span>
          <span className="menu-label">{isEdgeMode ? 'Creating Edge...' : 'Add Edge'}</span>
          {isEdgeMode && <span className="edge-mode-indicator">●</span>}
        </button>

        {/* Nodes Menu */}
        <div
          ref={nodesMenuRef}
          className="modern-menu-item"
          onMouseEnter={() => setHoveredMenu('nodes')}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <button className="modern-menu-button">
            <span className="menu-icon">📦</span>
            <span className="menu-label">Nodes</span>
            <span className="menu-arrow">▶</span>
            </button>

          {hoveredMenu === 'nodes' && (
            <div 
              className="modern-dropdown"
              style={{
                left: `${dropdownPosition.left}px`,
                top: `${dropdownPosition.top}px`,
              }}
            >
              {Object.keys(filteredCategories).map(category => (
                <div key={category} className="dropdown-section">
                  <div className="dropdown-section-header">{category}</div>
                  <div className="dropdown-section-items">
                {filteredCategories[category].map(node => (
                  <div
                    key={node.id}
                        className="dropdown-item"
                    draggable
                    onDragStart={(e) => handleNodeDragStart(e, node.id)}
                    onClick={() => onAddNode(node.id)}
                    title={node.description}
                  >
                        <span className="dropdown-item-icon">{node.icon}</span>
                        <div className="dropdown-item-content">
                          <span className="dropdown-item-label">{node.label}</span>
                          <span className="dropdown-item-desc">{node.description}</span>
                        </div>
                      </div>
                    ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        {/* Edges Menu */}
        <div
          ref={edgesMenuRef}
          className="modern-menu-item"
          onMouseEnter={() => setHoveredMenu('edges')}
          onMouseLeave={() => {
            setHoveredMenu(null);
            setHoveredSubmenu(null);
          }}
        >
          <button className="modern-menu-button">
            <span className="menu-icon">🔗</span>
            <span className="menu-label">Edges</span>
            <span className="menu-arrow">▶</span>
          </button>
          
          {hoveredMenu === 'edges' && (
            <div 
              className="modern-dropdown"
              style={{
                left: `${dropdownPosition.left}px`,
                top: `${dropdownPosition.top}px`,
              }}
            >
              {/* Edge Type */}
              <div
                className="dropdown-item dropdown-item-with-submenu"
                onMouseEnter={() => setHoveredSubmenu('type')}
                onMouseLeave={() => setHoveredSubmenu(null)}
              >
                <div className="dropdown-item-content">
                  <span className="dropdown-item-icon">📐</span>
                  <span className="dropdown-item-label">Type</span>
                  <span className="dropdown-item-value">{edgeType}</span>
                </div>
                <span className="submenu-arrow">▶</span>
                
                {hoveredSubmenu === 'type' && (
                  <div 
                    className="modern-submenu"
                    style={{
                      left: `${submenuPosition.left}px`,
                      top: `${submenuPosition.top}px`,
                    }}
                  >
                    {EDGE_TYPES.map(type => (
                      <button
                        key={type.id}
                        className={`submenu-item ${edgeType === type.id ? 'active' : ''}`}
                        onClick={() => onEdgeTypeChange(type.id)}
                      >
                        <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
                          <path d={type.svg} stroke="currentColor" strokeWidth="2" fill="none" />
                        </svg>
                        <span>{type.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Edge Color */}
              <div
                className="dropdown-item dropdown-item-with-submenu"
                onMouseEnter={() => setHoveredSubmenu('color')}
                onMouseLeave={() => setHoveredSubmenu(null)}
              >
                <div className="dropdown-item-content">
                  <span className="dropdown-item-icon">🎨</span>
                  <span className="dropdown-item-label">Color</span>
                  <span 
                    className="dropdown-item-color-preview" 
                    style={{ backgroundColor: edgeColor }}
                  />
                </div>
                <span className="submenu-arrow">▶</span>
                
                {hoveredSubmenu === 'color' && (
                  <div 
                    className="modern-submenu modern-submenu-color"
                    style={{
                      left: `${submenuPosition.left}px`,
                      top: `${submenuPosition.top}px`,
                    }}
                  >
                    <div className="submenu-color-inputs">
                      <input
                        type="color"
                        className="submenu-color-picker"
                        value={edgeColor}
                        onChange={(e) => onEdgeColorChange(e.target.value)}
                      />
                      <input
                        type="text"
                        className="submenu-color-text"
                        value={edgeColor}
                        onChange={(e) => onEdgeColorChange(e.target.value)}
                        placeholder="#666"
                      />
                    </div>
                    <div className="submenu-color-presets">
                      {COLOR_PRESETS.map(color => (
                        <button
                          key={color}
                          className={`submenu-color-preset ${edgeColor === color ? 'active' : ''}`}
                          style={{ backgroundColor: color }}
                          onClick={() => onEdgeColorChange(color)}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Edge Width */}
              <div
                className="dropdown-item dropdown-item-with-submenu"
                onMouseEnter={() => setHoveredSubmenu('width')}
                onMouseLeave={() => setHoveredSubmenu(null)}
              >
                <div className="dropdown-item-content">
                  <span className="dropdown-item-icon">📏</span>
                  <span className="dropdown-item-label">Width</span>
                  <span className="dropdown-item-value">{edgeWidth}px</span>
                </div>
                <span className="submenu-arrow">▶</span>
                
                {hoveredSubmenu === 'width' && (
                  <div 
                    className="modern-submenu modern-submenu-width"
                    style={{
                      left: `${submenuPosition.left}px`,
                      top: `${submenuPosition.top}px`,
                    }}
                  >
                    <div className="submenu-width-controls">
                      <input
                        type="range"
                        className="submenu-width-slider"
                        min="1"
                        max="10"
                        step="0.5"
                        value={edgeWidth}
                        onChange={(e) => onEdgeWidthChange(parseFloat(e.target.value))}
                      />
                      <input
                        type="number"
                        className="submenu-width-input"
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
                      />
                      <span className="submenu-width-unit">px</span>
                    </div>
                    <div className="submenu-width-presets">
                      {WIDTH_PRESETS.map(width => (
                        <button
                          key={width}
                          className={`submenu-width-preset ${edgeWidth === width ? 'active' : ''}`}
                          onClick={() => onEdgeWidthChange(width)}
                          title={`${width}px`}
                        >
                          <div className="submenu-width-line" style={{ width: `${width * 4}px`, height: `${width}px` }} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
          </div>
        )}
      </div>

        {/* Actions Menu */}
        <div
          ref={actionsMenuRef}
          className="modern-menu-item"
          onMouseEnter={() => setHoveredMenu('actions')}
          onMouseLeave={(e) => {
            // Don't close if clicking or moving to dropdown
            if (!isClickingAction && !e.currentTarget.querySelector('.modern-dropdown')?.contains(e.relatedTarget)) {
              setHoveredMenu(null);
            }
          }}
        >
          <button className="modern-menu-button">
            <span className="menu-icon">⚙️</span>
            <span className="menu-label">Actions</span>
            <span className="menu-arrow">▶</span>
          </button>
          
          {hoveredMenu === 'actions' && (
            <div 
              className="modern-dropdown"
              style={{
                left: `${dropdownPosition.left}px`,
                top: `${dropdownPosition.top}px`,
              }}
              onMouseEnter={() => setHoveredMenu('actions')}
              onMouseLeave={(e) => {
                // Don't close if clicking or moving to menu button
                if (!isClickingAction && !e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                  setHoveredMenu(null);
                }
              }}
            >
              <div 
                className="dropdown-item" 
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsClickingAction(true);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onExportJSON) {
                    onExportJSON();
                  }
                  setTimeout(() => {
                    setIsClickingAction(false);
                    setHoveredMenu(null);
                  }, 100);
                }} 
                title="Export diagram as JSON"
              >
                <span className="dropdown-item-icon">💾</span>
                <div className="dropdown-item-content">
                  <span className="dropdown-item-label">Export JSON</span>
                  <span className="dropdown-item-desc">Save diagram as JSON file</span>
                </div>
              </div>

              <label 
                className="dropdown-item" 
                title="Import diagram from JSON"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsClickingAction(true);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  // File input will trigger onChange
                }}
              >
                <span className="dropdown-item-icon">📂</span>
                <div className="dropdown-item-content">
                  <span className="dropdown-item-label">Import JSON</span>
                  <span className="dropdown-item-desc">Load diagram from JSON file</span>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    e.stopPropagation();
                    if (onImportJSON) {
                      onImportJSON(e);
                    }
                    setTimeout(() => {
                      setIsClickingAction(false);
                      setHoveredMenu(null);
                    }, 100);
                  }}
                  style={{ display: 'none' }}
                />
              </label>

              <div 
                className="dropdown-item" 
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsClickingAction(true);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onExportScript) {
                    onExportScript();
                  }
                  setTimeout(() => {
                    setIsClickingAction(false);
                    setHoveredMenu(null);
                  }, 100);
                }} 
                title="Generate and download JavaScript script"
              >
                <span className="dropdown-item-icon">📜</span>
                <div className="dropdown-item-content">
                  <span className="dropdown-item-label">Export Script</span>
                  <span className="dropdown-item-desc">Generate JavaScript code</span>
                </div>
              </div>

              <div 
                className="dropdown-item" 
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsClickingAction(true);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onShowWidgetSettings) {
                    onShowWidgetSettings();
                  }
                  // Close dropdown after action
                  setTimeout(() => {
                    setIsClickingAction(false);
                    setHoveredMenu(null);
                  }, 100);
                }} 
                title="Customize widget UI settings"
              >
                <span className="dropdown-item-icon">🎨</span>
                <div className="dropdown-item-content">
                  <span className="dropdown-item-label">Widget Settings</span>
                  <span className="dropdown-item-desc">Customize widget appearance</span>
                </div>
              </div>
          </div>
        )}
      </div>
      </div>

    </div>
  );
}

