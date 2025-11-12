import { memo, useEffect, useRef, useCallback } from 'react';
import { ReactFlow, Background, Controls, MiniMap, useReactFlow } from '@xyflow/react';

export function useFlowControls() {
  const { fitView, zoomIn, zoomOut, getZoom } = useReactFlow();

  return {
    fitView: useCallback(() => {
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
    }, [fitView]),
    zoomIn: useCallback(() => {
      zoomIn();
    }, [zoomIn]),
    zoomOut: useCallback(() => {
      zoomOut();
    }, [zoomOut]),
    getZoom: useCallback(() => {
      return getZoom();
    }, [getZoom]),
  };
}

// Inner component that has access to React Flow context
const FlowCanvasInner = memo(function FlowCanvasInner({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onEdgeClick,
  onPaneClick,
  onMove,
  nodeTypes,
  edgeTypes,
  onControlsReady,
  darkMode,
  onDropNode,
}) {
  const controls = useFlowControls();
  const controlsReadyRef = useRef(false);
  const reactFlowInstance = useReactFlow();
  
  useEffect(() => {
    if (!controlsReadyRef.current && controls) {
      onControlsReady(controls);
      controlsReadyRef.current = true;
    }
  }, [controls, onControlsReady]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    try {
      const data = JSON.parse(event.dataTransfer.getData('application/json'));
      if (data && data.id && onDropNode) {
        const reactFlowBounds = event.currentTarget.getBoundingClientRect();
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX - reactFlowBounds.left,
          y: event.clientY - reactFlowBounds.top,
        });
        onDropNode(data.id, position);
      }
    } catch (error) {
      console.error('Error parsing drop data:', error);
    }
  }, [onDropNode, reactFlowInstance]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={onNodeClick}
      onEdgeClick={onEdgeClick}
      onPaneClick={onPaneClick}
      onMove={onMove}
      onDragOver={onDragOver}
      onDrop={onDrop}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
      minZoom={0.01}
      maxZoom={2}
      defaultViewport={{ x: 0, y: 0, zoom: 1 }}
      deleteKeyCode={null}
      multiSelectionKeyCode={null}
      connectionMode="loose"
      defaultEdgeOptions={{ type: 'conditional' }}
      onConnectStart={undefined}
      onConnectEnd={undefined}
      isValidConnection={(connection) => {
        // Allow all connections - we handle duplicates in onConnect
        return true;
      }}
    >
      <Background />
      <Controls />
      <MiniMap />
    </ReactFlow>
  );
});

export default FlowCanvasInner;
