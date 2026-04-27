"use client";

import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  type Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { MindMapNode, MindMapEdge } from "@/lib/parseAnalysis";

const GROUP_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  concept:  { bg: "#eef2ff", border: "#6366f1", text: "#3730a3" },
  method:   { bg: "#f0fdf4", border: "#22c55e", text: "#15803d" },
  result:   { bg: "#fff7ed", border: "#f97316", text: "#c2410c" },
  dataset:  { bg: "#fdf4ff", border: "#a855f7", text: "#7e22ce" },
  model:    { bg: "#eff6ff", border: "#3b82f6", text: "#1d4ed8" },
  other:    { bg: "#f8fafc", border: "#94a3b8", text: "#475569" },
};

function buildFlowNodes(nodes: MindMapNode[]): Node[] {
  const cols = Math.ceil(Math.sqrt(nodes.length));
  return nodes.map((n, i) => {
    const colors = GROUP_COLORS[n.group] ?? GROUP_COLORS.other;
    return {
      id: n.id,
      position: { x: (i % cols) * 220, y: Math.floor(i / cols) * 130 },
      data: { label: n.label, detail: n.detail, group: n.group },
      style: {
        background: colors.bg,
        border: `2px solid ${colors.border}`,
        color: colors.text,
        borderRadius: 10,
        padding: "10px 14px",
        fontSize: 13,
        fontWeight: 600,
        minWidth: 120,
        maxWidth: 180,
        textAlign: "center" as const,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      },
    };
  });
}

function buildFlowEdges(edges: MindMapEdge[]): Edge[] {
  return edges.map((e, i) => ({
    id: `e-${i}`,
    source: e.source,
    target: e.target,
    label: e.label,
    labelStyle: { fontSize: 11, fill: "#64748b" },
    labelBgStyle: { fill: "#f8fafc", fillOpacity: 0.9 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#94a3b8", width: 16, height: 16 },
    style: { stroke: "#cbd5e1", strokeWidth: 1.5 },
    type: "smoothstep",
  }));
}

export function MindMapTab({
  nodes: rawNodes,
  edges: rawEdges,
}: {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}) {
  const [nodes, , onNodesChange] = useNodesState(buildFlowNodes(rawNodes));
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildFlowEdges(rawEdges));
  const [tooltip, setTooltip] = useState<{ label: string; detail: string; group: string } | null>(null);

  const onConnect = useCallback((c: Connection) => setEdges((eds) => addEdge(c, eds)), [setEdges]);

  const onNodeClick = useCallback((_: unknown, node: Node) => {
    const data = node.data as { label: string; detail?: string; group: string };
    if (data.detail) setTooltip({ label: data.label as string, detail: data.detail, group: data.group as string });
  }, []);

  const legend = Object.entries(GROUP_COLORS).filter(([k]) => rawNodes.some((n) => n.group === k));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-xs">
        {legend.map(([group, colors]) => (
          <span key={group} className="flex items-center gap-1.5 px-2 py-1 rounded-full border" style={{ background: colors.bg, borderColor: colors.border, color: colors.text }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: colors.border }} />
            {group}
          </span>
        ))}
      </div>

      <div className="relative rounded-xl border border-slate-200 overflow-hidden" style={{ height: 700 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={() => setTooltip(null)}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.3}
          maxZoom={2}
          attributionPosition="top-right"
        >
          <Background color="#e2e8f0" gap={20} size={1} />
          <Controls position="bottom-left" />
          <MiniMap
            position="bottom-right"
            nodeColor={(n) => {
              const g = (n.data as { group?: string }).group ?? "other";
              return GROUP_COLORS[g]?.border ?? "#94a3b8";
            }}
            maskColor="rgba(248,250,252,0.7)"
          />
        </ReactFlow>

        {tooltip && (
          <div className="absolute top-4 right-4 max-w-xs bg-white rounded-xl border border-slate-200 shadow-lg p-4 z-10">
            <div className="flex justify-between items-start gap-2">
              <p className="font-semibold text-slate-800 text-sm">{tooltip.label}</p>
              <button onClick={() => setTooltip(null)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button>
            </div>
            <p className="text-xs text-indigo-500 uppercase tracking-wider mt-1 mb-2">{tooltip.group}</p>
            <p className="text-slate-600 text-sm leading-relaxed">{tooltip.detail}</p>
          </div>
        )}
      </div>
      <p className="text-slate-400 text-xs text-center">Click a node to see details · Scroll to zoom · Drag to pan</p>
    </div>
  );
}
