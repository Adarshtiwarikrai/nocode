import { memo } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import './BaseNode.css';

const BaseNode = memo(({ data, selected, type, width, height }) => {
  const { label, icon, color = '#2196F3', isEdgeSource } = data;

  return (
    <div 
      className={`base-node ${selected ? 'selected' : ''} ${isEdgeSource ? 'edge-source' : ''}`} 
      style={{ 
        borderTopColor: color,
        width: width || 'auto',
        minWidth: '140px',
        height: height || 'auto',
        minHeight: '70px',
      }}
    >
      <NodeResizer
        color={color}
        isVisible={selected}
        minWidth={120}
        minHeight={60}
      />
      
      <div className="node-header" style={{ backgroundColor: color }}>
        <span className="node-icon">{icon}</span>
        <span className="node-label">{label}</span>
      </div>
      
      <Handle
        type="target"
        position={Position.Left}
        className="node-handle node-handle-input"
        style={{ top: '50%' }}
        isConnectable={true}
        isConnectableStart={false}
        isConnectableEnd={true}
      />
      
      <div className="node-content">
        {data.children}
      </div>
      
      <Handle
        type="source"
        position={Position.Right}
        className="node-handle node-handle-output"
        style={{ top: '50%' }}
        isConnectable={true}
        isConnectableStart={true}
        isConnectableEnd={false}
      />
    </div>
  );
});

BaseNode.displayName = 'BaseNode';

export default BaseNode;

