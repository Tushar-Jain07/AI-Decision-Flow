'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Brain } from 'lucide-react';
import type { WorkflowNode } from '@/types';

interface NodeEditorProps {
  node: WorkflowNode | null;
  onSave: (id: string, label: string, prompt: string) => void;
  onClose: () => void;
}

export function NodeEditor({ node, onSave, onClose }: NodeEditorProps) {
  const [label, setLabel] = useState('');
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    if (node) {
      setLabel(node.data.label || '');
      setPrompt(node.data.prompt || '');
    }
  }, [node]);

  if (!node) return null;

  const handleSave = () => {
    onSave(node.id, label, prompt);
    onClose();
  };

  const examples = [
    'Is this a support request?',
    'Is the user authenticated?',
    'Does the input contain sensitive data?',
    'Is the sentiment positive?',
    'Is this a high-priority item?',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-md mx-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 bg-slate-800/50">
          <div className="p-1.5 rounded-lg bg-blue-500/20">
            <Brain className="w-4 h-4 text-blue-400" />
          </div>
          <h2 className="text-sm font-semibold text-white">Edit Decision Node</h2>
          <button
            onClick={onClose}
            className="ml-auto p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* Label */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">Node Label</label>
            <input
              type="text"
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="e.g., Support Check"
              className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
            />
          </div>

          {/* Prompt */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-1.5">
              Decision Prompt
              <span className="ml-2 text-[10px] text-blue-400/70 font-normal">AI will answer YES or NO</span>
            </label>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Ask a yes/no question..."
              rows={3}
              className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all resize-none"
            />
          </div>

          {/* Examples */}
          <div>
            <p className="text-[11px] text-white/40 mb-2">Quick examples:</p>
            <div className="flex flex-wrap gap-1.5">
              {examples.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(ex)}
                  className="px-2 py-1 rounded-md text-[10px] text-white/50 bg-white/5 hover:bg-white/10 hover:text-white/80 border border-white/10 transition-all"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 py-4 border-t border-white/10 bg-slate-800/30">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg text-sm text-white/60 border border-white/10 hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            Save Node
          </button>
        </div>
      </div>
    </div>
  );
}
