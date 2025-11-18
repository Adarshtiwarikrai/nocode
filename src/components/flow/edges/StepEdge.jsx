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
  
  let stepX, stepY;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    stepX = sourceX + dx / 2;
    stepY = sourceY;
  } else {
    stepX = sourceX;
    stepY = sourceY + dy / 2;
  }
  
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

