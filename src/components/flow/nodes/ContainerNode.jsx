import { memo } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import './ContainerNode.css';

const ContainerNode = memo(({ data, selected, width, height }) => {
  const { label, icon, color = '#2196F3', children = [], message, options = [] } = data;
  const isQuickReply = message !== undefined;
  
  // For quick reply, use options array if available, otherwise use children
  // Make sure we always use the options array for quick reply nodes
  const quickReplyOptions = isQuickReply ? (options || []) : [];

  return (
    <div 
      className={`container-node ${selected ? 'selected' : ''} ${isQuickReply ? 'quickreply-container' : ''}`} 
      style={{ 
        borderTopColor: color,
        width: width || 'auto',
        minWidth: '220px',
        height: height || 'auto',
        minHeight: '140px',
      }}
    >
      <NodeResizer
        color={color}
        isVisible={selected}
        minWidth={200}
        minHeight={120}
      />
      
      <div className="container-header" style={{ backgroundColor: color, background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)` }}>
        <span className="container-icon">{icon}</span>
        <span className="container-label">{label}</span>
      </div>
      
      <Handle
        type="target"
        position={Position.Left}
        className="node-handle node-handle-input"
        style={{ top: '50%' }}
      />
      
      <div className="container-content">
        {isQuickReply && (
          <>
            {/* Message area at top */}
            <div className="container-message-area">
              <div className="message-preview">
                {message || 'No message'}
              </div>
            </div>
            
            {/* Options list - displayed as rectangles inside container */}
            {quickReplyOptions.length > 0 && (
              <div className="container-children">
                {quickReplyOptions.map((option, index) => {
                  const optionText = typeof option === 'string' ? option : (option.text || option.preview || option.label || `Option ${index + 1}`);
                  return (
                    <div key={option.id || `option-${index}` || index} className="container-child-item">
                      <div className="option-text">{optionText}</div>
                    </div>
                  );
                })}
              </div>
            )}
            
            {/* Add options area at bottom */}
            <div className="container-add-options">
              <span className="add-options-text">add options +</span>
            </div>
          </>
        )}
        
        {!isQuickReply && children.length > 0 && (
          <div className="container-children">
            {children.map((child, index) => (
              <div key={child.id || index} className="container-child-item">
                <div className="child-label">{child.label}</div>
                <div className="child-preview">{child.preview || ''}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Connection handles on right edge - one for each option (OUTSIDE container-content) */}
      {isQuickReply && quickReplyOptions.map((option, index) => {
        // Use consistent ID format: option-0, option-1, etc.
        // Make sure each handle has a unique ID for React Flow to recognize them as separate handles
        const optionId = `option-${index}`;
        // Calculate position to align with options:
        // Header is ~40px, message area is ~70px, padding is ~24px total
        // Options start after header + message + padding
        // Each option is ~50px height with 6px gap
        // Better approach: calculate based on actual percentages
        const headerHeight = 40; // ~15% of 200px
        const messageHeight = 70; // ~35% of 200px
        const padding = 24; // ~12% of 200px
        const optionHeight = 50; // ~25% of 200px
        const optionGap = 6;
        
        // Calculate absolute position from top of node
        const absoluteTop = headerHeight + messageHeight + padding + (index * (optionHeight + optionGap)) + (optionHeight / 2);
        // Convert to percentage based on node height (default ~200px, but use actual height if available)
        const nodeHeight = height || 200;
        const handleTopPercent = (absoluteTop / nodeHeight) * 100;
        
        return (
          <Handle
            key={`${data.id || 'container'}-${optionId}`}
            type="source"
            position={Position.Right}
            id={optionId}
            className="node-handle container-option-handle"
            style={{ 
              top: `${handleTopPercent}%`,
              background: color,
              borderColor: color,
            }}
            isConnectable={true}
            isConnectableStart={true}
            isConnectableEnd={false}
          />
        );
      })}
    </div>
  );
});

ContainerNode.displayName = 'ContainerNode';

export default ContainerNode;

