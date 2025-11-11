import { memo } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import './QuickReplyNode.css';

const QuickReplyNode = memo(({ data, selected, width, height }) => {
  const { message, options = [] } = data;
  const hasConnections = data.connections || {};

  return (
    <div 
      className={`quickreply-node ${selected ? 'selected' : ''}`} 
      style={{ 
        borderColor: data.color || '#2196F3',
        width: width || 'auto',
        minWidth: '150px',
        height: height || 'auto',
        minHeight: '80px',
      }}
    >
      <NodeResizer
        color={data.color || '#2196F3'}
        isVisible={selected}
        minWidth={150}
        minHeight={80}
      />
      <div className="node-header" style={{ backgroundColor: data.color || '#2196F3' }}>
        <span className="node-icon">💬</span>
        <span className="node-label">{data.label || 'Quick Reply'}</span>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="node-handle node-handle-input"
      />

      <div className="quickreply-content">
        <div className="quickreply-message">{message || 'No message'}</div>
        {options.map((option, index) => (
          <div key={index} className="quickreply-option">
            <span className="option-text">{option.text || `Option ${index + 1}`}</span>
            {hasConnections[`option-${index}`] && <span className="option-connected">●</span>}
          </div>
        ))}
      </div>

      {/* Option Handles */}
      {options.map((_, index) => (
        <Handle
          key={`option-${index}`}
          type="source"
          position={Position.Right}
          id={`option-${index}`}
          className="node-handle quickreply-handle"
          style={{ top: `${30 + (index * 12)}%` }}
        />
      ))}
    </div>
  );
});

QuickReplyNode.displayName = 'QuickReplyNode';

export default QuickReplyNode;

