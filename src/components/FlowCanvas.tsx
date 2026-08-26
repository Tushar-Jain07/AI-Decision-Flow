'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  Panel,
  MarkerType,
  ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { DecisionNode, StartNode, EndNode } from './nodes/DecisionNode';
import YesNoEdge from './edges/YesNoEdge';
import { Toolbar } from './Toolbar';
import { NodeEditor } from './NodeEditor';
import { ExecutionPanel } from './ExecutionPanel';
import { SaveDialog, LoadDialog, saveWorkflow } from './WorkflowStorage';
import { useWorkflow } from '@/hooks/useWorkflow';
import type { WorkflowNode, WorkflowEdge, DecisionNodeData, SavedWorkflow } from '@/types';
import { Info, Activity } from 'lucide-react';

// Custom node / edge type registrations
const nodeTypes = {
  decision: (props: Parameters<typeof DecisionNode>[0]) => <DecisionNode {...props} onEdit={(id) => {}} />,
  start: StartNode,
  end: EndNode,
};

const edgeTypes = {
  yesno: YesNoEdge,
};

const DEFAULT_NODES: Node[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 350, y: 50 },
    data: { label: 'START', prompt: '', status: 'idle', isStart: true },
  },
  {
    id: 'decision-1',
    type: 'decision',
    position: { x: 280, y: 160 },
    data: { label: 'Support Check', prompt: 'Is this a support request?', status: 'idle' },
  },
  {
    id: 'decision-2',
    type: 'decision',
    position: { x: 80, y: 320 },
    data: { label: 'Sales Node', prompt: 'Is this a sales opportunity?', status: 'idle' },
  },
  {
    id: 'decision-3',
    type: 'decision',
    position: { x: 480, y: 320 },
    data: { label: 'Priority Check', prompt: 'Is this a high-priority support issue?', status: 'idle' },
  },
  {
    id: 'end-1',
    type: 'end',
    position: { x: 30, y: 480 },
    data: { label: 'Route to Sales', prompt: '', status: 'idle', isEnd: true },
  },
  {
    id: 'end-2',
    type: 'end',
    position: { x: 380, y: 480 },
    data: { label: 'Standard Support', prompt: '', status: 'idle', isEnd: true },
  },
  {
    id: 'end-3',
    type: 'end',
    position: { x: 580, y: 480 },
    data: { label: 'Escalate', prompt: '', status: 'idle', isEnd: true },
  },
];

const DEFAULT_EDGES: Edge[] = [
  {
    id: 'e-start-d1',
    source: 'start-1',
    target: 'decision-1',
    type: 'yesno',
    data: { edgeType: 'YES', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
  },
  {
    id: 'e-d1-d2',
    source: 'decision-1',
    sourceHandle: 'no',
    target: 'decision-2',
    type: 'yesno',
    data: { edgeType: 'NO', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#fb7185' },
  },
  {
    id: 'e-d1-d3',
    source: 'decision-1',
    sourceHandle: 'yes',
    target: 'decision-3',
    type: 'yesno',
    data: { edgeType: 'YES', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#34d399' },
  },
  {
    id: 'e-d2-end1',
    source: 'decision-2',
    sourceHandle: 'yes',
    target: 'end-1',
    type: 'yesno',
    data: { edgeType: 'YES', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#34d399' },
  },
  {
    id: 'e-d3-end2',
    source: 'decision-3',
    sourceHandle: 'no',
    target: 'end-2',
    type: 'yesno',
    data: { edgeType: 'NO', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#fb7185' },
  },
  {
    id: 'e-d3-end3',
    source: 'decision-3',
    sourceHandle: 'yes',
    target: 'end-3',
    type: 'yesno',
    data: { edgeType: 'YES', active: false },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#34d399' },
  },
];

export default function FlowCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(DEFAULT_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(DEFAULT_EDGES);
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);

  // UI state
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [showLogs, setShowLogs] = useState(true);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [connectionType, setConnectionType] = useState<'YES' | 'NO'>('YES');
  const [showConnectionHint, setShowConnectionHint] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);
  const nodeIdCounter = useRef(10);

  const { executionState, runWorkflow, resetExecution } = useWorkflow();

  // Build node types with editor callback
  const memoizedNodeTypes = React.useMemo(() => ({
    decision: (props: Parameters<typeof DecisionNode>[0]) => (
      <DecisionNode {...props} onEdit={setEditingNodeId} />
    ),
    start: StartNode,
    end: EndNode,
  }), []);

  // Connect edges with YES/NO type
  const onConnect = useCallback(
    (params: Connection) => {
      // Determine edge type from source handle
      const edgeType = params.sourceHandle === 'yes' ? 'YES' : params.sourceHandle === 'no' ? 'NO' : connectionType;
      const newEdge: Edge = {
        ...params,
        id: `e-${params.source}-${params.target}-${Date.now()}`,
        type: 'yesno',
        data: { edgeType, active: false },
        markerEnd: { 
          type: MarkerType.ArrowClosed, 
          color: edgeType === 'YES' ? '#34d399' : '#fb7185' 
        },
      };
      setEdges(eds => addEdge(newEdge, eds));
    },
    [connectionType, setEdges]
  );

  // Node editing
  const editingNode = nodes.find(n => n.id === editingNodeId) as WorkflowNode | undefined;
  const handleNodeSave = (id: string, label: string, prompt: string) => {
    setNodes(nds =>
      nds.map(n => n.id === id ? { ...n, data: { ...n.data, label, prompt } } : n)
    );
    setEditingNodeId(null);
  };

  // Add nodes
  const addNode = (type: 'decision' | 'start' | 'end') => {
    const id = `${type}-${++nodeIdCounter.current}`;
    const center = rfInstance?.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }) ?? { x: 300, y: 300 };
    const offset = (Math.random() - 0.5) * 100;
    const newNode: Node = {
      id,
      type,
      position: { x: center.x + offset, y: center.y + offset },
        data: {
          label: type === 'start' ? 'START' : type === 'end' ? 'END' : `Decision ${nodeIdCounter.current}`,
          prompt: '',
          status: 'idle' as const,
          isStart: type === 'start',
          isEnd: type === 'end',
        } satisfies DecisionNodeData,
    };
    setNodes(nds => [...nds, newNode]);
  };

  // Execution
  const handleRun = useCallback(() => {
    const startNode = nodes.find(n => n.type === 'start');
    if (!startNode) return;

    // Reset node states first
    setNodes(nds => nds.map(n => ({
      ...n,
      data: { ...n.data, status: 'idle' as const, result: undefined, executionOrder: undefined }
    })));
    setEdges(eds => eds.map(e => ({ ...e, data: { ...e.data, active: false } })));

    const workflowNodes = nodes as unknown as WorkflowNode[];
    const workflowEdges = edges as unknown as WorkflowEdge[];

    runWorkflow(
      workflowNodes,
      workflowEdges,
      startNode.id,
      {
        onNodeUpdate: (nodeId, status, result, order) => {
          setNodes(nds => nds.map(n =>
            n.id === nodeId
              ? { ...n, data: { ...n.data, status, result, executionOrder: order } }
              : n
          ));
        },
        onEdgeActivate: (edgeId) => {
          setEdges(eds => eds.map(e =>
            e.id === edgeId ? { ...e, data: { ...e.data, active: true } } : e
          ));
        },
        onComplete: () => {
          setShowLogs(true);
        },
      }
    );
  }, [nodes, edges, runWorkflow, setNodes, setEdges]);

  const handleReset = () => {
    resetExecution();
    setNodes(nds => nds.map(n => ({
      ...n,
      data: { ...n.data, status: 'idle' as const, result: undefined, executionOrder: undefined }
    })));
    setEdges(eds => eds.map(e => ({ ...e, data: { ...e.data, active: false } })));
  };

  // JSON Export
  const handleExport = () => {
    const graph = { nodes, edges };
    const data = JSON.stringify(graph, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // JSON Import
  const handleImport = () => importInputRef.current?.click();
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const graph = JSON.parse(ev.target?.result as string);
        if (graph.nodes && graph.edges) {
          setNodes(graph.nodes.map((n: Node) => ({ ...n, data: { ...n.data, status: 'idle' } })));
          setEdges(graph.edges);
        }
      } catch {
        alert('Invalid workflow JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Save/Load
  const handleSave = (name: string) => {
    saveWorkflow(name, { nodes: nodes as unknown as WorkflowNode[], edges: edges as unknown as WorkflowEdge[] });
  };

  const handleLoad = (workflow: SavedWorkflow) => {
    setNodes(workflow.graph.nodes.map(n => ({ ...n, data: { ...n.data, status: 'idle' } })));
    setEdges(workflow.graph.edges);
    handleReset();
  };

  const hasStartNode = nodes.some(n => n.type === 'start');

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      {/* Toolbar */}
      <Toolbar
        executionState={executionState}
        hasNodes={nodes.length > 0}
        hasStartNode={hasStartNode}
        onAddDecisionNode={() => addNode('decision')}
        onAddStartNode={() => addNode('start')}
        onAddEndNode={() => addNode('end')}
        onRun={handleRun}
        onReset={handleReset}
        onExport={handleExport}
        onImport={handleImport}
        onSave={() => setShowSaveDialog(true)}
        onLoad={() => setShowLoadDialog(true)}
        onClear={() => { setNodes([]); setEdges([]); resetExecution(); }}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* React Flow Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setRfInstance}
            nodeTypes={memoizedNodeTypes}
            edgeTypes={edgeTypes}
            fitView
            defaultEdgeOptions={{
              type: 'yesno',
              data: { edgeType: 'YES', active: false },
            }}
            proOptions={{ hideAttribution: true }}
            className="bg-slate-950"
          >
            <Background
              variant={BackgroundVariant.Dots}
              color="#1e293b"
              size={1.5}
              gap={20}
            />
            <Controls
              className="!bg-slate-800/80 !border-white/10 [&>button]:!bg-transparent [&>button]:!border-white/10 [&>button]:!text-white/60 [&>button:hover]:!bg-white/10"
            />
            <MiniMap
              className="!bg-slate-800/80 !border-white/10"
              nodeColor={(n) => {
                const data = n.data as DecisionNodeData;
                if (n.type === 'start') return '#3b82f6';
                if (n.type === 'end') return '#475569';
                if (data.status === 'yes') return '#34d399';
                if (data.status === 'no') return '#fb7185';
                if (data.status === 'running') return '#facc15';
                return '#334155';
              }}
              maskColor="rgba(15,23,42,0.7)"
            />

            {/* Edge type selector panel */}
            <Panel position="bottom-left" className="mb-12">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 backdrop-blur-sm border border-white/10 text-xs">
                <span className="text-white/40 text-[10px]">Next edge:</span>
                <button
                  onClick={() => setConnectionType('YES')}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[10px] border transition-all ${
                    connectionType === 'YES' 
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                      : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
                  }`}
                >YES</button>
                <button
                  onClick={() => setConnectionType('NO')}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[10px] border transition-all ${
                    connectionType === 'NO' 
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' 
                      : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
                  }`}
                >NO</button>
              </div>
            </Panel>

            {/* Help panel */}
            <Panel position="bottom-center" className="mb-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/60 backdrop-blur-sm border border-white/5 text-[10px] text-white/30">
                <Info className="w-3 h-3" />
                Double-click a node to edit its prompt · Drag handles to connect · Green = YES, Red = NO
              </div>
            </Panel>

            {/* Toggle logs button */}
            <Panel position="top-right" className="mt-1 mr-1">
              <button
                onClick={() => setShowLogs(!showLogs)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  showLogs 
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' 
                    : 'bg-slate-800/80 text-white/50 border-white/10 hover:bg-white/10'
                }`}
              >
                <Activity className="w-3 h-3" />
                Logs {executionState.logs.length > 0 && `(${executionState.logs.length})`}
              </button>
            </Panel>
          </ReactFlow>
        </div>

        {/* Execution Logs Panel */}
        {showLogs && (
          <ExecutionPanel
            executionState={executionState}
            onClose={() => setShowLogs(false)}
          />
        )}
      </div>

      {/* Hidden import input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Dialogs */}
      {editingNodeId && editingNode && (
        <NodeEditor
          node={editingNode ?? null}
          onSave={handleNodeSave}
          onClose={() => setEditingNodeId(null)}
        />
      )}
      {showSaveDialog && (
        <SaveDialog
          onSave={handleSave}
          onClose={() => setShowSaveDialog(false)}
        />
      )}
      {showLoadDialog && (
        <LoadDialog
          onLoad={handleLoad}
          onClose={() => setShowLoadDialog(false)}
        />
      )}
    </div>
  );
}
