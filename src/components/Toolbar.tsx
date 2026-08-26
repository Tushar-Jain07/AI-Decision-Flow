'use client';

import React from 'react';
import { 
  Plus, Play, RotateCcw, Download, Upload, Save, FolderOpen, 
  Cpu, Zap, Square, Trash2
} from 'lucide-react';
import type { ExecutionState } from '@/types';

interface ToolbarProps {
  executionState: ExecutionState;
  hasNodes: boolean;
  hasStartNode: boolean;
  onAddDecisionNode: () => void;
  onAddStartNode: () => void;
  onAddEndNode: () => void;
  onRun: () => void;
  onReset: () => void;
  onExport: () => void;
  onImport: () => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
}

export function Toolbar({
  executionState,
  hasNodes,
  hasStartNode,
  onAddDecisionNode,
  onAddStartNode,
  onAddEndNode,
  onRun,
  onReset,
  onExport,
  onImport,
  onSave,
  onLoad,
  onClear,
}: ToolbarProps) {
  const isRunning = executionState.status === 'running';

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/90 backdrop-blur-md border-b border-white/10">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-3">
        <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-bold text-white hidden sm:block">AI Decision Flow</span>
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Add nodes group */}
      <div className="flex items-center gap-1">
        <span className="text-[10px] text-white/30 uppercase tracking-wider hidden md:block mr-1">Add</span>
        <button
          onClick={onAddStartNode}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all"
          title="Add Start Node"
        >
          <Play className="w-3 h-3 fill-current" />
          <span className="hidden lg:block">Start</span>
        </button>
        <button
          onClick={onAddDecisionNode}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/80 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Add Decision Node"
        >
          <Plus className="w-3 h-3" />
          <span className="hidden lg:block">Decision</span>
        </button>
        <button
          onClick={onAddEndNode}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 bg-slate-500/10 hover:bg-slate-500/20 border border-slate-500/20 transition-all"
          title="Add End Node"
        >
          <Square className="w-3 h-3 fill-current" />
          <span className="hidden lg:block">End</span>
        </button>
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Execution group */}
      <div className="flex items-center gap-1">
        <button
          onClick={onRun}
          disabled={isRunning || !hasStartNode}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
            ${isRunning 
              ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 cursor-not-allowed' 
              : !hasStartNode
                ? 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_12px_rgba(52,211,153,0.3)] hover:shadow-[0_0_18px_rgba(52,211,153,0.4)]'
            }
          `}
          title={!hasStartNode ? 'Add a Start node first' : 'Run Workflow'}
        >
          <Cpu className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
          {isRunning ? 'Running...' : 'Run'}
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Reset Execution"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Reset</span>
        </button>
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* File operations */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSave}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Save Workflow"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Save</span>
        </button>
        <button
          onClick={onLoad}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Load Workflow"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Load</span>
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Export as JSON"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Export</span>
        </button>
        <button
          onClick={onImport}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white/90 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          title="Import from JSON"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Import</span>
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          onClick={onClear}
          disabled={!hasNodes}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-400/60 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          title="Clear Canvas"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden lg:block">Clear</span>
        </button>

        {/* Status indicator */}
        <div className={`
          flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium border
          ${executionState.status === 'idle' 
            ? 'bg-slate-800 text-white/40 border-white/10' 
            : executionState.status === 'running' 
              ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30'
              : executionState.status === 'completed'
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
          }
        `}>
          <div className={`w-1.5 h-1.5 rounded-full ${
            executionState.status === 'idle' ? 'bg-white/30' 
            : executionState.status === 'running' ? 'bg-yellow-400 animate-pulse'
            : executionState.status === 'completed' ? 'bg-emerald-400'
            : 'bg-rose-400'
          }`} />
          {executionState.status.toUpperCase()}
        </div>
      </div>
    </div>
  );
}
