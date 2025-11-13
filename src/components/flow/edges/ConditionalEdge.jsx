import { BaseEdge, getBezierPath } from '@xyflow/react';

export default function SmoothEdge({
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
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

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

