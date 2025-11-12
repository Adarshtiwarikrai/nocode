import { useReactFlow } from '@xyflow/react';

export default function FlowControls({ onFitView, onZoomIn, onZoomOut, getZoom }) {
  const { fitView, zoomIn, zoomOut, getZoom: getZoomLevel } = useReactFlow();

  return {
    fitView: () => {
      fitView({ 
        padding: 0.1,
        includeHiddenNodes: false,
        minZoom: 0.01,
        maxZoom: 2,
        duration: 300
      });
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

