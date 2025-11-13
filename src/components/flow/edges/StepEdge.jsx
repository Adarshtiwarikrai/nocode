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
  // Calculate step path manually (orthogonal/right-angle)
  // This creates a path with a right angle in the middle
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  
  // Calculate the step point - go horizontal first, then vertical
  // or vertical first, then horizontal, depending on which is longer
  let stepX, stepY;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal movement is larger - go horizontal first
    stepX = sourceX + dx / 2;
    stepY = sourceY;
  } else {
    // Vertical movement is larger - go vertical first
    stepX = sourceX;
    stepY = sourceY + dy / 2;
  }
  
  // Create path: Move to source, Line to step point, Line to target
  const edgePath = `M ${sourceX},${sourceY} L ${stepX},${stepY} L ${targetX},${targetY}`;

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

