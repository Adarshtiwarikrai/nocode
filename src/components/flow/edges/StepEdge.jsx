import { BaseEdge } from '@xyflow/react';

export default function StepEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}) {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  
  // Smoothness factor - controls how rounded the corners are (in pixels)
  const smoothness = Math.min(30, Math.min(Math.abs(dx), Math.abs(dy)) * 0.3);
  
  let stepX, stepY;
  let beforeCornerX, beforeCornerY, afterCornerX, afterCornerY;
  let control1X, control1Y, control2X, control2Y;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal step - edge goes horizontal first, then vertical
    stepX = sourceX + dx / 2;
    stepY = sourceY;
    
    // Points just before and after the corner for smooth transition
    beforeCornerX = stepX - smoothness;
    beforeCornerY = sourceY;
    afterCornerX = stepX + smoothness;
    afterCornerY = targetY;
    
    // Control points positioned to create smooth rounded corner
    // Control points are at the corner to create a smooth arc
    control1X = stepX;
    control1Y = sourceY + (targetY > sourceY ? smoothness : -smoothness);
    control2X = stepX;
    control2Y = targetY;
  } else {
    // Vertical step - edge goes vertical first, then horizontal
    stepX = sourceX;
    stepY = sourceY + dy / 2;
    
    // Points just before and after the corner for smooth transition
    beforeCornerX = sourceX;
    beforeCornerY = stepY - smoothness;
    afterCornerX = targetX;
    afterCornerY = stepY + smoothness;
    
    // Control points positioned to create smooth rounded corner
    // Control points are at the corner to create a smooth arc
    control1X = sourceX;
    control1Y = stepY;
    control2X = sourceX + (targetX > sourceX ? smoothness : -smoothness);
    control2Y = stepY;
  }
  
  // Use cubic Bezier curves for smooth rounded corners
  // Path: Move to source, line to before corner, curve around corner, line to target
  const edgePath = `M ${sourceX},${sourceY} L ${beforeCornerX},${beforeCornerY} C ${control1X},${control1Y} ${control2X},${control2Y} ${afterCornerX},${afterCornerY} L ${targetX},${targetY}`;

  const isLoop = data?.isLoop || false;
  const edgeColor = isLoop ? '#9C27B0' : (data?.color || '#666');
  const edgeWidth = isLoop ? 3 : (data?.width || 2);

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={{ ...style, stroke: edgeColor, strokeWidth: edgeWidth }}
      markerEnd={markerEnd}
    />
  );
}

