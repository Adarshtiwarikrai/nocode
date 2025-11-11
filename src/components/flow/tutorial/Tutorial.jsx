import './Tutorial.css';

export default function Tutorial({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="tutorial-overlay" onClick={onClose}>
      <div className="tutorial-content" onClick={(e) => e.stopPropagation()}>
        <h2>Welcome to Flow Builder! 🎉</h2>
        <div className="tutorial-steps">
          <div className="tutorial-step">
            <h3>1. Add Nodes</h3>
            <p>Click "+ Add Node" to add different node types: Text, API, Condition, User Input, Quick Reply, and Delay.</p>
          </div>
          <div className="tutorial-step">
            <h3>2. Connect Nodes</h3>
            <p>Click and drag from the output handle (right side) to the input handle (left side) of another node.</p>
          </div>
          <div className="tutorial-step">
            <h3>3. Edit Nodes</h3>
            <p>Click on a node to select it and edit its properties in the side panel.</p>
          </div>
          <div className="tutorial-step">
            <h3>4. Keyboard Shortcuts</h3>
            <ul>
              <li><strong>Delete</strong> / <strong>Backspace</strong>: Delete selected node</li>
              <li><strong>F</strong>: Fit to view</li>
              <li><strong>Ctrl+Wheel</strong>: Zoom in/out</li>
              <li><strong>Click and drag</strong>: Pan the canvas</li>
            </ul>
          </div>
          <div className="tutorial-step">
            <h3>5. Export & Import</h3>
            <p>Use the toolbar buttons to export your flow as JSON or generate JavaScript code. Import JSON files to restore your flows.</p>
          </div>
        </div>
        <button className="tutorial-close-btn" onClick={onClose}>Got it! ✨</button>
      </div>
    </div>
  );
}

