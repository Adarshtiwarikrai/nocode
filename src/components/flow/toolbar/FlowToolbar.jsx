import { useState } from 'react';
import './FlowToolbar.css';

export default function FlowToolbar({
  onAddNode,
  onDeleteNode,
  selectedNode,
  onExportJSON,
  onImportJSON,
  onExportScript,
  onToggleDarkMode,
  darkMode,
  onFitView,
  onZoomIn,
  onZoomOut,
  zoom,
  onShowTutorial,
  onShowWidgetSettings,
}) {
  const [showAddNodeMenu, setShowAddNodeMenu] = useState(false);

  return (
    <div className="flow-toolbar">
      <div className="toolbar-section">
        <div className="add-node-menu-container">
          <button
            className="add-node-main-btn"
            onClick={() => setShowAddNodeMenu(!showAddNodeMenu)}
          >
            + Add Node
          </button>
          {showAddNodeMenu && (
            <div className="add-node-menu">
              <button className="menu-item" onClick={() => { onAddNode('initializer'); setShowAddNodeMenu(false); }}>
                🚀 Initializer
              </button>
              <button className="menu-item" onClick={() => { onAddNode('quickreply'); setShowAddNodeMenu(false); }}>
                💬 Quick Reply
              </button>
              <button className="menu-item" onClick={() => { onAddNode('text'); setShowAddNodeMenu(false); }}>
                📝 Text Node
              </button>
              <button className="menu-item" onClick={() => { onAddNode('api'); setShowAddNodeMenu(false); }}>
                🌐 API Node
              </button>
              <button className="menu-item" onClick={() => { onAddNode('condition'); setShowAddNodeMenu(false); }}>
                ❓ If-Else Condition
              </button>
              <button className="menu-item" onClick={() => { onAddNode('input'); setShowAddNodeMenu(false); }}>
                ⌨️ User Input
              </button>
              <button className="menu-item" onClick={() => { onAddNode('delay'); setShowAddNodeMenu(false); }}>
                ⏱️ Delay/Wait
              </button>
            </div>
          )}
        </div>

        {selectedNode && (
          <button onClick={() => onDeleteNode(selectedNode.id)} className="delete-btn">
            Delete Node
          </button>
        )}
      </div>

      <div className="toolbar-section toolbar-actions">
        <button
          onClick={onToggleDarkMode}
          className="toolbar-btn"
          title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
        <button
          onClick={onFitView}
          className="toolbar-btn"
          title="Fit to view (Press F)"
        >
          🔍 Fit View
        </button>
        <button
          onClick={onZoomIn}
          className="toolbar-btn"
          title="Zoom in (Ctrl++)"
        >
          ➕
        </button>
        <button
          onClick={onZoomOut}
          className="toolbar-btn"
          title="Zoom out (Ctrl+-)"
        >
          ➖
        </button>
        <span className="zoom-level" title="Current zoom level">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={onShowTutorial}
          className="toolbar-btn"
          title="Show tutorial"
        >
          ❓ Tutorial
        </button>
        <button
          onClick={onExportJSON}
          className="toolbar-btn export-btn"
          title="Export diagram as JSON"
        >
          💾 Export JSON
        </button>
        <label className="toolbar-btn import-btn" title="Import diagram from JSON">
          📂 Import JSON
          <input
            type="file"
            accept=".json"
            onChange={onImportJSON}
            style={{ display: 'none' }}
          />
        </label>
        <button
          onClick={onExportScript}
          className="toolbar-btn export-script-btn"
          title="Generate and download JavaScript script"
        >
          📜 Export Script
        </button>
        <button
          onClick={onShowWidgetSettings}
          className="toolbar-btn widget-settings-btn"
          title="Customize widget UI settings"
        >
          🎨 Widget Settings
        </button>
      </div>
    </div>
  );
}

