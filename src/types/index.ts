export type NodeStatus = 'idle' | 'running' | 'yes' | 'no' | 'error';

export interface DecisionNodeData extends Record<string, unknown> {
  label: string;
  prompt: string;
  status: NodeStatus;
  result?: 'YES' | 'NO';
  executionOrder?: number;
  isStart?: boolean;
  isEnd?: boolean;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: DecisionNodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
  type?: string;
  animated?: boolean;
  style?: Record<string, unknown>;
  data?: {
    edgeType: 'YES' | 'NO';
    active?: boolean;
  };
}

export interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface ExecutionLog {
  id: string;
  timestamp: string;
  nodeId: string;
  nodeLabel: string;
  prompt: string;
  result: 'YES' | 'NO' | 'ERROR' | 'START' | 'END';
  message: string;
  executionOrder: number;
}

export interface ExecutionState {
  status: 'idle' | 'running' | 'completed' | 'error';
  currentNodeId?: string;
  logs: ExecutionLog[];
  startTime?: string;
  endTime?: string;
  activeEdges: string[];
}

export interface SavedWorkflow {
  id: string;
  name: string;
  savedAt: string;
  graph: WorkflowGraph;
}

export interface InngestWorkflowPayload {
  workflowId: string;
  startNodeId: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  useMock?: boolean;
}

export interface InngestStepResult {
  nodeId: string;
  result: 'YES' | 'NO';
  nextNodeId?: string;
  log: ExecutionLog;
}
