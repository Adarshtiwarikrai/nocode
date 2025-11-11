import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import './BranchNode.css';

const BranchNode = memo(({ data, selected }) => {
  const { label, condition, branchType, color = '#2196F3' } = data;

  return (
    <div 
      className={`branch-node ${selected ? 'selected' : ''} branch-${branchType}`} 
      style={{ 
        borderColor: color,
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="node-handle node-handle-input"
        style={{ top: '50%' }}
      />
      
      <div className="branch-content">
        <div className="branch-label">{label}</div>
        <div className="branch-condition">{condition || 'No condition'}</div>
      </div>
      
      <Handle
        type="source"
        position={Position.Right}
        className="node-handle node-handle-output"
        style={{ top: '50%' }}
      />
    </div>
  );
});

BranchNode.displayName = 'BranchNode';

export default BranchNode;

