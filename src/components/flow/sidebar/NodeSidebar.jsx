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
  const [clickedSubmenu, setClickedSubmenu] = useState(null);
  const [isClickingAction, setIsClickingAction] = useState(false);
  const [clickedMenu, setClickedMenu] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({
    'Input/Output': true,
    'Actions': true,
    'Logic': true,
  });

  const nodesMenuRef = useRef(null);
  const edgesMenuRef = useRef(null);
  const actionsMenuRef = useRef(null);
  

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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (clickedMenu) {
        const menuRef = clickedMenu === 'nodes' ? nodesMenuRef : 
                       clickedMenu === 'edges' ? edgesMenuRef : 
                       actionsMenuRef;
        if (menuRef.current && !menuRef.current.contains(event.target)) {
          setClickedMenu(null);
          setHoveredMenu(null);
          if (clickedMenu === 'edges') {
            setHoveredSubmenu(null);
            setClickedSubmenu(null);
          }
        }
      }
    };
    
    if (clickedMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [clickedMenu]);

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

      <div className="modern-menu-container">
            <button
          className={`modern-menu-button add-edge-button ${isEdgeMode ? 'active' : ''}`}
          onClick={onAddEdge}
          title={isEdgeMode ? 'Click to exit edge creation mode' : 'Click to enter edge creation mode, then click source and target nodes'}
        >
          <span className="menu-icon">🔗</span>
          <span className="menu-label">{isEdgeMode ? 'Creating Edge...' : 'Add Edge'}</span>
          {isEdgeMode && <span className="edge-mode-indicator">●</span>}
        </button>

        <div
          ref={nodesMenuRef}
          className="modern-menu-item"
        >
            <button
            className="modern-menu-button"
            onClick={(e) => {
              e.stopPropagation();
              const newMenu = clickedMenu === 'nodes' ? null : 'nodes';
              setHoveredMenu(newMenu);
              setClickedMenu(newMenu === 'nodes' ? 'nodes' : null);
            }}
            onMouseEnter={() => {
              if (!clickedMenu || clickedMenu === 'nodes') {
                setHoveredMenu('nodes');
              }
            }}
            onMouseLeave={() => {
              // Only close on mouse leave if not clicked
              if (clickedMenu !== 'nodes') {
                setHoveredMenu(null);
              }
            }}
          >
            <span className="menu-icon">📦</span>
            <span className="menu-label">Nodes</span>
            <span className="menu-arrow">▶</span>
            </button>

          {(hoveredMenu === 'nodes' || clickedMenu === 'nodes') && (
            <div 
              className="modern-dropdown"
              onMouseEnter={() => setHoveredMenu('nodes')}
              onMouseLeave={() => {
                if (clickedMenu !== 'nodes') {
                  setHoveredMenu(null);
                }
              }}
              onClick={(e) => e.stopPropagation()}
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

        <div
          ref={edgesMenuRef}
          className="modern-menu-item"
        >
          <button 
            className="modern-menu-button"
              onClick={(e) => {
                e.stopPropagation();
                const newMenu = clickedMenu === 'edges' ? null : 'edges';
                setHoveredMenu(newMenu);
                setClickedMenu(newMenu === 'edges' ? 'edges' : null);
                if (newMenu !== 'edges') {
                  setHoveredSubmenu(null);
                  setClickedSubmenu(null);
                }
              }}
            onMouseEnter={() => {
              if (!clickedMenu || clickedMenu === 'edges') {
                setHoveredMenu('edges');
              }
            }}
            onMouseLeave={() => {
              // Only close on mouse leave if not clicked
              if (clickedMenu !== 'edges') {
                setHoveredMenu(null);
                setHoveredSubmenu(null);
                setClickedSubmenu(null);
              }
            }}
          >
            <span className="menu-icon">🔗</span>
            <span className="menu-label">Edges</span>
            <span className="menu-arrow">▶</span>
          </button>
          
          {(hoveredMenu === 'edges' || clickedMenu === 'edges') && (
            <div 
              className="modern-dropdown"
              onMouseEnter={() => setHoveredMenu('edges')}
              onMouseLeave={() => {
                if (clickedMenu !== 'edges') {
                  setHoveredMenu(null);
                  setHoveredSubmenu(null);
                  setClickedSubmenu(null);
                }
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="dropdown-item dropdown-item-with-submenu"
                onClick={(e) => {
                  e.stopPropagation();
                  const newSubmenu = clickedSubmenu === 'type' ? null : 'type';
                  setClickedSubmenu(newSubmenu);
                  setHoveredSubmenu(newSubmenu);
                }}
                onMouseEnter={() => {
                  if (!clickedSubmenu || clickedSubmenu === 'type') {
                    setHoveredSubmenu('type');
                  }
                }}
                onMouseLeave={() => {
                  if (clickedSubmenu !== 'type') {
                    setHoveredSubmenu(null);
                  }
                }}
              >
                <div className="dropdown-item-content">
                  <span className="dropdown-item-icon">📐</span>
                  <span className="dropdown-item-label">Type</span>
                  <span className="dropdown-item-value">{edgeType}</span>
                </div>
                <span className="submenu-arrow">▶</span>
                
                {(hoveredSubmenu === 'type' || clickedSubmenu === 'type') && (
                  <div 
                    className="modern-submenu"
                    onMouseEnter={() => setHoveredSubmenu('type')}
                    onMouseLeave={() => {
                      if (clickedSubmenu !== 'type') {
                        setHoveredSubmenu(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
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

              <div
                className="dropdown-item dropdown-item-with-submenu"
                onClick={(e) => {
                  e.stopPropagation();
                  const newSubmenu = clickedSubmenu === 'color' ? null : 'color';
                  setClickedSubmenu(newSubmenu);
                  setHoveredSubmenu(newSubmenu);
                }}
                onMouseEnter={() => {
                  if (!clickedSubmenu || clickedSubmenu === 'color') {
                    setHoveredSubmenu('color');
                  }
                }}
                onMouseLeave={() => {
                  if (clickedSubmenu !== 'color') {
                    setHoveredSubmenu(null);
                  }
                }}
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
                
                {(hoveredSubmenu === 'color' || clickedSubmenu === 'color') && (
                  <div 
                    className="modern-submenu modern-submenu-color"
                    onMouseEnter={() => setHoveredSubmenu('color')}
                    onMouseLeave={() => {
                      if (clickedSubmenu !== 'color') {
                        setHoveredSubmenu(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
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

              <div
                className="dropdown-item dropdown-item-with-submenu"
                onClick={(e) => {
                  e.stopPropagation();
                  const newSubmenu = clickedSubmenu === 'width' ? null : 'width';
                  setClickedSubmenu(newSubmenu);
                  setHoveredSubmenu(newSubmenu);
                }}
                onMouseEnter={() => {
                  if (!clickedSubmenu || clickedSubmenu === 'width') {
                    setHoveredSubmenu('width');
                  }
                }}
                onMouseLeave={() => {
                  if (clickedSubmenu !== 'width') {
                    setHoveredSubmenu(null);
                  }
                }}
              >
                <div className="dropdown-item-content">
                  <span className="dropdown-item-icon">📏</span>
                  <span className="dropdown-item-label">Width</span>
                  <span className="dropdown-item-value">{edgeWidth}px</span>
                </div>
                <span className="submenu-arrow">▶</span>
                
                {(hoveredSubmenu === 'width' || clickedSubmenu === 'width') && (
                  <div 
                    className="modern-submenu modern-submenu-width"
                    onMouseEnter={() => setHoveredSubmenu('width')}
                    onMouseLeave={() => {
                      if (clickedSubmenu !== 'width') {
                        setHoveredSubmenu(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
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

        <div
          ref={actionsMenuRef}
          className="modern-menu-item"
        >
          <button 
            className="modern-menu-button"
            onClick={(e) => {
              e.stopPropagation();
              const newMenu = clickedMenu === 'actions' ? null : 'actions';
              setHoveredMenu(newMenu);
              setClickedMenu(newMenu === 'actions' ? 'actions' : null);
            }}
            onMouseEnter={() => {
              if (!clickedMenu || clickedMenu === 'actions') {
                setHoveredMenu('actions');
              }
            }}
            onMouseLeave={(e) => {
              // Only close on mouse leave if not clicked
              if (clickedMenu !== 'actions' && !isClickingAction && !e.currentTarget.parentElement.querySelector('.modern-dropdown')?.contains(e.relatedTarget)) {
                setHoveredMenu(null);
              }
            }}
          >
            <span className="menu-icon">⚙️</span>
            <span className="menu-label">Actions</span>
            <span className="menu-arrow">▶</span>
          </button>
          
          {(hoveredMenu === 'actions' || clickedMenu === 'actions') && (
            <div 
              className="modern-dropdown"
              onMouseEnter={() => setHoveredMenu('actions')}
              onMouseLeave={(e) => {
                // Don't close if clicked or clicking or moving to menu button
                if (clickedMenu !== 'actions' && !isClickingAction && !e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                  setHoveredMenu(null);
                }
              }}
              onClick={(e) => e.stopPropagation()}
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

