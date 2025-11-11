import { getBezierPath } from '@xyflow/react';

export default function ConditionalEdge({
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
  const edgeColor = isLoop ? '#9C27B0' : '#666';
  const edgeWidth = isLoop ? 3 : 2;

  return (
    <path
      id={id}
      style={{ ...style, stroke: edgeColor, strokeWidth: edgeWidth }}
      className="react-flow__edge-path"
      d={edgePath}
      markerEnd={markerEnd}
    />
  );
}

