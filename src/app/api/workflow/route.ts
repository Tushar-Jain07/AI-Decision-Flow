import { NextRequest, NextResponse } from 'next/server';
import { inngest } from '@/lib/inngest';
import type { WorkflowNode, WorkflowEdge } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { workflowId, startNodeId, nodes, edges, useMock } = body as {
      workflowId: string;
      startNodeId: string;
      nodes: WorkflowNode[];
      edges: WorkflowEdge[];
      useMock?: boolean;
    };

    if (!workflowId || !startNodeId || !nodes || !edges) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const startNode = nodes.find(n => n.id === startNodeId);
    if (!startNode) {
      return NextResponse.json({ error: `Start node ${startNodeId} not found` }, { status: 400 });
    }

    const { ids } = await inngest.send({
      name: 'workflow/execute',
      data: {
        workflowId,
        startNodeId,
        nodes,
        edges,
        useMock: useMock ?? !process.env.OPENAI_API_KEY,
      },
    });

    return NextResponse.json({ 
      success: true, 
      eventId: ids[0],
      workflowId,
      message: 'Workflow execution started',
    });
  } catch (error) {
    console.error('Workflow trigger error:', error);
    return NextResponse.json(
      { error: 'Failed to trigger workflow' },
      { status: 500 }
    );
  }
}
