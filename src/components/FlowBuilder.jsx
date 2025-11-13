import { useState, useCallback, useMemo, useEffect, useRef, memo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { generateWidgetScript, downloadAsScript } from '../utils/codeGenerator';
import { nodeTypes } from './flow/nodes';
import { edgeTypes } from './flow/edges';
import { calculateMinNodeSize } from './flow/nodes/utils/nodeSizeCalculator';
import FlowToolbar from './flow/toolbar/FlowToolbar';
import NodePropertiesPanel from './flow/panels/NodePropertiesPanel';
import WidgetSettingsPanel from './flow/panels/WidgetSettingsPanel';
import NodeSidebar from './flow/sidebar/NodeSidebar';
import TextModal from './flow/modals/TextModal';
import ApiModal from './flow/modals/ApiModal';
import ConditionModal from './flow/modals/ConditionModal';
import InputModal from './flow/modals/InputModal';
import Tutorial from './flow/tutorial/Tutorial';
import FlowCanvasInner from './flow/FlowCanvas';
import './FlowBuilder.css';

// Convert old node format to React Flow format
const convertToReactFlowNode = (oldNode) => {
  return {
    id: oldNode.id,
    type: oldNode.type,
    position: { x: oldNode.x || 0, y: oldNode.y || 0 },
    style: {
      width: oldNode.width || undefined,
      height: oldNode.height || undefined,
    },
    data: {
      label: oldNode.label || '',
      icon: oldNode.icon || '📝',
      color: oldNode.color || '#2196F3',
      ...Object.keys(oldNode).reduce((acc, key) => {
        if (!['id', 'type', 'x', 'y', 'width', 'height', 'label', 'icon', 'color'].includes(key)) {
          acc[key] = oldNode[key];
        }
        return acc;
      }, {}),
    },
    resizable: true,
  };
};

// Convert React Flow node to old format for code generation
const convertFromReactFlowNode = (rfNode) => {
  return {
    id: rfNode.id,
    type: rfNode.type,
    label: rfNode.data.label || '',
    icon: rfNode.data.icon || '📝',
    color: rfNode.data.color || '#2196F3',
    x: rfNode.position.x,
    y: rfNode.position.y,
    width: rfNode.width || rfNode.style?.width,
    height: rfNode.height || rfNode.style?.height,
    ...Object.keys(rfNode.data).reduce((acc, key) => {
      if (!['label', 'icon', 'color'].includes(key)) {
        acc[key] = rfNode.data[key];
      }
      return acc;
    }, {}),
  };
};

// Convert old connection format to React Flow edge format
const convertToReactFlowEdge = (oldConn, nodes) => {
  const sourceNode = nodes.find(n => n.id === oldConn.from);
  const targetNode = nodes.find(n => n.id === oldConn.to);
  
  if (!sourceNode || !targetNode) return null;

  // Ensure edge has a unique ID - generate one if not present
  const edgeId = oldConn.id || `edge-${oldConn.from}-${oldConn.branch || 'default'}-${oldConn.to}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  return {
    id: edgeId,
    source: oldConn.from,
    target: oldConn.to,
    sourceHandle: oldConn.branch || null,
    targetHandle: null,
    type: 'conditional',
    data: {
      branch: oldConn.branch || null,
      isLoop: oldConn.isLoop || false,
      loopIterations: oldConn.loopIterations || 5,
      color: oldConn.color || '#666', // Preserve edge color
      width: oldConn.width || 2, // Preserve edge width
    },
  };
};

// Convert React Flow edge to old format
const convertFromReactFlowEdge = (rfEdge) => {
  return {
    id: rfEdge.id,
    from: rfEdge.source,
    to: rfEdge.target,
    branch: rfEdge.sourceHandle || null, // Preserve sourceHandle as branch (e.g., "option-0", "option-1")
    sourceHandle: rfEdge.sourceHandle || null, // Also preserve sourceHandle directly for code generator
    isLoop: rfEdge.data?.isLoop || false,
    loopIterations: rfEdge.data?.loopIterations || 5,
    color: rfEdge.data?.color || '#666', // Preserve edge color
    width: rfEdge.data?.width || 2, // Preserve edge width
  };
};

export default function FlowBuilder({ nodes: initialNodes, setNodes: setInitialNodes, connections: initialConnections, setConnections: setInitialConnections }) {
  // Convert initial nodes and edges to React Flow format (only on mount - use ref to prevent re-initialization)
  const hasInitializedRef = useRef(false);
  const initialReactFlowNodesRef = useRef(null);
  const initialReactFlowEdgesRef = useRef(null);

  if (!hasInitializedRef.current) {
    initialReactFlowNodesRef.current = initialNodes.map(convertToReactFlowNode);
    initialReactFlowEdgesRef.current = initialConnections
      .map(conn => convertToReactFlowEdge(conn, initialNodes))
      .filter(Boolean);
    hasInitializedRef.current = true;
  }

  // Initialize React Flow state (only once on mount - never re-initialize)
  const [nodes, setNodes, onNodesChangeBase] = useNodesState(initialReactFlowNodesRef.current);
  
  // Custom onNodesChange that enforces minimum sizes on resize
  const onNodesChange = useCallback((changes) => {
    // Apply changes first
    onNodesChangeBase(changes);
    
    // Always enforce minimum sizes on every change (to catch all resize attempts)
    // This ensures nodes can't be resized below minimum
    requestAnimationFrame(() => {
        setNodes((nds) => {
          let needsUpdate = false;
          const updated = nds.map((node) => {
            // Quick Reply Node (legacy) or Container Node with Quick Reply
            if (node.type === 'quickreply' || (node.type === 'container' && node.data.message !== undefined)) {
              const options = node.data.options || [];
              const { minHeight, minWidth } = calculateMinNodeSize({
                handleCount: options.length,
                handleSpacingPercent: 12,
                baseMinHeight: 80,
                baseMinWidth: 150,
              });
              
              const currentHeight = node.height || minHeight;
              const currentWidth = node.width || minWidth;
              const newHeight = currentHeight < minHeight ? minHeight : currentHeight;
              const newWidth = currentWidth < minWidth ? minWidth : currentWidth;
              
              if (newHeight !== currentHeight || newWidth !== currentWidth) {
                needsUpdate = true;
                return { ...node, height: newHeight, width: newWidth };
              }
            }
            
            // Condition Node
            if (node.type === 'condition') {
              const ifCondition = node.data.ifCondition;
              const elseIfConditions = node.data.elseIfConditions || [];
              const elseNode = node.data.elseNode;
              const handleCount = (ifCondition ? 1 : 0) + elseIfConditions.length + (elseNode ? 1 : 0);
              
              const { minHeight, minWidth } = calculateMinNodeSize({
                handleCount: handleCount,
                handleSpacingPercent: 15,
                baseMinHeight: 100,
                baseMinWidth: 180,
              });
              
              const currentHeight = node.height || minHeight;
              const currentWidth = node.width || minWidth;
              const newHeight = currentHeight < minHeight ? minHeight : currentHeight;
              const newWidth = currentWidth < minWidth ? minWidth : currentWidth;
              
              if (newHeight !== currentHeight || newWidth !== currentWidth) {
                needsUpdate = true;
                return { ...node, height: newHeight, width: newWidth };
              }
            }
            
            return node;
          });
          
          return needsUpdate ? updated : nds;
        });
      });
  }, [onNodesChangeBase, setNodes]);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialReactFlowEdgesRef.current);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [edgeType, setEdgeType] = useState('smooth'); // 'smooth', 'straight', or 'step'
  const [edgeColor, setEdgeColor] = useState('#666'); // Default edge color
  const [edgeWidth, setEdgeWidth] = useState(2); // Default edge width
  const [showPropertiesPanel, setShowPropertiesPanel] = useState(false);
  const [showWidgetSettings, setShowWidgetSettings] = useState(false);
  const [widgetSettings, setWidgetSettings] = useState({
    widgetWidth: 30,
    widgetHeight: 100,
    widgetPosition: 'bottom-right',
    widgetSpacing: 5,
    backgroundColor: '#ffffff',
    headerBackgroundColor: '#2196F3',
    botMessageColor: '#2196F3',
    botMessageTextColor: '#ffffff',
    userMessageColor: '#e0e0e0',
    userMessageTextColor: '#333333',
    quickReplyBgColor: '#e0e0e0',
    quickReplyBorderColor: '#ddd',
    botIcon: '💬',
    botIconImage: null,
    botIconWidth: 8,
    botIconHeight: 8,
    buttonIcon: '💬',
    buttonImage: null,
    textSize: 14,
  });

  // Modal states
  const [showTextModal, setShowTextModal] = useState(false);
  const [textConfig, setTextConfig] = useState({ text: '', label: 'Text Node' });
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiConfig, setApiConfig] = useState({ method: 'GET', url: '', parameters: [] });
  const [showConditionModal, setShowConditionModal] = useState(false);
  const [conditionConfig, setConditionConfig] = useState({
      ifCondition: '', 
      ifNode: null, 
      elseIfConditions: [],
    elseNode: null,
  });
  const [showInputModal, setShowInputModal] = useState(false);
  const [inputConfig, setInputConfig] = useState({ variableName: '', prompt: '', label: 'User Input' });
  const [showTutorial, setShowTutorial] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [flowControls, setFlowControls] = useState(null);
  const [isEdgeMode, setIsEdgeMode] = useState(false);
  const [edgeSourceNode, setEdgeSourceNode] = useState(null);
  const isSyncingRef = useRef(false);
  const syncTimeoutRef = useRef(null);

  // Sync to parent helper - ONLY called explicitly on user actions
  // Uses refs to access current nodes/edges without causing re-renders
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  
  // Update refs when nodes/edges change (this doesn't cause re-renders)
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);
  
  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  // Auto-resize nodes when options/conditions change
  const prevNodesDataRef = useRef(new Map());
  useEffect(() => {
    setNodes((nds) => {
      let updated = false;
      const updatedNodes = nds.map((node) => {
        // Quick Reply Node
        if (node.type === 'quickreply') {
          const options = node.data.options || [];
          const optionsKey = JSON.stringify(options.map(o => o.text || ''));
          const prevKey = prevNodesDataRef.current.get(node.id);
          
          // Only update if options actually changed
          if (prevKey !== optionsKey) {
            prevNodesDataRef.current.set(node.id, optionsKey);
            
            const { requiredHeight } = calculateMinNodeSize({
              handleCount: options.length,
              handleSpacingPercent: 12,
              baseMinHeight: 80,
            });
            
            const currentHeight = node.height || 80;
            if (currentHeight < requiredHeight) {
              updated = true;
              return { ...node, height: requiredHeight };
            }
          }
        }
        
        // Condition Node
        if (node.type === 'condition') {
          const ifCondition = node.data.ifCondition;
          const elseIfConditions = node.data.elseIfConditions || [];
          const elseNode = node.data.elseNode;
          const handleCount = (ifCondition ? 1 : 0) + elseIfConditions.length + (elseNode ? 1 : 0);
          const conditionKey = `${ifCondition ? '1' : '0'}-${elseIfConditions.length}-${elseNode ? '1' : '0'}`;
          const prevKey = prevNodesDataRef.current.get(node.id);
          
          // Only update if conditions actually changed
          if (prevKey !== conditionKey) {
            prevNodesDataRef.current.set(node.id, conditionKey);
            
            const { requiredHeight } = calculateMinNodeSize({
              handleCount: handleCount,
              handleSpacingPercent: 15,
              baseMinHeight: 100,
            });
            
            const currentHeight = node.height || 100;
            if (currentHeight < requiredHeight) {
              updated = true;
              return { ...node, height: requiredHeight };
            }
          }
        }
        
        return node;
      });
      
      return updated ? updatedNodes : nds;
    });
  }, [nodes, setNodes]);

  // Update nodes to highlight edge source
  const nodesWithEdgeSource = useMemo(() => {
    if (!isEdgeMode || !edgeSourceNode) {
      return nodes;
    }
    return nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        isEdgeSource: node.id === edgeSourceNode.id,
      },
    }));
  }, [nodes, isEdgeMode, edgeSourceNode]);

  // Sync function - ONLY syncs on explicit user actions, NEVER automatically
  // This is the ONLY place that updates parent state - all other updates are local to React Flow
  const syncToParent = useCallback((nodesToSync, edgesToSync) => {
    // CRITICAL: Prevent recursive syncs - this is the main guard
    if (isSyncingRef.current) {
      console.warn('Sync blocked - already syncing');
      return;
    }
    
    // Clear any pending sync
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    
    // Use requestAnimationFrame to ensure we're not in a render cycle
    syncTimeoutRef.current = setTimeout(() => {
      requestAnimationFrame(() => {
        if (isSyncingRef.current) {
          return; // Double check
        }
        
        isSyncingRef.current = true;
        try {
          const oldNodes = (nodesToSync || nodesRef.current).map(convertFromReactFlowNode);
          const oldEdges = (edgesToSync || edgesRef.current).map(convertFromReactFlowEdge);
          
          // Use functional updates to avoid dependency issues
          setInitialNodes(() => oldNodes);
          setInitialConnections(() => oldEdges);
        } catch (error) {
          console.error('Sync error:', error);
        } finally {
          // Reset flag after a much longer delay
          setTimeout(() => {
            isSyncingRef.current = false;
          }, 2000);
        }
      });
    }, 1000); // Very long debounce
  }, [setInitialNodes, setInitialConnections]);

  // Handle node selection
  const onNodeClick = useCallback((event, node) => {
    if (isEdgeMode) {
      // Edge creation mode: first click selects source, second click creates edge
      if (!edgeSourceNode) {
        // First click - select source node
        setEdgeSourceNode(node);
        setSelectedNode(node);
      } else if (edgeSourceNode.id !== node.id) {
        // Second click on different node - create edge
        const newEdge = {
          source: edgeSourceNode.id,
          target: node.id,
          sourceHandle: null,
          targetHandle: null,
          type: edgeType,
          data: {
            branch: null,
            isLoop: false,
            color: edgeColor,
            width: edgeWidth,
          },
        };

        // Generate unique edge ID
        const edgeId = `edge-${newEdge.source}-${newEdge.sourceHandle || 'default'}-${newEdge.target}-${newEdge.targetHandle || 'default'}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        newEdge.id = edgeId;

        setEdges((eds) => {
          // Check for duplicates
          const isDuplicate = eds.some((edge) => 
            edge.source === newEdge.source &&
            edge.target === newEdge.target &&
            edge.sourceHandle === newEdge.sourceHandle &&
            edge.targetHandle === newEdge.targetHandle
          );

          if (isDuplicate) {
            return eds;
          }

          const newEdges = [...eds, newEdge];
          setTimeout(() => {
            syncToParent(null, newEdges);
          }, 600);
          return newEdges;
        });

        // Reset edge mode
        setEdgeSourceNode(null);
        setIsEdgeMode(false);
        setSelectedNode(node);
      } else {
        // Clicked same node - reset
        setEdgeSourceNode(null);
      }
    } else {
      // Normal mode - just select node
      setSelectedNode(node);
      setSelectedEdge(null);
      setShowPropertiesPanel(true);
    }
  }, [isEdgeMode, edgeSourceNode, edgeType, edgeColor, edgeWidth, setEdges, syncToParent]);

  // Handle edge selection
  const onEdgeClick = useCallback((event, edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }, []);

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    if (isEdgeMode) {
      // In edge mode, clicking pane resets source selection
      setEdgeSourceNode(null);
    } else {
      setSelectedNode(null);
      setSelectedEdge(null);
      setShowPropertiesPanel(false);
    }
  }, [isEdgeMode]);
  
  // Toggle edge creation mode
  const handleToggleEdgeMode = useCallback(() => {
    if (isEdgeMode) {
      // Exit edge mode
      setIsEdgeMode(false);
      setEdgeSourceNode(null);
    } else {
      // Enter edge mode
      setIsEdgeMode(true);
      setEdgeSourceNode(null);
      setSelectedNode(null);
      setSelectedEdge(null);
      setShowPropertiesPanel(false);
    }
  }, [isEdgeMode]);

  // Handle connection creation - allows multiple connections from one handle
  // Each handle can connect to multiple targets, and each handle is independent
  const onConnect = useCallback((params) => {
    setEdges((eds) => {
      // Preserve the sourceHandle ID - this is critical for multiple connections
      // Each option handle has a unique ID like "option-0", "option-1", etc.
      
      // Generate a unique edge ID that includes source, target, and handles
      // This ensures uniqueness even when multiple connections are made quickly
      const edgeId = `edge-${params.source}-${params.sourceHandle || 'default'}-${params.target}-${params.targetHandle || 'default'}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const newEdge = {
        ...params,
        id: edgeId, // Ensure unique ID for React key prop
        sourceHandle: params.sourceHandle || null, // Preserve the handle ID
        targetHandle: params.targetHandle || null, // Preserve target handle too
        type: edgeType, // Use selected edge type
        data: {
          branch: params.sourceHandle || null,
          isLoop: false,
          color: edgeColor, // Use selected edge color
          width: edgeWidth, // Use selected edge width
        },
      };

      // Check if this exact connection already exists
      // We allow multiple connections from the same source handle to different targets
      // But prevent exact duplicates (same source, target, and handles)
      const isDuplicate = eds.some((edge) => 
        edge.source === newEdge.source &&
        edge.target === newEdge.target &&
        edge.sourceHandle === newEdge.sourceHandle &&
        edge.targetHandle === newEdge.targetHandle
      );

      if (isDuplicate) {
        return eds; // Don't add duplicate
      }

      // Add the new edge
      const newEdges = [...eds, newEdge];
      
      // Sync after connection is created (with longer delay)
      setTimeout(() => {
        syncToParent(null, newEdges);
      }, 600);
      return newEdges;
    });
  }, [setEdges, syncToParent, edgeType, edgeColor, edgeWidth]);

  // Handle node deletion - also deletes child nodes
  const handleDeleteNode = useCallback((nodeId) => {
    let finalNodes, finalEdges;
    setNodes((nds) => {
      // Find the node to delete
      const nodeToDelete = nds.find(n => n.id === nodeId);
      
      // If it's a container, also delete its children
      const childIds = nodeToDelete?.parentId === nodeId 
        ? nds.filter(n => n.parentId === nodeId).map(n => n.id)
        : [];
      
      // Delete the node and all its children
      finalNodes = nds.filter((n) => n.id !== nodeId && !childIds.includes(n.id));
      return finalNodes;
    });
    setEdges((eds) => {
      // Delete edges connected to the node or its children
      const nodeToDelete = nodes.find(n => n.id === nodeId);
      const childIds = nodeToDelete?.parentId === nodeId 
        ? nodes.filter(n => n.parentId === nodeId).map(n => n.id)
        : [];
      const allIdsToDelete = [nodeId, ...childIds];
      finalEdges = eds.filter((e) => 
        !allIdsToDelete.includes(e.source) && !allIdsToDelete.includes(e.target)
      );
      return finalEdges;
    });
    // Sync once after both updates complete
    setTimeout(() => {
      syncToParent(finalNodes, finalEdges);
    }, 600);
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
      setShowPropertiesPanel(false);
    }
  }, [selectedNode, setNodes, setEdges, syncToParent, nodes]);

  // Handle edge deletion
  const handleDeleteEdge = useCallback((edgeId) => {
    setEdges((eds) => {
      const newEdges = eds.filter((e) => e.id !== edgeId);
      setTimeout(() => syncToParent(null, newEdges), 600);
      return newEdges;
    });
    if (selectedEdge?.id === edgeId) {
      setSelectedEdge(null);
    }
  }, [selectedEdge, setEdges, syncToParent]);

  // Add new node
  const handleAddNode = useCallback((nodeType) => {
    const getNodeConfig = (type) => {
      const baseConfig = {
        id: `node-${type}-${Date.now()}`,
        type: type,
        position: {
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 100,
        },
        data: {
          label: '',
          icon: '',
          color: '#2196F3',
        },
      };

      switch (type) {
        case 'initializer':
          return {
            ...baseConfig,
            data: { ...baseConfig.data, label: 'Initializer', icon: '🚀' },
          };
        case 'text':
          setTextConfig({ text: '', label: 'Text Node' });
          setShowTextModal(true);
          return null;
        case 'api':
          setApiConfig({ method: 'GET', url: '', parameters: [] });
          setShowApiModal(true);
          return null;
        case 'condition':
          setConditionConfig({ ifCondition: '', ifNode: null, elseIfConditions: [], elseNode: null });
          setShowConditionModal(true);
          return null;
        case 'input':
          setInputConfig({ variableName: '', prompt: '', label: 'User Input' });
          setShowInputModal(true);
          return null;
        case 'quickreply':
          // Quick reply now uses container + branch nodes, so we create it directly
          const quickReplyId = `node-quickreply-${Date.now()}`;
          const qrBaseX = Math.random() * 400 + 100;
          const qrBaseY = Math.random() * 300 + 100;
          
          const quickReplyContainer = {
            id: quickReplyId,
            type: 'container',
            position: { x: qrBaseX, y: qrBaseY },
            style: { width: 250, height: 150 },
            data: {
              label: 'Quick Reply',
              icon: '💬',
              color: '#2196F3',
              message: '',
              options: [],
              children: [],
            },
            resizable: true,
          };
          
          setNodes((nds) => {
            const updated = [...nds, quickReplyContainer];
            setTimeout(() => syncToParent(updated, null), 600);
            return updated;
          });
          return null;
        case 'delay':
          return {
            ...baseConfig,
            data: {
              ...baseConfig.data,
      label: 'Delay',
      icon: '⏱️',
              delayMs: 1000,
            },
          };
        default:
          return baseConfig;
      }
    };

    const newNode = getNodeConfig(nodeType);
    if (newNode) {
      setNodes((nds) => {
        const updated = [...nds, newNode];
        // Sync after node is added
        setTimeout(() => syncToParent(updated, null), 600);
        return updated;
      });
    }
  }, [setNodes, syncToParent]);

  // Save text node from modal
  const handleSaveTextNode = useCallback(() => {
    const newNode = {
      id: `node-text-${Date.now()}`,
      type: 'text',
      position: {
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 100,
      },
      data: {
        label: textConfig.label || 'Text Node',
        icon: '📝',
        color: '#2196F3',
        text: textConfig.text || '',
      },
    };
    setNodes((nds) => {
      const updated = [...nds, newNode];
      setTimeout(() => syncToParent(updated, null), 600);
      return updated;
    });
    setShowTextModal(false);
    setTextConfig({ text: '', label: 'Text Node' });
  }, [textConfig, setNodes, syncToParent]);

  // Save API node from modal
  const handleSaveApiNode = useCallback(() => {
        const newNode = {
      id: `node-api-${Date.now()}`,
      type: 'api',
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 300 + 100,
      },
      data: {
      label: `${apiConfig.method} API`,
      icon: '🌐',
      color: '#2196F3',
      apiMethod: apiConfig.method,
      apiUrl: apiConfig.url,
        parameters: apiConfig.parameters || [],
      },
    };
    setNodes((nds) => {
      const updated = [...nds, newNode];
      setTimeout(() => syncToParent(updated, null), 600);
      return updated;
    });
    setShowApiModal(false);
    setApiConfig({ method: 'GET', url: '', parameters: [] });
  }, [apiConfig, setNodes, syncToParent]);

  // Save condition node from modal - creates container + branch nodes
  const handleSaveCondition = useCallback(() => {
    const containerId = `node-condition-${Date.now()}`;
    const baseX = Math.random() * 400 + 100;
    const baseY = Math.random() * 300 + 100;
    
    // Create container node
    const containerNode = {
      id: containerId,
      type: 'container',
      position: { x: baseX, y: baseY },
      style: { width: 250, height: 200 },
      data: {
        label: 'If-Else',
        icon: '❓',
        color: '#2196F3',
        ifCondition: conditionConfig.ifCondition,
        elseIfConditions: conditionConfig.elseIfConditions || [],
        elseNode: conditionConfig.elseNode,
        children: [],
      },
      resizable: true,
    };

    // Create branch nodes as children
    const branchNodes = [];
    let branchY = 20;
    
    // IF branch
    if (conditionConfig.ifCondition) {
      branchNodes.push({
        id: `${containerId}-if`,
        type: 'branch',
        position: { x: 20, y: branchY },
        parentId: containerId,
        extent: 'parent',
        data: {
          label: 'IF',
          condition: conditionConfig.ifCondition,
          branchType: 'if',
          color: '#4CAF50',
        },
        draggable: false,
      });
      branchY += 60;
      containerNode.data.children.push({
        id: `${containerId}-if`,
        label: 'IF',
        preview: conditionConfig.ifCondition,
      });
    }
    
    // ELSE IF branches
    (conditionConfig.elseIfConditions || []).forEach((elseIf, index) => {
      branchNodes.push({
        id: `${containerId}-elseif-${index}`,
        type: 'branch',
        position: { x: 20, y: branchY },
        parentId: containerId,
        extent: 'parent',
        data: {
          label: `ELSE IF ${index + 1}`,
          condition: elseIf.condition || '',
          branchType: 'elseif',
          color: '#FF9800',
        },
        draggable: false,
      });
      branchY += 60;
      containerNode.data.children.push({
        id: `${containerId}-elseif-${index}`,
        label: `ELSE IF ${index + 1}`,
        preview: elseIf.condition || '',
      });
    });
    
    // ELSE branch
    if (conditionConfig.elseNode) {
      branchNodes.push({
        id: `${containerId}-else`,
        type: 'branch',
        position: { x: 20, y: branchY },
        parentId: containerId,
        extent: 'parent',
        data: {
          label: 'ELSE',
          condition: 'Default',
          branchType: 'else',
          color: '#9C27B0',
        },
        draggable: false,
      });
      containerNode.data.children.push({
        id: `${containerId}-else`,
        label: 'ELSE',
        preview: 'Default',
      });
    }

    setNodes((nds) => {
      const updated = [...nds, containerNode, ...branchNodes];
      setTimeout(() => syncToParent(updated, null), 600);
      return updated;
    });
    setShowConditionModal(false);
    setConditionConfig({ ifCondition: '', ifNode: null, elseIfConditions: [], elseNode: null });
  }, [conditionConfig, setNodes, syncToParent]);

  // Save input node from modal
  const handleSaveInputNode = useCallback(() => {
        const newNode = {
      id: `node-input-${Date.now()}`,
      type: 'input',
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 300 + 100,
      },
      data: {
        label: inputConfig.label || 'User Input',
        icon: '⌨️',
        color: '#2196F3',
        variableName: inputConfig.variableName || 'userInput',
        prompt: inputConfig.prompt || 'Enter input:',
      },
    };
    setNodes((nds) => {
      const updated = [...nds, newNode];
      setTimeout(() => syncToParent(updated, null), 600);
      return updated;
    });
    setShowInputModal(false);
    setInputConfig({ variableName: '', prompt: '', label: 'User Input' });
  }, [inputConfig, setNodes, syncToParent]);

  // Export JSON
  const handleExportJSON = useCallback(() => {
              const diagram = {
      nodes: nodes.map(convertFromReactFlowNode),
      connections: edges.map(convertFromReactFlowEdge),
    };
              const json = JSON.stringify(diagram, null, 2);
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'diagram.json';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
  }, [nodes, edges]);

  // Import JSON
  const handleImportJSON = useCallback((event) => {
    const file = event.target.files[0];
                if (file) {
                  const reader = new FileReader();
      reader.onload = (e) => {
                    try {
          const diagram = JSON.parse(e.target.result);
                      if (diagram.nodes && Array.isArray(diagram.nodes)) {
            const rfNodes = diagram.nodes.map(convertToReactFlowNode);
            setNodes(rfNodes);
                      }
                      if (diagram.connections && Array.isArray(diagram.connections)) {
            const rfEdges = diagram.connections
              .map(conn => convertToReactFlowEdge(conn, diagram.nodes || []))
              .filter(Boolean);
            setEdges(rfEdges);
                      }
                      alert('Diagram imported successfully!');
                    } catch (error) {
                      alert('Error importing diagram: ' + error.message);
                    }
                  };
                  reader.readAsText(file);
                }
    event.target.value = '';
  }, [setNodes, setEdges]);

  // Export Script
  const handleExportScript = useCallback(() => {
              const diagram = {
      nodes: nodes.map(convertFromReactFlowNode),
      connections: edges.map(convertFromReactFlowEdge),
    };
              const widgetScript = generateWidgetScript(diagram.nodes, diagram.connections, widgetSettings);
              downloadAsScript(widgetScript, 'flow-diagram.js');
  }, [nodes, edges, widgetSettings]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNode && !e.target.matches('input, textarea, select')) {
            e.preventDefault();
        handleDeleteNode(selectedNode.id);
      }
      if (e.key === 'f' && !e.target.matches('input, textarea, select')) {
            e.preventDefault();
        flowControls?.fitView();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNode, handleDeleteNode, flowControls]);
            
            return (
    <div className="flow-builder">
      <FlowToolbar
        onAddNode={handleAddNode}
        onDeleteNode={handleDeleteNode}
        selectedNode={selectedNode}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onExportScript={handleExportScript}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        darkMode={darkMode}
        onFitView={() => flowControls?.fitView()}
        onZoomIn={() => {
          flowControls?.zoomIn();
          setTimeout(() => setZoom(flowControls?.getZoom() || 1), 100);
        }}
        onZoomOut={() => {
          flowControls?.zoomOut();
          setTimeout(() => setZoom(flowControls?.getZoom() || 1), 100);
        }}
        zoom={zoom}
        onShowTutorial={() => setShowTutorial(true)}
        onShowWidgetSettings={() => setShowWidgetSettings(true)}
      />

      <div className="flow-builder-content">
        <NodeSidebar
          onAddNode={handleAddNode}
          darkMode={darkMode}
          edgeType={edgeType}
          onEdgeTypeChange={setEdgeType}
          edgeColor={edgeColor}
          onEdgeColorChange={setEdgeColor}
          edgeWidth={edgeWidth}
          onEdgeWidthChange={setEdgeWidth}
          onAddEdge={handleToggleEdgeMode}
          isEdgeMode={isEdgeMode}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onExportScript={handleExportScript}
          onShowWidgetSettings={() => setShowWidgetSettings(true)}
        />

        <div className={`flow-canvas ${darkMode ? 'dark-mode' : ''}`}>
        <ReactFlowProvider>
          <FlowCanvasInner
            nodes={nodesWithEdgeSource}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            onMove={(event, viewport) => setZoom(viewport.zoom)}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onControlsReady={setFlowControls}
            darkMode={darkMode}
            edgeType={edgeType}
            onDropNode={(nodeType, position) => {
              // Handle node drop from sidebar
              const getNodeConfig = (type) => {
                const baseConfig = {
                  id: `node-${type}-${Date.now()}`,
                  type: type,
                  position: position,
                  data: {
                    label: '',
                    icon: '',
                    color: '#2196F3',
                  },
                };

                switch (type) {
                  case 'initializer':
                    return {
                      ...baseConfig,
                      data: { ...baseConfig.data, label: 'Initializer', icon: '🚀' },
                    };
                  case 'user':
                    return {
                      ...baseConfig,
                      data: { ...baseConfig.data, label: 'User', icon: '👤' },
                    };
                  case 'assistant':
                    return {
                      ...baseConfig,
                      data: { ...baseConfig.data, label: 'Assistant', icon: '🤖' },
                    };
                  case 'text':
                    setTextConfig({ text: '', label: 'Text Node' });
                    setShowTextModal(true);
                    return null;
                  case 'api':
                    setApiConfig({ method: 'GET', url: '', parameters: [] });
                    setShowApiModal(true);
                    return null;
                  case 'condition':
                    setConditionConfig({ ifCondition: '', ifNode: null, elseIfConditions: [], elseNode: null });
                    setShowConditionModal(true);
                    return null;
                  case 'input':
                    setInputConfig({ variableName: '', prompt: '', label: 'User Input' });
                    setShowInputModal(true);
                    return null;
                  case 'quickreply':
                    const quickReplyId = `node-quickreply-${Date.now()}`;
                    const quickReplyContainer = {
                      id: quickReplyId,
                      type: 'container',
                      position: position,
                      style: { width: 250, height: 150 },
                      data: {
                        label: 'Quick Reply',
                        icon: '💬',
                        color: '#2196F3',
                        message: '',
                        options: [],
                        children: [],
                      },
                      resizable: true,
                    };
                    setNodes((nds) => {
                      const updated = [...nds, quickReplyContainer];
                      setTimeout(() => syncToParent(updated, null), 600);
                      return updated;
                    });
                    return null;
                  case 'delay':
                    return {
                      ...baseConfig,
                      data: {
                        ...baseConfig.data,
                        label: 'Delay',
                        icon: '⏱️',
                        delayMs: 1000,
                      },
                    };
                  default:
                    return baseConfig;
                }
              };

              const newNode = getNodeConfig(nodeType);
              if (newNode) {
                setNodes((nds) => {
                  const updated = [...nds, newNode];
                  setTimeout(() => syncToParent(updated, null), 600);
                  return updated;
                });
              }
            }}
          />
        </ReactFlowProvider>
                          </div>
                    </div>

      {showPropertiesPanel && selectedNode && (
        <NodePropertiesPanel
          node={selectedNode}
          nodes={nodes}
          setNodes={setNodes}
          onNodeUpdate={(updatedNodes) => {
            syncToParent(updatedNodes, null);
          }}
          onClose={() => {
            setShowPropertiesPanel(false);
            setSelectedNode(null);
          }}
        />
      )}

      <TextModal
        isOpen={showTextModal}
        onClose={() => setShowTextModal(false)}
        onSave={handleSaveTextNode}
        config={textConfig}
        setConfig={setTextConfig}
      />

      <ApiModal
        isOpen={showApiModal}
        onClose={() => setShowApiModal(false)}
        onSave={handleSaveApiNode}
        config={apiConfig}
        setConfig={setApiConfig}
      />

      <ConditionModal
        isOpen={showConditionModal}
        onClose={() => setShowConditionModal(false)}
        onSave={handleSaveCondition}
        config={conditionConfig}
        setConfig={setConditionConfig}
        nodes={nodes}
      />

      <InputModal
        isOpen={showInputModal}
        onClose={() => setShowInputModal(false)}
        onSave={handleSaveInputNode}
        config={inputConfig}
        setConfig={setInputConfig}
      />

      <Tutorial
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
      />

      <WidgetSettingsPanel
        isOpen={showWidgetSettings}
        onClose={() => setShowWidgetSettings(false)}
        settings={widgetSettings}
        onSave={(newSettings) => setWidgetSettings(newSettings)}
      />
    </div>
  );
}
