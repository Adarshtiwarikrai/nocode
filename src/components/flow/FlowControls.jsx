import { useReactFlow } from '@xyflow/react';

export default function FlowControls({ onFitView, onZoomIn, onZoomOut, getZoom }) {
  const { fitView, zoomIn, zoomOut, getZoom: getZoomLevel } = useReactFlow();

  return {
    fitView: () => {
      fitView();
      onFitView?.();
    },
    zoomIn: () => {
      zoomIn();
      onZoomIn?.();
    },
    zoomOut: () => {
      zoomOut();
      onZoomOut?.();
    },
    getZoom: () => getZoomLevel(),
  };
}

