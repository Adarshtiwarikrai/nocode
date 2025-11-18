import { memo, useRef, useEffect, useState, useCallback } from 'react';
import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import './ContainerNode.css';

const ContainerNode = memo(({ data, selected, width, height, id }) => {
  const { label, icon, color = '#2196F3', children = [], message, options = [], isEdgeSource } = data;
  const isQuickReply = message !== undefined;
  const { updateNode, getZoom } = useReactFlow();
  
  const containerRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const optionRefs = useRef([]);
  const [handlePositions, setHandlePositions] = useState([]);
  const isMeasuringRef = useRef(false);
  const lastMeasuredHeightRef = useRef(null);
  const lastZoomRef = useRef(null);
  const lastManualHeightRef = useRef(null);
  
  const quickReplyOptions = isQuickReply ? (options || []) : [];
  
  const measureHandlePositions = useCallback(() => {
    if (!isQuickReply || !optionsContainerRef.current || !containerRef.current || quickReplyOptions.length === 0) {
      return;
    }
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!containerRef.current || !optionsContainerRef.current) return;
        
        const currentZoom = getZoom();
        lastZoomRef.current = currentZoom;
        
        const containerRect = containerRef.current.getBoundingClientRect();
        
        let containerHeight = height || 0;
        
        if (!containerHeight || containerHeight < 100) {
          containerHeight = containerRect.height / currentZoom;
        }
      
      const positions = [];
      
      for (let i = 0; i < quickReplyOptions.length; i++) {
        const refEl = optionRefs.current[i];
        if (!refEl) {
          const fallbackEl = containerRef.current.querySelector(`[data-option-index="${i}"]`);
          if (fallbackEl) {
            optionRefs.current[i] = fallbackEl;
          }
        }
      }
      
      optionRefs.current.forEach((optionEl, index) => {
        if (optionEl && index < quickReplyOptions.length) {
          const optionRect = optionEl.getBoundingClientRect();
          const containerTop = containerRect.top;
          
          const optionTopScreen = optionRect.top - containerTop;
          const optionHeightScreen = optionRect.height;
          
          const optionTopFlow = optionTopScreen / currentZoom;
          const optionHeightFlow = optionHeightScreen / currentZoom;
          
          const optionCenterYFlow = optionTopFlow + (optionHeightFlow / 2);
          
          const positionPercent = (optionCenterYFlow / containerHeight) * 100;
          
          const clampedPercent = Math.max(8, Math.min(92, positionPercent));
          positions.push(clampedPercent);
        }
      });
      
        if (positions.length === quickReplyOptions.length) {
          setHandlePositions(positions);
        }
      });
    });
  }, [isQuickReply, quickReplyOptions.length, getZoom, height]);
  
  const safetyCheckHeight = useCallback(() => {
    if (!isQuickReply || !optionsContainerRef.current || !containerRef.current || quickReplyOptions.length === 0) {
      return;
    }
    
    if (isMeasuringRef.current) {
      return;
    }
    
    isMeasuringRef.current = true;
    
    setTimeout(() => {
      if (!containerRef.current || !optionsContainerRef.current) {
        isMeasuringRef.current = false;
        return;
      }
      
      const currentZoom = getZoom();
      
      const optionsContainerHeightScreen = optionsContainerRef.current.scrollHeight;
      const optionsContainerHeight = optionsContainerHeightScreen;
      
      const messageArea = containerRef.current.querySelector('.container-message-area');
      const messageHeightScreen = messageArea ? messageArea.getBoundingClientRect().height : 70;
      const messageHeight = messageHeightScreen / currentZoom;
      
      const addOptionsBtn = containerRef.current.querySelector('.container-add-options');
      const addOptionsHeightScreen = addOptionsBtn ? addOptionsBtn.getBoundingClientRect().height : 40;
      const addOptionsHeight = addOptionsHeightScreen / currentZoom;
      
      const header = containerRef.current.querySelector('.container-header');
      const headerHeightScreen = header ? header.getBoundingClientRect().height : 40;
      const headerHeight = headerHeightScreen / currentZoom;
      
      const contentPadding = 24;
      const safetyBuffer = 40;
      const measuredNeededHeight = headerHeight + messageHeight + optionsContainerHeight + addOptionsHeight + contentPadding + safetyBuffer;
      
      const currentHeight = height || 0;
      const safetyThreshold = 30;
      
      if (currentHeight < measuredNeededHeight - safetyThreshold) {
        updateNode(id, { height: measuredNeededHeight });
        lastMeasuredHeightRef.current = measuredNeededHeight;
      }
      
      isMeasuringRef.current = false;
    }, 300);
  }, [isQuickReply, quickReplyOptions.length, height, id, updateNode, getZoom]);
  
  useEffect(() => {
    if (!isQuickReply) return;
    
    const currentCount = quickReplyOptions.length;
    if (optionRefs.current.length > currentCount) {
      for (let i = currentCount; i < optionRefs.current.length; i++) {
        delete optionRefs.current[i];
      }
    }
  }, [isQuickReply, quickReplyOptions.length]);
  
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    setTimeout(() => {
      measureHandlePositions();
    }, 100);
  }, [isQuickReply, quickReplyOptions.length, measureHandlePositions]);
  
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    let intervalId;
    let lastCheckZoom = getZoom();
    lastZoomRef.current = lastCheckZoom;
    
    intervalId = setInterval(() => {
      const currentZoom = getZoom();
      
      if (lastZoomRef.current !== null && Math.abs(currentZoom - lastZoomRef.current) > 0.01) {
        lastZoomRef.current = currentZoom;
        setTimeout(() => {
          measureHandlePositions();
        }, 100);
      }
    }, 150);
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isQuickReply, quickReplyOptions.length, measureHandlePositions, getZoom]);
  
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0 || !height) {
      return;
    }
    
    const heightChanged = lastManualHeightRef.current !== null && 
                         Math.abs(height - lastManualHeightRef.current) > 5 &&
                         lastMeasuredHeightRef.current !== null &&
                         Math.abs(height - lastMeasuredHeightRef.current) > 10;
    
    if (heightChanged) {
      setTimeout(() => {
        measureHandlePositions();
      }, 100);
      
      lastManualHeightRef.current = height;
    } else {
      lastManualHeightRef.current = height;
    }
  }, [height, isQuickReply, quickReplyOptions.length, measureHandlePositions]);
  
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    isMeasuringRef.current = false;
    
    const timeout = setTimeout(() => {
      safetyCheckHeight();
    }, 400);
    
    return () => clearTimeout(timeout);
  }, [isQuickReply, quickReplyOptions.length, safetyCheckHeight]);

  return (
    <div 
      ref={containerRef}
        className={`container-node ${selected ? 'selected' : ''} ${isQuickReply ? 'quickreply-container' : ''} ${isEdgeSource ? 'edge-source' : ''}`}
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
            <div className="container-message-area">
              <div className="message-preview">
                {message || 'No message'}
              </div>
            </div>
            
            {quickReplyOptions.length > 0 && (
              <div ref={optionsContainerRef} className="container-children">
                {quickReplyOptions.map((option, index) => {
                  const optionText = typeof option === 'string' ? option : (option.text || option.preview || option.label || `Option ${index + 1}`);
                  return (
                    <div 
                      key={option.id || `option-${index}` || index} 
                      ref={(el) => {
                        if (el) {
                          optionRefs.current[index] = el;
                        } else {
                          delete optionRefs.current[index];
                        }
                      }}
                      className="container-child-item"
                      data-option-index={index}
                    >
                      <div className="option-text">{optionText}</div>
                    </div>
                  );
                })}
              </div>
            )}
            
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
      
      {isQuickReply && quickReplyOptions.map((option, index) => {
        const optionId = `option-${index}`;
        
        const handleTopPercent = handlePositions[index] !== undefined 
          ? handlePositions[index]
          : 20 + (index * 5);
        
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

