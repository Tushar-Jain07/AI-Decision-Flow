'use client';

import React, { useRef } from 'react';
import { ChevronRight, Clock, CheckCircle2, XCircle, AlertCircle, PlayCircle, StopCircle, X, Download } from 'lucide-react';
import type { ExecutionLog, ExecutionState } from '@/types';

interface ExecutionPanelProps {
  executionState: ExecutionState;
  onClose: () => void;
}

function LogIcon({ result }: { result: ExecutionLog['result'] }) {
  switch (result) {
    case 'START': return <PlayCircle className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
    case 'END': return <StopCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
    case 'YES': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    case 'NO': return <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
    case 'ERROR': return <AlertCircle className="w-3.5 h-3.5 text-orange-400 shrink-0" />;
    default: return <ChevronRight className="w-3.5 h-3.5 text-white/40 shrink-0" />;
  }
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
}

function getDuration(start?: string, end?: string): string {
  if (!start) return '';
  const ms = new Date(end ?? new Date()).getTime() - new Date(start).getTime();
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

export function ExecutionPanel({ executionState, onClose }: ExecutionPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const exportLogs = () => {
    const data = JSON.stringify(executionState.logs, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `execution-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/95 backdrop-blur-md border-l border-white/10 w-80">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-slate-800/50 shrink-0">
        <div className="flex items-center gap-2 flex-1">
          <div className={`w-2 h-2 rounded-full shrink-0 ${
            executionState.status === 'idle' ? 'bg-white/30'
            : executionState.status === 'running' ? 'bg-yellow-400 animate-pulse'
            : executionState.status === 'completed' ? 'bg-emerald-400'
            : 'bg-rose-400'
          }`} />
          <span className="text-xs font-semibold text-white/90">Execution Logs</span>
          {executionState.logs.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/10 text-white/50">
              {executionState.logs.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {executionState.logs.length > 0 && (
            <button
              onClick={exportLogs}
              className="p-1 rounded hover:bg-white/10 transition-colors"
              title="Export logs"
            >
              <Download className="w-3.5 h-3.5 text-white/40 hover:text-white/80" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-white/40 hover:text-white/80" />
          </button>
        </div>
      </div>

      {/* Stats bar */}
      {executionState.status !== 'idle' && (
        <div className="flex items-center gap-3 px-4 py-2 border-b border-white/5 bg-slate-800/20 shrink-0">
          <div className="text-[10px] text-white/40">
            Steps: <span className="text-white/70 font-mono">{executionState.logs.filter(l => l.result === 'YES' || l.result === 'NO').length}</span>
          </div>
          {executionState.startTime && (
            <div className="text-[10px] text-white/40">
              Duration: <span className="text-white/70 font-mono">{getDuration(executionState.startTime, executionState.endTime)}</span>
            </div>
          )}
          <div className="text-[10px] text-white/40">
            YES: <span className="text-emerald-400 font-mono">{executionState.logs.filter(l => l.result === 'YES').length}</span>
            {' / '}
            NO: <span className="text-rose-400 font-mono">{executionState.logs.filter(l => l.result === 'NO').length}</span>
          </div>
        </div>
      )}

      {/* Logs */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
        {executionState.logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-3">
              <Clock className="w-5 h-5 text-white/20" />
            </div>
            <p className="text-xs text-white/30">No execution logs yet.</p>
            <p className="text-[11px] text-white/20 mt-1">Press Run to start the workflow.</p>
          </div>
        ) : (
          executionState.logs.map((log, index) => (
            <div
              key={log.id}
              className={`
                flex gap-2.5 p-2.5 rounded-lg border transition-all
                ${log.result === 'YES' 
                  ? 'bg-emerald-950/40 border-emerald-500/20' 
                  : log.result === 'NO'
                    ? 'bg-rose-950/40 border-rose-500/20'
                    : log.result === 'ERROR'
                      ? 'bg-orange-950/40 border-orange-500/20'
                      : log.result === 'START'
                        ? 'bg-blue-950/30 border-blue-500/20'
                        : 'bg-slate-800/30 border-white/5'
                }
              `}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <LogIcon result={log.result} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 mb-0.5">
                  <span className="text-[10px] font-medium text-white/70 truncate">{log.nodeLabel}</span>
                  <span className="ml-auto text-[9px] text-white/30 font-mono shrink-0">{formatTime(log.timestamp)}</span>
                </div>
                <p className="text-[11px] text-white/50 leading-relaxed">{log.message}</p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
