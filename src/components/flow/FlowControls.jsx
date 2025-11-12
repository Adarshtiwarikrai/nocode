import { useReactFlow } from '@xyflow/react';

export default function FlowControls({ onFitView, onZoomIn, onZoomOut, getZoom }) {
  const { fitView, zoomIn, zoomOut, getZoom: getZoomLevel } = useReactFlow();

  return {
    fitView: () => {
      fitView({ 
        padding: {
          top: 0.1,
          right: 0.1,
          bottom: 0.2,
          left: 0.1
        },
        includeHiddenNodes: false,
        minZoom: 0.01,
        maxZoom: 2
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

