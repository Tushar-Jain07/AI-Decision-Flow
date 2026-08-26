import { inngest } from './inngest';
import { askYesNo } from './openai';
import type { WorkflowNode, WorkflowEdge, ExecutionLog, InngestStepResult } from '@/types';

interface WorkflowEventData {
  workflowId: string;
  startNodeId: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  useMock?: boolean;
}

function findNode(nodes: WorkflowNode[], id: string): WorkflowNode | undefined {
  return nodes.find(n => n.id === id);
}

function findNextNode(
  edges: WorkflowEdge[], 
  currentNodeId: string, 
  result: 'YES' | 'NO'
): string | undefined {
  const edge = edges.find(
    e => e.source === currentNodeId && e.data?.edgeType === result
  );
  return edge?.target;
}

export const executeWorkflow = inngest.createFunction(
  { 
    id: 'execute-workflow',
    name: 'Execute AI Decision Workflow',
    retries: 2,
    triggers: [{ event: 'workflow/execute' }],
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async ({ event, step }: { event: { data: WorkflowEventData }; step: any }) => {
    const { workflowId, startNodeId, nodes, edges } = event.data;
    
    const results: InngestStepResult[] = [];
    const logs: ExecutionLog[] = [];
    let currentNodeId: string | undefined = startNodeId;
    let executionOrder = 0;

    // Start log
    const startLog: ExecutionLog = {
      id: `log-start-${Date.now()}`,
      timestamp: new Date().toISOString(),
      nodeId: 'system',
      nodeLabel: 'System',
      prompt: '',
      result: 'START',
      message: `Workflow started from node: ${findNode(nodes, startNodeId)?.data.label ?? startNodeId}`,
      executionOrder: executionOrder++,
    };
    logs.push(startLog);

    // Execute each node as an Inngest step
    while (currentNodeId) {
      const nodeId: string = currentNodeId;
      const node = findNode(nodes, nodeId);
      
      if (!node) {
        logs.push({
          id: `log-error-${Date.now()}`,
          timestamp: new Date().toISOString(),
          nodeId,
          nodeLabel: 'Unknown',
          prompt: '',
          result: 'ERROR',
          message: `Node ${nodeId} not found in graph`,
          executionOrder: executionOrder++,
        });
        break;
      }

      // Terminal end nodes
      if (node.data.isEnd) {
        logs.push({
          id: `log-end-${Date.now()}`,
          timestamp: new Date().toISOString(),
          nodeId,
          nodeLabel: node.data.label,
          prompt: '',
          result: 'END',
          message: `Workflow reached terminal node: ${node.data.label}`,
          executionOrder: executionOrder++,
        });
        currentNodeId = undefined;
        break;
      }

      const currentOrder = executionOrder++;
      
      // Execute this node as a durable Inngest step
      const stepResult: InngestStepResult = await step.run(`node-${nodeId}-${currentOrder}`, async () => {
        const result = await askYesNo(node.data.prompt);
        const nextNodeId = findNextNode(edges, nodeId, result);
        
        const log: ExecutionLog = {
          id: `log-${nodeId}-${Date.now()}`,
          timestamp: new Date().toISOString(),
          nodeId,
          nodeLabel: node.data.label,
          prompt: node.data.prompt,
          result,
          message: `"${node.data.prompt}" → ${result}${nextNodeId ? ` → next: ${findNode(nodes, nextNodeId)?.data.label ?? nextNodeId}` : ' → END (no matching edge)'}`,
          executionOrder: currentOrder,
        };

        return {
          nodeId,
          result,
          nextNodeId,
          log,
        } as InngestStepResult;
      });

      results.push(stepResult);
      logs.push(stepResult.log);
      currentNodeId = stepResult.nextNodeId;
    }

    // Final log
    logs.push({
      id: `log-complete-${Date.now()}`,
      timestamp: new Date().toISOString(),
      nodeId: 'system',
      nodeLabel: 'System',
      prompt: '',
      result: 'END',
      message: `Workflow ${workflowId} completed after ${results.length} decision(s)`,
      executionOrder: executionOrder,
    });

    return {
      workflowId,
      results,
      logs,
      totalSteps: results.length,
    };
  }
);
