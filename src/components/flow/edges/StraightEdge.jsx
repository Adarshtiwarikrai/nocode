import { BaseEdge } from '@xyflow/react';

export default function StraightEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {},
  markerEnd,
  data,
}) {
  // Calculate straight path manually - simple line from source to target
  const edgePath = `M ${sourceX},${sourceY} L ${targetX},${targetY}`;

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

