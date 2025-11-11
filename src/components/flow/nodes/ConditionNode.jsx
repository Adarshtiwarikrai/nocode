import { memo } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import BaseNode from './BaseNode';
import './ConditionNode.css';

const ConditionNode = memo(({ data, selected, width, height }) => {
  const { ifCondition, elseIfConditions = [], elseNode } = data;
  const hasConnections = data.connections || {};

  return (
    <div 
      className={`condition-node ${selected ? 'selected' : ''}`} 
      style={{ 
        borderColor: data.color || '#2196F3',
        width: width || 'auto',
        minWidth: '180px',
        height: height || 'auto',
        minHeight: '100px',
      }}
    >
      <NodeResizer
        color={data.color || '#2196F3'}
        isVisible={selected}
        minWidth={180}
        minHeight={100}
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

      {/* IF Handle */}
      {ifCondition && (
        <Handle
          type="source"
          position={Position.Right}
          id="if"
          className="node-handle condition-handle"
          style={{ top: '30%' }}
        />
      )}

      {/* ELSE IF Handles */}
      {elseIfConditions.map((_, index) => (
        <Handle
          key={`elseif-${index}`}
          type="source"
          position={Position.Right}
          id={`elseif-${index}`}
          className="node-handle condition-handle"
          style={{ top: `${40 + (index * 15)}%` }}
        />
      ))}

      {/* ELSE Handle */}
      {elseNode && (
        <Handle
          type="source"
          position={Position.Right}
          id="else"
          className="node-handle condition-handle"
          style={{ bottom: '20%' }}
        />
      )}
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';

export default ConditionNode;

