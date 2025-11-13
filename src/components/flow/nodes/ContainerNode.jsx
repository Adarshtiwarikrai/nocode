import { memo, useRef, useEffect, useState, useCallback } from 'react';
import { Handle, Position, NodeResizer, useReactFlow } from '@xyflow/react';
import './ContainerNode.css';

const ContainerNode = memo(({ data, selected, width, height, id }) => {
  const { label, icon, color = '#2196F3', children = [], message, options = [] } = data;
  const isQuickReply = message !== undefined;
  const { updateNode } = useReactFlow();
  
  // Refs for measuring actual content
  const containerRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const optionRefs = useRef([]);
  const [handlePositions, setHandlePositions] = useState([]);
  const measuredHeightRef = useRef(null);
  const resizeObserverRef = useRef(null);
  const isMeasuringRef = useRef(false);
  const lastMeasuredHeightRef = useRef(null);
  
  // For quick reply, use options array if available, otherwise use children
  // Make sure we always use the options array for quick reply nodes
  const quickReplyOptions = isQuickReply ? (options || []) : [];
  
  // Function to measure and update with improved accuracy
  const measureAndUpdate = useCallback(() => {
    if (!isQuickReply || !optionsContainerRef.current || !containerRef.current || quickReplyOptions.length === 0) {
      return;
    }
    
    // Prevent concurrent measurements
    if (isMeasuringRef.current) {
      return;
    }
    
    isMeasuringRef.current = true;
    
    // Wait for next animation frame to ensure DOM is fully stable
    requestAnimationFrame(() => {
      if (!containerRef.current || !optionsContainerRef.current) {
        isMeasuringRef.current = false;
        return;
      }
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerHeight = containerRect.height;
      
      // Measure each option's position - ensure we have all refs
      const positions = [];
      let lastOptionBottom = 0;
      let lastOptionIndex = -1;
      
      // Check if we have all option refs - use querySelector as fallback for many options
      const optionElements = [];
      let allRefsReady = true;
      
      // First try to get refs
      for (let i = 0; i < quickReplyOptions.length; i++) {
        const refEl = optionRefs.current[i];
        if (refEl) {
          optionElements[i] = refEl;
        } else {
          // Fallback: try to find by data attribute
          const fallbackEl = containerRef.current.querySelector(`[data-option-index="${i}"]`);
          if (fallbackEl) {
            optionElements[i] = fallbackEl;
            optionRefs.current[i] = fallbackEl; // Cache it
          } else {
            allRefsReady = false;
          }
        }
      }
      
      // For many options, wait if refs aren't ready
      if (!allRefsReady && quickReplyOptions.length > 15) {
        setTimeout(() => measureAndUpdate(), 150);
        return;
      }
      
      // Measure each option's position
      optionElements.forEach((optionEl, index) => {
        if (optionEl && index < quickReplyOptions.length) {
          const optionRect = optionEl.getBoundingClientRect();
          const containerTop = containerRect.top;
          
          // Calculate position relative to container top
          const optionCenterY = optionRect.top + (optionRect.height / 2) - containerTop;
          const positionPercent = (optionCenterY / containerHeight) * 100;
          
          positions.push(Math.max(5, Math.min(95, positionPercent))); // Clamp between 5% and 95%
          
          // Track the bottom of the last option
          const optionBottom = optionRect.bottom - containerTop;
          if (index === quickReplyOptions.length - 1) {
            lastOptionBottom = optionBottom;
            lastOptionIndex = index;
          }
        }
      });
      
      // Only update if we have positions for all options
      if (positions.length === quickReplyOptions.length) {
        setHandlePositions(positions);
      }
      
      // Measure total content height more accurately
      const messageArea = containerRef.current.querySelector('.container-message-area');
      const messageHeight = messageArea ? messageArea.getBoundingClientRect().height : 70;
      
      const addOptionsBtn = containerRef.current.querySelector('.container-add-options');
      const addOptionsHeight = addOptionsBtn ? addOptionsBtn.getBoundingClientRect().height : 40;
      
      const header = containerRef.current.querySelector('.container-header');
      const headerHeight = header ? header.getBoundingClientRect().height : 40;
      
      // Calculate total needed height with dynamic buffer based on option count
      const contentPadding = 24;
      
      // Use scrollHeight as primary measurement for many options (more reliable)
      const optionsContainerHeight = optionsContainerRef.current ? optionsContainerRef.current.scrollHeight : 0;
      
      // For many options, prefer scrollHeight over lastOptionBottom (more accurate)
      let effectiveLastOptionBottom;
      if (quickReplyOptions.length > 20) {
        // For many options, use scrollHeight which is more reliable
        effectiveLastOptionBottom = optionsContainerHeight > 0 ? optionsContainerHeight : lastOptionBottom;
      } else {
        // For fewer options, use measured position
        effectiveLastOptionBottom = lastOptionBottom > 0 ? lastOptionBottom : optionsContainerHeight;
      }
      
      // Increase buffer significantly for many options
      const dynamicBuffer = quickReplyOptions.length > 30 
        ? 100 + (quickReplyOptions.length - 30) * 3  // Extra 3px per option after 30
        : quickReplyOptions.length > 20
        ? 80 + (quickReplyOptions.length - 20) * 2  // Extra 2px per option after 20
        : 60;
      
      const totalNeededHeight = headerHeight + messageHeight + effectiveLastOptionBottom + addOptionsHeight + contentPadding + dynamicBuffer;
      
      measuredHeightRef.current = totalNeededHeight;
      
      // Update node height only if there's a significant difference (prevent vibration)
      const currentHeight = height || 0;
      const heightDifference = Math.abs(currentHeight - totalNeededHeight);
      const threshold = 10; // Only update if difference is more than 10px
      
      // Only update if:
      // 1. Current height is significantly smaller than needed, OR
      // 2. We haven't measured this height before (first measurement)
      if (currentHeight < totalNeededHeight - threshold || lastMeasuredHeightRef.current !== totalNeededHeight) {
        // Only update if the new height is different enough from last update
        if (!lastMeasuredHeightRef.current || Math.abs(lastMeasuredHeightRef.current - totalNeededHeight) >= threshold) {
          updateNode(id, { height: totalNeededHeight });
          lastMeasuredHeightRef.current = totalNeededHeight;
        }
      }
      
      isMeasuringRef.current = false;
    });
  }, [isQuickReply, quickReplyOptions.length, height, id, updateNode]);
  
  // Reset refs when options change
  useEffect(() => {
    if (!isQuickReply) return;
    
    // Clear old refs when options count changes
    const currentCount = quickReplyOptions.length;
    if (optionRefs.current.length > currentCount) {
      // Remove refs for options that no longer exist
      for (let i = currentCount; i < optionRefs.current.length; i++) {
        delete optionRefs.current[i];
      }
    }
  }, [isQuickReply, quickReplyOptions.length]);
  
  // Initial measurement when options change - fewer passes but more accurate
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0) {
      return;
    }
    
    // Reset measurement flag when options change
    isMeasuringRef.current = false;
    lastMeasuredHeightRef.current = null;
    
    // For many options, use fewer but more spaced out passes to prevent vibration
    const delays = quickReplyOptions.length > 30 
      ? [300, 600]  // Only 2 passes with longer delays for many options
      : quickReplyOptions.length > 20
      ? [200, 500]
      : [100, 300];
    
    const timeouts = [];
    
    delays.forEach((delay) => {
      const timeout = setTimeout(() => {
        if (!isMeasuringRef.current) {
          measureAndUpdate();
        }
      }, delay);
      timeouts.push(timeout);
    });
    
    return () => {
      timeouts.forEach(timeout => clearTimeout(timeout));
    };
  }, [isQuickReply, quickReplyOptions.length, measureAndUpdate]);
  
  // Re-measure when height changes (after React Flow updates it) - but debounced
  useEffect(() => {
    if (!isQuickReply || quickReplyOptions.length === 0 || !height) {
      return;
    }
    
    // Only re-measure if height changed significantly (prevent feedback loops)
    const heightChanged = lastMeasuredHeightRef.current === null || 
                         Math.abs(height - lastMeasuredHeightRef.current) > 5;
    
    if (!heightChanged) {
      return; // Height hasn't changed enough, skip re-measurement
    }
    
    // Debounce re-measurement to prevent vibration
    const remeasureTimeout = setTimeout(() => {
      // Only measure once, not multiple times
      measureAndUpdate();
    }, 200); // Longer delay to prevent rapid re-measurements
    
    return () => {
      clearTimeout(remeasureTimeout);
    };
  }, [height, isQuickReply, quickReplyOptions.length, measureAndUpdate]);
  
  // Setup ResizeObserver to watch for container size changes with strong debouncing
  useEffect(() => {
    if (!isQuickReply || !containerRef.current) {
      return;
    }
    
    let resizeTimeout;
    let lastObservedHeight = null;
    
    // Create ResizeObserver to watch for size changes with strong debouncing
    resizeObserverRef.current = new ResizeObserver((entries) => {
      if (!entries[0]) return;
      
      const newHeight = entries[0].contentRect.height;
      
      // Only trigger if height changed significantly (prevent micro-adjustments)
      if (lastObservedHeight !== null && Math.abs(newHeight - lastObservedHeight) < 5) {
        return; // Height change too small, ignore
      }
      
      lastObservedHeight = newHeight;
      
      // Strong debounce to prevent vibration
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        // Only measure if not already measuring
        if (!isMeasuringRef.current) {
          measureAndUpdate();
        }
      }, 300); // Longer debounce delay
    });
    
    resizeObserverRef.current.observe(containerRef.current);
    
    return () => {
      clearTimeout(resizeTimeout);
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
    };
  }, [isQuickReply, measureAndUpdate]);

  return (
    <div 
      ref={containerRef}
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

