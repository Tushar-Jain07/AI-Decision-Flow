'use client';

import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Brain, Edit2, CheckCircle2, XCircle, Loader2, AlertCircle, Play, Square } from 'lucide-react';
import type { DecisionNodeData } from '@/types';

type DecisionNodeProps = NodeProps<Node<DecisionNodeData>>;


const statusConfig = {
  idle: {
    border: 'border-white/20',
    glow: '',
    bg: 'bg-slate-800/80',
    icon: <Brain className="w-4 h-4 text-blue-400" />,
    badge: null,
  },
  running: {
    border: 'border-yellow-400/60',
    glow: 'shadow-[0_0_20px_rgba(234,179,8,0.4)]',
    bg: 'bg-slate-800/90',
    icon: <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />,
    badge: <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-yellow-400/20 text-yellow-300 border border-yellow-400/40">THINKING...</span>,
  },
  yes: {
    border: 'border-emerald-400/70',
    glow: 'shadow-[0_0_20px_rgba(52,211,153,0.4)]',
    bg: 'bg-emerald-950/60',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    badge: <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">YES</span>,
  },
  no: {
    border: 'border-rose-400/70',
    glow: 'shadow-[0_0_20px_rgba(251,113,133,0.4)]',
    bg: 'bg-rose-950/60',
    icon: <XCircle className="w-4 h-4 text-rose-400" />,
    badge: <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-400/20 text-rose-300 border border-rose-400/40">NO</span>,
  },
  error: {
    border: 'border-orange-400/70',
    glow: 'shadow-[0_0_20px_rgba(251,146,60,0.3)]',
    bg: 'bg-orange-950/60',
    icon: <AlertCircle className="w-4 h-4 text-orange-400" />,
    badge: <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-orange-400/20 text-orange-300 border border-orange-400/40">ERROR</span>,
  },
};

export const DecisionNode = memo(({ id, data, selected, onEdit }: DecisionNodeProps & { onEdit?: (id: string) => void }) => {
  const status = data.status ?? 'idle';
  const config = statusConfig[status];

  return (
    <div
      className={`
        relative min-w-[200px] max-w-[280px] rounded-xl border backdrop-blur-md
        transition-all duration-300 cursor-pointer group
        ${config.border} ${config.glow} ${config.bg}
        ${selected ? 'ring-2 ring-blue-400/60 ring-offset-2 ring-offset-transparent' : ''}
      `}
      onDoubleClick={() => onEdit?.(id)}
    >
      {/* Animated border for running state */}
      {status === 'running' && (
        <div className="absolute inset-0 rounded-xl border border-yellow-400/40 animate-pulse" />
      )}

      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10">
        {config.icon}
        <span className="text-xs font-semibold text-white/80 truncate flex-1">{data.label}</span>
        {config.badge}
        {data.executionOrder !== undefined && (
          <span className="text-[10px] text-white/40 font-mono">#{data.executionOrder}</span>
        )}
      </div>

      {/* Prompt */}
      <div className="px-3 py-2.5">
        <p className="text-xs text-white/70 leading-relaxed line-clamp-3">
          {data.prompt || <span className="italic text-white/30">Double-click to set prompt...</span>}
        </p>
      </div>

      {/* Edit hint */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit?.(id); }}
          className="p-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
        >
          <Edit2 className="w-3 h-3 text-white/60" />
        </button>
      </div>

      {/* YES/NO handles */}
      <div className="flex justify-between px-3 pb-2.5 pt-1">
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] font-bold text-emerald-400/70">YES</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] font-bold text-rose-400/70">NO</span>
        </div>
      </div>

      {/* Source handles - YES (left bottom) and NO (right bottom) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        style={{ left: '30%', background: '#34d399', border: '2px solid #065f46', width: 10, height: 10, bottom: -5 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        style={{ left: '70%', background: '#fb7185', border: '2px solid #881337', width: 10, height: 10, bottom: -5 }}
      />

      {/* Target handle */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#94a3b8', border: '2px solid #1e293b', width: 10, height: 10, top: -5 }}
      />
    </div>
  );
});

DecisionNode.displayName = 'DecisionNode';

// Start Node
export const StartNode = memo(({ data }: NodeProps & { data: DecisionNodeData }) => (
  <div className="relative">
    <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 border border-blue-400/40 shadow-[0_0_20px_rgba(96,165,250,0.3)]">
      <Play className="w-3.5 h-3.5 text-white fill-white" />
      <span className="text-sm font-bold text-white">{data.label || 'START'}</span>
    </div>
    <Handle
      type="source"
      position={Position.Bottom}
      style={{ background: '#60a5fa', border: '2px solid #1e40af', width: 10, height: 10, bottom: -5 }}
    />
  </div>
));
StartNode.displayName = 'StartNode';

// End Node
export const EndNode = memo(({ data }: NodeProps & { data: DecisionNodeData }) => (
  <div className="relative">
    <Handle
      type="target"
      position={Position.Top}
      style={{ background: '#94a3b8', border: '2px solid #1e293b', width: 10, height: 10, top: -5 }}
    />
    <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-slate-700 to-slate-800 border border-white/20 shadow-lg">
      <Square className="w-3.5 h-3.5 text-white/60 fill-white/30" />
      <span className="text-sm font-bold text-white/70">{data.label || 'END'}</span>
    </div>
  </div>
));
EndNode.displayName = 'EndNode';
