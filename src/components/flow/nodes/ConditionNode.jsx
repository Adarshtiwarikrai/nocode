import { memo, useMemo } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { calculateMinNodeSize } from './utils/nodeSizeCalculator';
import BaseNode from './BaseNode';
import './ConditionNode.css';

const ConditionNode = memo(({ data, selected, width, height, id }) => {
  const { ifCondition, elseIfConditions = [], elseNode } = data;
  const hasConnections = data.connections || {};
  
  // Calculate total handle count
  const handleCount = (ifCondition ? 1 : 0) + elseIfConditions.length + (elseNode ? 1 : 0);
  
  // Calculate required size based on handle count
  const { minWidth, minHeight } = useMemo(() => 
    calculateMinNodeSize({
      handleCount: handleCount,
      handleSpacingPercent: 15, // Condition uses 15% spacing between handles
      baseMinWidth: 180,
      baseMinHeight: 100,
    }), 
    [handleCount]
  );
  
  // Build handle list with positions
  const allHandles = [];
  if (ifCondition) {
    allHandles.push({ id: 'if', label: 'IF', position: 30 });
  }
  elseIfConditions.forEach((_, index) => {
    allHandles.push({ id: `elseif-${index}`, label: `ELSE IF ${index + 1}`, position: 40 + (index * 15) });
  });
  if (elseNode) {
    allHandles.push({ id: 'else', label: 'ELSE', position: null, isBottom: true });
  }

  return (
    <div 
      className={`condition-node ${selected ? 'selected' : ''}`} 
      style={{ 
        borderColor: data.color || '#2196F3',
        width: width || 'auto',
        minWidth: `${minWidth}px`,
        height: height || 'auto',
        minHeight: `${minHeight}px`,
      }}
    >
      <NodeResizer
        color={data.color || '#2196F3'}
        isVisible={selected}
        minWidth={minWidth}
        minHeight={minHeight}
        maxWidth={undefined}
        maxHeight={undefined}
      />
      <div className="node-header" style={{ backgroundColor: data.color || '#2196F3' }}>
        <span className="node-icon">❓</span>
        <span className="node-label">{data.label || 'If-Else'}</span>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="node-handle node-handle-input"
      />

      <div className="condition-content">
        {/* IF Branch */}
        {ifCondition && (
          <div className="condition-branch">
            <span className="branch-label">IF:</span>
            <span className="branch-condition">{ifCondition}</span>
            {hasConnections.if && <span className="branch-connected">●</span>}
          </div>
        )}

        {/* ELSE IF Branches */}
        {elseIfConditions.map((elseIf, index) => (
          <div key={index} className="condition-branch">
            <span className="branch-label">ELSE IF {index + 1}:</span>
            <span className="branch-condition">{elseIf.condition || 'No condition'}</span>
            {hasConnections[`elseif-${index}`] && <span className="branch-connected">●</span>}
          </div>
        ))}

        {/* ELSE Branch */}
        {elseNode && (
          <div className="condition-branch">
            <span className="branch-label">ELSE:</span>
            <span className="branch-condition">Default</span>
            {hasConnections.else && <span className="branch-connected">●</span>}
          </div>
        )}
      </div>

      {/* All Handles */}
      {allHandles.map((handle) => (
        <Handle
          key={handle.id}
          type="source"
          position={Position.Right}
          id={handle.id}
          className="node-handle condition-handle"
          style={handle.isBottom ? { bottom: '20%' } : { top: `${handle.position}%` }}
        />
      ))}
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';

export default ConditionNode;

