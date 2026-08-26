'use client';

import dynamic from 'next/dynamic';

// Load FlowCanvas client-side only (React Flow requires browser APIs)
const FlowCanvas = dynamic(() => import('@/components/FlowCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 animate-pulse" />
          <div className="absolute inset-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 blur-xl opacity-50 animate-pulse" />
        </div>
        <p className="text-sm text-white/40">Loading AI Decision Flow...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  return <FlowCanvas />;
}
