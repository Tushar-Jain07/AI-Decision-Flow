'use client';

import React, { memo } from 'react';
import { EdgeProps, getBezierPath, EdgeLabelRenderer, BaseEdge } from '@xyflow/react';

interface YesNoEdgeData {
  edgeType?: 'YES' | 'NO';
  active?: boolean;
}

const YesNoEdge = memo(({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps & { data?: YesNoEdgeData }) => {
  const edgeType = data?.edgeType ?? 'YES';
  const active = data?.active ?? false;
  const isYes = edgeType === 'YES';

  const color = isYes ? '#34d399' : '#fb7185';
  const activeColor = isYes ? '#6ee7b7' : '#fda4af';
  const glowColor = isYes ? 'rgba(52,211,153,0.6)' : 'rgba(251,113,133,0.6)';

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const strokeColor = active ? activeColor : selected ? activeColor : color;
  const strokeWidth = active ? 2.5 : selected ? 2.5 : 1.5;

  return (
    <>
      {/* Glow layer when active */}
      {active && (
        <path
          d={edgePath}
          stroke={glowColor}
          strokeWidth={8}
          fill="none"
          style={{ filter: 'blur(4px)' }}
        />
      )}

      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: active ? '8 4' : undefined,
          animation: active ? 'dashdraw 0.5s linear infinite' : undefined,
        }}
      />

      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
        >
          <div
            className={`
              px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all
              ${isYes 
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50' 
                : 'bg-rose-950/90 text-rose-300 border-rose-500/50'
              }
              ${active ? 'shadow-[0_0_10px_rgba(255,255,255,0.2)] scale-110' : ''}
            `}
          >
            {edgeType}
          </div>
        </div>
      </EdgeLabelRenderer>
    </>
  );
});

YesNoEdge.displayName = 'YesNoEdge';
export default YesNoEdge;
