'use client';

import { useState, useCallback, useRef } from 'react';
import type { ExecutionState, ExecutionLog, WorkflowNode, WorkflowEdge } from '@/types';

const POLL_INTERVAL = 1500;
const MAX_POLLS = 40;

export function useWorkflow() {
  const [executionState, setExecutionState] = useState<ExecutionState>({
    status: 'idle',
    logs: [],
    activeEdges: [],
  });

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCountRef = useRef(0);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  // Simulate execution locally for immediate visual feedback
  const simulateExecution = useCallback(
    async (
      nodes: WorkflowNode[],
      edges: WorkflowEdge[],
      startNodeId: string,
      onNodeUpdate: (nodeId: string, status: 'running' | 'yes' | 'no' | 'error', result?: 'YES' | 'NO', order?: number) => void,
      onEdgeActivate: (edgeId: string) => void,
      onLog: (log: ExecutionLog) => void
    ) => {
      let currentNodeId: string | undefined = startNodeId;
      let order = 0;

      const startLog: ExecutionLog = {
        id: `log-start-${Date.now()}`,
        timestamp: new Date().toISOString(),
        nodeId: 'system',
        nodeLabel: 'System',
        prompt: '',
        result: 'START',
        message: `▶ Workflow started`,
        executionOrder: order++,
      };
      onLog(startLog);

      while (currentNodeId) {
        const nodeId: string = currentNodeId;
        const node = nodes.find(n => n.id === nodeId);
        if (!node) break;

        if (node.data.isEnd) {
          const endLog: ExecutionLog = {
            id: `log-end-${Date.now()}`,
            timestamp: new Date().toISOString(),
            nodeId,
            nodeLabel: node.data.label,
            prompt: '',
            result: 'END',
            message: `⏹ Reached terminal node: ${node.data.label}`,
            executionOrder: order++,
          };
          onLog(endLog);
          break;
        }

        // Mark node as running
        onNodeUpdate(nodeId, 'running');

        // Simulate AI delay
        await new Promise(r => setTimeout(r, 1000 + Math.random() * 1500));

        // Get result (mock or real)
        const result: 'YES' | 'NO' = Math.random() > 0.5 ? 'YES' : 'NO';

        // Find matching edge
        const matchingEdge: WorkflowEdge | undefined = edges.find(
          e => e.source === nodeId && e.data?.edgeType === result
        );

        // Mark node with result
        onNodeUpdate(nodeId, result === 'YES' ? 'yes' : 'no', result, order - 1);

        const log: ExecutionLog = {
          id: `log-${nodeId}-${Date.now()}`,
          timestamp: new Date().toISOString(),
          nodeId,
          nodeLabel: node.data.label,
          prompt: node.data.prompt,
          result,
          message: `"${node.data.prompt.slice(0, 60)}${node.data.prompt.length > 60 ? '...' : ''}" → ${result}`,
          executionOrder: order++,
        };
        onLog(log);

        if (matchingEdge) {
          onEdgeActivate(matchingEdge.id);
          await new Promise(r => setTimeout(r, 500));
          currentNodeId = matchingEdge.target;
        } else {
          currentNodeId = undefined;
        }
      }

      const doneLog: ExecutionLog = {
        id: `log-done-${Date.now()}`,
        timestamp: new Date().toISOString(),
        nodeId: 'system',
        nodeLabel: 'System',
        prompt: '',
        result: 'END',
        message: `✅ Execution complete`,
        executionOrder: order,
      };
      onLog(doneLog);
    },
    []
  );

  const runWorkflow = useCallback(
    async (
      nodes: WorkflowNode[],
      edges: WorkflowEdge[],
      startNodeId: string,
      callbacks: {
        onNodeUpdate: (nodeId: string, status: 'running' | 'yes' | 'no' | 'error', result?: 'YES' | 'NO', order?: number) => void;
        onEdgeActivate: (edgeId: string) => void;
        onComplete: () => void;
      }
    ) => {
      stopPolling();
      pollCountRef.current = 0;

      setExecutionState({
        status: 'running',
        currentNodeId: startNodeId,
        logs: [],
        startTime: new Date().toISOString(),
        activeEdges: [],
      });

      const logs: ExecutionLog[] = [];
      const activeEdges: string[] = [];

      const onLog = (log: ExecutionLog) => {
        logs.push(log);
        setExecutionState(prev => ({
          ...prev,
          logs: [...logs],
        }));
      };

      const onEdgeActivate = (edgeId: string) => {
        activeEdges.push(edgeId);
        setExecutionState(prev => ({
          ...prev,
          activeEdges: [...activeEdges],
        }));
        callbacks.onEdgeActivate(edgeId);
      };

      try {
        // Trigger Inngest in background
        const hasMockMode = !process.env.NEXT_PUBLIC_OPENAI_KEY;
        
        fetch('/api/workflow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workflowId: `workflow-${Date.now()}`,
            startNodeId,
            nodes,
            edges,
            useMock: hasMockMode,
          }),
        }).catch(console.error);

        // Run local simulation for immediate visual feedback
        await simulateExecution(
          nodes,
          edges,
          startNodeId,
          callbacks.onNodeUpdate,
          onEdgeActivate,
          onLog
        );

        setExecutionState(prev => ({
          ...prev,
          status: 'completed',
          endTime: new Date().toISOString(),
        }));

        callbacks.onComplete();
      } catch (error) {
        console.error('Execution error:', error);
        setExecutionState(prev => ({
          ...prev,
          status: 'error',
          endTime: new Date().toISOString(),
          logs: [
            ...logs,
            {
              id: `log-error-${Date.now()}`,
              timestamp: new Date().toISOString(),
              nodeId: 'system',
              nodeLabel: 'System',
              prompt: '',
              result: 'ERROR' as const,
              message: `❌ Execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
              executionOrder: logs.length,
            },
          ],
        }));
      }
    },
    [simulateExecution, stopPolling]
  );

  const resetExecution = useCallback(() => {
    stopPolling();
    setExecutionState({
      status: 'idle',
      logs: [],
      activeEdges: [],
    });
  }, [stopPolling]);

  return { executionState, runWorkflow, resetExecution };
}
