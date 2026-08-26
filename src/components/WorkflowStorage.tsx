'use client';

import React, { useState, useEffect } from 'react';
import { X, FolderOpen, Trash2, Clock } from 'lucide-react';
import type { SavedWorkflow, WorkflowGraph } from '@/types';

const STORAGE_KEY = 'ai-decision-flow-saves';

export function getSavedWorkflows(): SavedWorkflow[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveWorkflow(name: string, graph: WorkflowGraph): SavedWorkflow {
  const saves = getSavedWorkflows();
  const workflow: SavedWorkflow = {
    id: `save-${Date.now()}`,
    name,
    savedAt: new Date().toISOString(),
    graph,
  };
  saves.unshift(workflow);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saves.slice(0, 20))); // keep last 20
  return workflow;
}

export function deleteWorkflow(id: string): void {
  const saves = getSavedWorkflows().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
}

interface SaveDialogProps {
  onSave: (name: string) => void;
  onClose: () => void;
}

export function SaveDialog({ onSave, onClose }: SaveDialogProps) {
  const [name, setName] = useState(`Workflow ${new Date().toLocaleTimeString()}`);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-80 mx-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-slate-800/50">
          <span className="text-sm font-semibold text-white">Save Workflow</span>
          <button onClick={onClose} className="ml-auto p-1 rounded hover:bg-white/10 transition-colors">
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>
        <div className="p-4">
          <label className="block text-xs text-white/60 mb-2">Workflow Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
            className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30"
            autoFocus
          />
        </div>
        <div className="flex gap-2 px-4 pb-4">
          <button onClick={onClose} className="flex-1 px-3 py-2 rounded-lg text-sm text-white/60 border border-white/10 hover:bg-white/5">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-3 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-500"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

interface LoadDialogProps {
  onLoad: (workflow: SavedWorkflow) => void;
  onClose: () => void;
}

export function LoadDialog({ onLoad, onClose }: LoadDialogProps) {
  const [saves, setSaves] = useState<SavedWorkflow[]>([]);

  useEffect(() => {
    setSaves(getSavedWorkflows());
  }, []);

  const handleDelete = (id: string) => {
    deleteWorkflow(id);
    setSaves(getSavedWorkflows());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-96 mx-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-slate-800/50">
          <FolderOpen className="w-4 h-4 text-white/60" />
          <span className="text-sm font-semibold text-white">Load Workflow</span>
          <button onClick={onClose} className="ml-auto p-1 rounded hover:bg-white/10 transition-colors">
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {saves.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <FolderOpen className="w-8 h-8 text-white/20 mb-2" />
              <p className="text-xs text-white/40">No saved workflows yet.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {saves.map(save => (
                <div
                  key={save.id}
                  className="flex items-center gap-2 p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 group cursor-pointer"
                  onClick={() => { onLoad(save); onClose(); }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/90 truncate font-medium">{save.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-white/30" />
                      <span className="text-[10px] text-white/30">
                        {new Date(save.savedAt).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-white/20 ml-1">
                        {save.graph.nodes.length} nodes
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(save.id); }}
                    className="p-1.5 rounded hover:bg-rose-500/20 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
