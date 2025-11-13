import { memo, useRef, useEffect, useState, useCallback } from 'react';
import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import './ContainerNode.css';

const ContainerNode = memo(({ data, selected, width, height, id }) => {
  const { label, icon, color = '#2196F3', children = [], message, options = [], isEdgeSource } = data;
  const isQuickReply = message !== undefined;
  const { updateNode, getZoom } = useReactFlow();
  
  // Refs for measuring actual content
  const containerRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const optionRefs = useRef([]);
  const [handlePositions, setHandlePositions] = useState([]);
  const isMeasuringRef = useRef(false);
  const lastMeasuredHeightRef = useRef(null);
  const lastZoomRef = useRef(null);
  const lastManualHeightRef = useRef(null);
  
  // For quick reply, use options array if available, otherwise use children
  // Make sure we always use the options array for quick reply nodes
  const quickReplyOptions = isQuickReply ? (options || []) : [];
  
  // Measure handle positions only (doesn't affect height - no vibration)
  // Zoom-aware: converts screen pixels to flow coordinates
  const measureHandlePositions = useCallback(() => {
    if (!isQuickReply || !optionsContainerRef.current || !containerRef.current || quickReplyOptions.length === 0) {
      return;
    }
    
    // Use double RAF to ensure DOM is fully rendered and layout is complete
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!containerRef.current || !optionsContainerRef.current) return;
        
        // Get current zoom level for accurate measurements
        const currentZoom = getZoom();
        lastZoomRef.current = currentZoom;
        
        // Always get container rect for measuring option positions relative to container
        const containerRect = containerRef.current.getBoundingClientRect();
        
        // Use node's height prop if available (already in flow coordinates, more accurate)
        // Fallback to measured height if height prop is not available
        let containerHeight = height || 0;
        
        if (!containerHeight || containerHeight < 100) {
          // Fallback: measure from DOM and convert to flow coordinates
          // getBoundingClientRect() returns screen pixels, so we need to convert to flow coordinates
          containerHeight = containerRect.height / currentZoom;
        }
      
      // Measure each option's position for handle alignment
      const positions = [];
      
      // Get all option elements
      for (let i = 0; i < quickReplyOptions.length; i++) {
        const refEl = optionRefs.current[i];
        if (!refEl) {
          // Fallback: try to find by data attribute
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
          
          // Measure option position relative to container top (in screen pixels)
          // This gives us the position from the top of the entire node (including header)
          const optionTopScreen = optionRect.top - containerTop;
          const optionHeightScreen = optionRect.height;
          
          // Convert screen coordinates to flow coordinates
          // This accounts for zoom level
          const optionTopFlow = optionTopScreen / currentZoom;
          const optionHeightFlow = optionHeightScreen / currentZoom;
          
          // Calculate the center Y position of the option in flow coordinates
          const optionCenterYFlow = optionTopFlow + (optionHeightFlow / 2);
          
          // Calculate position as percentage of container height (in flow coordinates)
          // React Flow positions handles as a percentage of the node's total height
          // So we need to calculate: (optionCenterY / totalNodeHeight) * 100
          const positionPercent = (optionCenterYFlow / containerHeight) * 100;
          
          // Clamp between 8% and 92% to ensure handles stay within node bounds
          // Using slightly tighter bounds to account for header and padding
          const clampedPercent = Math.max(8, Math.min(92, positionPercent));
          positions.push(clampedPercent);
        }
      });
      
        // Only update if we have positions for all options
        if (positions.length === quickReplyOptions.length) {
          setHandlePositions(positions);
        }
      });
    });
  }, [isQuickReply, quickReplyOptions.length, getZoom, height]);
  
  // One-time safety check: only update height if options are actually going outside
  // Zoom-aware: converts screen pixels to flow coordinates
  const safetyCheckHeight = useCallback(() => {
    if (!isQuickReply || !optionsContainerRef.current || !containerRef.current || quickReplyOptions.length === 0) {
      return;
    }
    
    // Only run once per option count change
    if (isMeasuringRef.current) {
      return;
    }
    
    isMeasuringRef.current = true;
    
    setTimeout(() => {
      if (!containerRef.current || !optionsContainerRef.current) {
        isMeasuringRef.current = false;
        return;
      }
      
      // Get current zoom level for accurate measurements
      const currentZoom = getZoom();
      
      // Measure actual content height in flow coordinates
      // scrollHeight is already in flow coordinates (not affected by zoom)
      // But getBoundingClientRect() returns screen pixels, so we need to convert
      const optionsContainerHeightScreen = optionsContainerRef.current.scrollHeight;
      // scrollHeight is in CSS pixels (flow coordinates), not screen pixels
      // So we don't need to divide by zoom for scrollHeight
      const optionsContainerHeight = optionsContainerHeightScreen;
      
      const messageArea = containerRef.current.querySelector('.container-message-area');
      const messageHeightScreen = messageArea ? messageArea.getBoundingClientRect().height : 70;
      // getBoundingClientRect() returns screen pixels, convert to flow coordinates
      const messageHeight = messageHeightScreen / currentZoom;
      
      const addOptionsBtn = containerRef.current.querySelector('.container-add-options');
      const addOptionsHeightScreen = addOptionsBtn ? addOptionsBtn.getBoundingClientRect().height : 40;
      // Convert screen pixels to flow coordinates
      const addOptionsHeight = addOptionsHeightScreen / currentZoom;
      
      const header = containerRef.current.querySelector('.container-header');
      const headerHeightScreen = header ? header.getBoundingClientRect().height : 40;
      // Convert screen pixels to flow coordinates
      const headerHeight = headerHeightScreen / currentZoom;
      
      const contentPadding = 24;
      const safetyBuffer = 40;
      const measuredNeededHeight = headerHeight + messageHeight + optionsContainerHeight + addOptionsHeight + contentPadding + safetyBuffer;
      
      const currentHeight = height || 0;
      const safetyThreshold = 30; // Only update if difference is >30px (real problem)
      
      // Only update if current height is significantly too small (options going outside)
      if (currentHeight < measuredNeededHeight - safetyThreshold) {
        updateNode(id, { height: measuredNeededHeight });
        lastMeasuredHeightRef.current = measuredNeededHeight;
      }
      
      isMeasuringRef.current = false;
    }, 300); // Single check after render
  }, [isQuickReply, quickReplyOptions.length, height, id, updateNode, getZoom]);
  
  // Reset refs when options change
  useEffect(() => {
    if (!isQuickReply) return;
    
    // Clear old refs when options count changes
    const currentCount = quickReplyOptions.length;
    if (optionRefs.current.length > currentCount) {
      for (let i = currentCount; i < optionRefs.current.length; i++) {
        delete optionRefs.current[i];
      }
    }
  }, [isQuickReply, quickReplyOptions.length]);
  
  // Measure handle positions when options change (doesn't affect height)
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    // Measure handle positions after render (for alignment only)
    // measureHandlePositions already uses double RAF, so just call it directly
    setTimeout(() => {
      measureHandlePositions();
    }, 100);
  }, [isQuickReply, quickReplyOptions.length, measureHandlePositions]);
  
  // Re-measure handle positions when zoom changes (throttled polling)
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    let intervalId;
    let lastCheckZoom = getZoom();
    lastZoomRef.current = lastCheckZoom;
    
    // Check zoom every 150ms (throttled to avoid performance issues)
    intervalId = setInterval(() => {
      const currentZoom = getZoom();
      
      // Only re-measure if zoom actually changed significantly (>1% change)
      if (lastZoomRef.current !== null && Math.abs(currentZoom - lastZoomRef.current) > 0.01) {
        lastZoomRef.current = currentZoom;
        // measureHandlePositions already uses double RAF, so just call it with a delay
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
  
  // Re-measure handle positions when node is manually resized
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0 || !height) {
      return;
    }
    
    // Detect if height changed due to manual resize (not our update)
    const heightChanged = lastManualHeightRef.current !== null && 
                         Math.abs(height - lastManualHeightRef.current) > 5 &&
                         lastMeasuredHeightRef.current !== null &&
                         Math.abs(height - lastMeasuredHeightRef.current) > 10;
    
    if (heightChanged) {
      // Node was manually resized - re-measure handle positions
      // measureHandlePositions already uses double RAF, so just call it with a delay
      setTimeout(() => {
        measureHandlePositions();
      }, 100);
      
      lastManualHeightRef.current = height;
    } else {
      lastManualHeightRef.current = height;
    }
  }, [height, isQuickReply, quickReplyOptions.length, measureHandlePositions]);
  
  // One-time safety check: only if options are going outside (>30px difference)
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    // Reset flag when options change
    isMeasuringRef.current = false;
    
    // Single safety check after render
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
            {/* Message area at top */}
            <div className="container-message-area">
              <div className="message-preview">
                {message || 'No message'}
              </div>
            </div>
            
            {/* Options list - displayed as rectangles inside container */}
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
                          // Clean up if element is removed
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
      
      {/* Connection handles on right edge - positioned based on actual measured option positions */}
      {isQuickReply && quickReplyOptions.map((option, index) => {
        const optionId = `option-${index}`;
        
        // Use measured position if available, otherwise fallback to estimated position
        const handleTopPercent = handlePositions[index] !== undefined 
          ? handlePositions[index]
          : 20 + (index * 5); // Fallback: simple distribution
        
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

