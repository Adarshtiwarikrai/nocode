/**
 * Calculate minimum node dimensions based on handle count
 * Handles are positioned at percentages: first at 30%, then +12% for each subsequent
 * 
 * @param {number} handleCount - Number of source handles (output handles)
 * @param {number} handleSpacingPercent - Spacing between handles in percentage (default: 12)
 * @param {number} handleSize - Size of each handle in pixels (default: 14)
 * @param {number} headerHeight - Height of node header in pixels (default: 40)
 * @param {number} padding - Padding around handles in pixels (default: 20)
 * @param {number} baseMinWidth - Base minimum width in pixels (default: 150)
 * @param {number} baseMinHeight - Base minimum height in pixels (default: 80)
 * @returns {Object} { minWidth, minHeight, requiredHeight }
 */
export function calculateMinNodeSize({
  handleCount = 0,
  handleSpacingPercent = 12, // percentage spacing between handles (QuickReply uses 12%)
  handleSize = 14,
  headerHeight = 40,
  padding = 20,
  baseMinWidth = 150,
  baseMinHeight = 80,
}) {
  if (handleCount === 0) {
    return {
      minWidth: baseMinWidth,
      minHeight: baseMinHeight,
      requiredHeight: baseMinHeight,
    };
  }
  
  // Calculate minimum height based on actual content needs
  // For QuickReply nodes, we need space for:
  // - Header: 40px
  // - Content padding: 16px (8px top + 8px bottom)
  // - Message area: ~40px (message text + border + margins)
  // - Each option display: ~28px (text ~14px + padding 8px + gap 6px = ~28px)
  // - Bottom space for last handle: ~30px
  
  // Content area requirements - VERY generous values to prevent scrolling and ensure stability
  // These are intentionally large to account for all edge cases and prevent options going outside
  const contentPadding = 28; // Increased padding (8px top + 8px bottom + extra buffer)
  const messageAreaHeight = 55; // Message text + border + margins (very generous)
  const optionItemHeight = 42; // Each option item (VERY generous - accounts for text wrapping, padding, gap, browser differences)
  const bottomSpace = 70; // Space below last option for handle visibility + extra buffer to prevent options going outside
  
  // Calculate height needed for content
  const contentHeight = contentPadding + messageAreaHeight + (handleCount * optionItemHeight) + bottomSpace;
  
  // Total height needed
  const requiredHeight = headerHeight + contentHeight;
  
  // Also check percentage-based requirement for handle positioning
  // Last handle position: 30% + (handleCount - 1) * handleSpacingPercent%
  const firstHandlePosition = 30;
  const lastHandlePosition = firstHandlePosition + (handleCount - 1) * handleSpacingPercent;
  
  // Ensure last handle has enough room below it (percentage-based check)
  // This is critical for many options - the percentage calculation ensures handles fit
  let minHeightFromPercentage = requiredHeight;
  if (lastHandlePosition < 98 && handleCount > 0) {
    // The last handle is positioned at lastHandlePosition% from the top
    // We need enough space below it for the handle to be visible and usable
    const spaceBelowHandle = bottomSpace + handleSize + 20; // Extra buffer for handle visibility
    
    // Calculate the minimum height needed so that:
    // height * (1 - lastHandlePosition/100) >= spaceBelowHandle
    // Solving: height >= spaceBelowHandle / (1 - lastHandlePosition/100)
    
    // But we also need to account for all the content above the last handle
    // The content takes up: header + contentPadding + messageAreaHeight + (all options)
    const contentAboveLastHandle = headerHeight + contentPadding + messageAreaHeight + (handleCount * optionItemHeight);
    
    // The last handle is at lastHandlePosition%, so content above it should fit in that percentage
    // But we also need space below, so total height = contentAbove + spaceBelow
    // However, since handles are percentage-based, we need to ensure:
    // height * (lastHandlePosition/100) >= contentAbove (approximately)
    // AND height * (1 - lastHandlePosition/100) >= spaceBelow
    
    // More accurate: ensure the space below the last handle is sufficient
    // height = (contentAbove + spaceBelow) but adjusted for percentage positioning
    const minHeightForSpaceBelow = spaceBelowHandle / (1 - lastHandlePosition / 100);
    const minHeightForContent = contentAboveLastHandle / (lastHandlePosition / 100);
    
    // Use the larger value to ensure both constraints are met
    minHeightFromPercentage = Math.max(minHeightForSpaceBelow, minHeightForContent);
  }
  
  // Use the larger of the two to ensure both content and handles fit
  // Add VERY generous extra buffer (40px) to prevent any edge cases and scrolling
  // This ensures there's always enough space even with browser rendering differences, font variations, etc.
  const minHeight = Math.max(baseMinHeight, Math.ceil(Math.max(minHeightFromPercentage, requiredHeight)) + 40);
  
  // Width: base width or enough for handles + padding
  const minWidth = Math.max(baseMinWidth, padding * 2 + handleSize * 2);
  
  return {
    minWidth: Math.ceil(minWidth),
    minHeight: minHeight,
    requiredHeight: minHeight,
  };
}


