import { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import './HandleOverflowMenu.css';

/**
 * Component to show collapsed handles in a dropdown menu
 * Used when node is too small to show all handles
 * All handles are still rendered for connections, but shown in a menu
 */
const HandleOverflowMenu = memo(({ 
  handles = [], 
  nodeId, 
  nodeColor = '#2196F3',
  position = Position.Right,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  if (handles.length === 0) return null;

  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="handle-overflow-menu" ref={menuRef}>
      {/* Main trigger button (not a handle, just visual) */}
      <div
        className="handle-overflow-trigger"
        style={{ 
          position: 'absolute',
          right: position === Position.Right ? '-20px' : 'auto',
          left: position === Position.Left ? '-20px' : 'auto',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          backgroundColor: nodeColor,
          border: `3px solid #ffffff`,
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={handleToggle}
        title={`${handles.length} more option${handles.length > 1 ? 's' : ''}`}
      >
        <span style={{ color: 'white', fontSize: '10px', fontWeight: 'bold' }}>⋯</span>
      </div>
      
      {/* Render all overflow handles (stacked at center, connectable) */}
      {handles.map((handle, index) => (
        <Handle
          key={handle.id || index}
          type="source"
          position={position}
          id={handle.id}
          className="node-handle handle-overflow-hidden"
          style={{ 
            top: `${50 + (index - handles.length / 2) * 8}%`, // Stack them vertically with spacing
            opacity: isOpen ? 0.5 : 0.1, // Slightly visible when closed, more visible when open
            pointerEvents: 'auto', // Always allow connections
            zIndex: 999 + index,
          }}
        />
      ))}
      
      {/* Dropdown menu for visual reference */}
      {isOpen && (
        <div className="handle-overflow-dropdown">
          <div className="handle-overflow-header">
            <span>Select Option ({handles.length})</span>
            <button 
              className="handle-overflow-close"
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
            >
              ×
            </button>
          </div>
          <div className="handle-overflow-list">
            {handles.map((handle, index) => (
              <div
                key={handle.id || index}
                className="handle-overflow-item"
                title={`Click to connect to: ${handle.label || handle.id}`}
              >
                <div 
                  className="handle-overflow-indicator"
                  style={{ backgroundColor: nodeColor }}
                />
                <span className="handle-overflow-label">
                  {handle.label || handle.id || `Option ${index + 1}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

HandleOverflowMenu.displayName = 'HandleOverflowMenu';

export default HandleOverflowMenu;

