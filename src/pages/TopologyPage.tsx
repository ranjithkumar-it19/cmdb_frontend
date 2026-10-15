import { useEffect, useState, useMemo, useRef } from 'react';
import { relationshipsApi } from '../api/client';
import type { TopologyGraphResponse } from '../types';
import {
  Server, Monitor, Wifi, RefreshCw, ZoomIn, ZoomOut,
  Maximize2, ArrowRight, Layers, Info, ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

const typeTheme: Record<string, { bg: string; border: string; text: string; icon: any; label: string }> = {
  network_device: { bg: '#ebf8ff', border: '#0057d2', text: '#0057d2', icon: Wifi, label: 'Switch / Router' },
  server: { bg: '#e8f5e9', border: '#107e3e', text: '#107e3e', icon: Server, label: 'Physical Server' },
  virtual_machine: { bg: '#f7f4ff', border: '#7030a0', text: '#7030a0', icon: Server, label: 'Virtual Machine' },
  workstation: { bg: '#fff8e1', border: '#b78103', text: '#b78103', icon: Monitor, label: 'Workstation' },
};

const relColors: Record<string, string> = {
  hosted_on: '#7030a0',
  connects_to: '#0057d2',
  communicates_with: '#107e3e',
  depends_on: '#b78103',
};

export default function TopologyPage() {
  const [data, setData] = useState<TopologyGraphResponse | null>(null);
  const [inferring, setInferring] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const loadGraph = async () => {
    try {
      const res = await relationshipsApi.graph();
      setData(res);
      if (res.nodes.length > 0 && !selectedNodeId) {
        setSelectedNodeId(res.nodes[0].id);
      }
    } catch (err) {
      console.error('Failed to load topology graph:', err);
    }
  };

  useEffect(() => {
    loadGraph();
  }, []);

  const handleInfer = async () => {
    setInferring(true);
    try {
      await relationshipsApi.infer();
      await loadGraph();
    } catch (err) {
      console.error('Topology inference failed:', err);
    } finally {
      setInferring(false);
    }
  };

  // Compute 2D node coordinates in a circular / tiered network layout
  const nodePositions = useMemo(() => {
    if (!data?.nodes.length) return {};
    const positions: Record<string, { x: number; y: number }> = {};
    const width = 850;
    const height = 550;
    const cx = width / 2;
    const cy = height / 2;

    const switches = data.nodes.filter(n => n.type === 'network_device');
    const servers = data.nodes.filter(n => n.type === 'server');
    const vms = data.nodes.filter(n => n.type === 'virtual_machine');
    const others = data.nodes.filter(n => n.type !== 'network_device' && n.type !== 'server' && n.type !== 'virtual_machine');

    // Switches in Center
    switches.forEach((sw, i) => {
      const angle = (i / Math.max(1, switches.length)) * 2 * Math.PI;
      const radius = switches.length === 1 ? 0 : 70;
      positions[sw.id] = { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
    });

    // Physical Servers in Middle Ring
    servers.forEach((srv, i) => {
      const angle = ((i + 0.5) / Math.max(1, servers.length)) * 2 * Math.PI;
      positions[srv.id] = { x: cx + Math.cos(angle) * 160, y: cy + Math.sin(angle) * 160 };
    });

    // VMs and Workstations in Outer Ring
    const outerNodes = [...vms, ...others];
    outerNodes.forEach((node, i) => {
      const angle = (i / Math.max(1, outerNodes.length)) * 2 * Math.PI;
      positions[node.id] = { x: cx + Math.cos(angle) * 260, y: cy + Math.sin(angle) * 230 };
    });

    return positions;
  }, [data]);

  const filteredNodes = useMemo(() => {
    if (!data?.nodes) return [];
    if (typeFilter === 'all') return data.nodes;
    return data.nodes.filter(n => n.type === typeFilter);
  }, [data, typeFilter]);

  const filteredNodeIds = useMemo(() => new Set(filteredNodes.map(n => n.id)), [filteredNodes]);

  const filteredEdges = useMemo(() => {
    if (!data?.edges) return [];
    return data.edges.filter(e => filteredNodeIds.has(e.source) && filteredNodeIds.has(e.target));
  }, [data, filteredNodeIds]);

  const selectedNode = useMemo(() => {
    return data?.nodes.find(n => n.id === selectedNodeId) || null;
  }, [data, selectedNodeId]);

  const selectedNodeEdges = useMemo(() => {
    if (!data?.edges || !selectedNodeId) return [];
    return data.edges.filter(e => e.source === selectedNodeId || e.target === selectedNodeId);
  }, [data, selectedNodeId]);

  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const onMouseUp = () => setIsDragging(false);

  return (
    <div className="space-y-0">

      {/* ─── CONTROLS BAR ─── */}
      <section className="bg-[#f5f6f7] border-b border-[#e1e4e8] py-3 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[13px]">
          <div className="flex items-center gap-3">
            <span className="text-[#545454] font-medium flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-[#0057d2]" />
              Filter Class:
            </span>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-[#ffffff] border border-[#c2c8cf] rounded-[6px] px-3 py-1.5 text-[13px] text-[#000000] focus:outline-none focus:border-[#0057d2]"
            >
              <option value="all">All Infrastructure ({data?.nodes.length || 0})</option>
              <option value="server">Physical Servers</option>
              <option value="virtual_machine">Virtual Machines</option>
              <option value="network_device">Network Devices</option>
              <option value="workstation">Workstations</option>
            </select>
          </div>

          {/* Canvas Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInfer}
              disabled={inferring}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#c2c8cf] bg-[#ffffff] px-2.5 py-1.5 text-[#223548] hover:bg-[#eaecee] disabled:cursor-wait disabled:opacity-60"
              title="Infer relationships from asset inventory"
            >
              <RefreshCw className={`h-4 w-4 ${inferring ? 'animate-spin' : ''}`} />
              {inferring ? 'Inferring...' : 'Infer Links'}
            </button>
            <button
              onClick={() => setZoom(z => Math.min(2, z + 0.15))}
              className="p-1.5 bg-[#ffffff] border border-[#c2c8cf] rounded-[4px] hover:bg-[#eaecee] text-[#223548]"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom(z => Math.max(0.5, z - 0.15))}
              className="p-1.5 bg-[#ffffff] border border-[#c2c8cf] rounded-[4px] hover:bg-[#eaecee] text-[#223548]"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
              className="p-1.5 bg-[#ffffff] border border-[#c2c8cf] rounded-[4px] hover:bg-[#eaecee] text-[#223548]"
              title="Reset View"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <span className="text-[12px] text-[#545454] ml-2">Zoom: {Math.round(zoom * 100)}%</span>
          </div>
        </div>
      </section>

      {/* ─── GRAPH CANVAS AND DETAIL DRAWER ─── */}
      <section className="bg-[#ffffff] py-6 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Interactive SVG Canvas (3 Cols) */}
          <div className="lg:col-span-3 border border-[#d8dcde] rounded-[8px] bg-[#fcfdfe] relative overflow-hidden h-[620px] select-none">
            {/* Watermark legend */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm border border-[#e1e4e8] rounded-[6px] p-3 shadow-none text-[12px] z-10 space-y-1.5">
              <div className="font-semibold text-[#000000] mb-1">Topology Legend</div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#0057d2]" />
                <span className="text-[#475e75]">Network Core Switch</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#107e3e]" />
                <span className="text-[#475e75]">Physical Hypervisor</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#7030a0]" />
                <span className="text-[#475e75]">Virtual Machine</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#b78103]" />
                <span className="text-[#475e75]">Client Workstation</span>
              </div>
            </div>

            <div
              className="w-full h-full cursor-grab active:cursor-grabbing"
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
            >
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 850 550"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                }}
              >
                <defs>
                  {/* Arrow marker */}
                  <marker
                    id="arrowhead"
                    markerWidth="7"
                    markerHeight="7"
                    refX="14"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 7 3.5, 0 7" fill="#8997a5" />
                  </marker>
                </defs>

                {/* Edges */}
                {filteredEdges.map(edge => {
                  const p1 = nodePositions[edge.source];
                  const p2 = nodePositions[edge.target];
                  if (!p1 || !p2) return null;
                  const isHighlighted = selectedNodeId === edge.source || selectedNodeId === edge.target;
                  const color = relColors[edge.type] || '#8997a5';

                  return (
                    <g key={edge.id}>
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={isHighlighted ? color : '#d8dcde'}
                        strokeWidth={isHighlighted ? 2.5 : 1.2}
                        strokeDasharray={edge.type === 'hosted_on' ? '4 3' : undefined}
                        markerEnd="url(#arrowhead)"
                      />
                      {/* Edge Label on Midpoint */}
                      <text
                        x={(p1.x + p2.x) / 2}
                        y={(p1.y + p2.y) / 2 - 5}
                        fill={isHighlighted ? color : '#8997a5'}
                        fontSize="9"
                        fontFamily="monospace"
                        textAnchor="middle"
                        className="pointer-events-none select-none bg-white font-semibold"
                      >
                        {edge.type}
                      </text>
                    </g>
                  );
                })}

                {/* Nodes */}
                {filteredNodes.map(node => {
                  const pos = nodePositions[node.id];
                  if (!pos) return null;
                  const theme = typeTheme[node.type] || typeTheme.server;
                  const isSelected = selectedNodeId === node.id;

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(node.id);
                      }}
                      className="cursor-pointer"
                    >
                      {/* Outer pulse when selected */}
                      {isSelected && (
                        <circle
                          r="26"
                          fill="none"
                          stroke={theme.border}
                          strokeWidth="2"
                          strokeDasharray="3 3"
                          className="animate-spin"
                          style={{ animationDuration: '6s' }}
                        />
                      )}

                      {/* Main node bubble */}
                      <circle
                        r="20"
                        fill={theme.bg}
                        stroke={theme.border}
                        strokeWidth={isSelected ? 3 : 1.8}
                        className="transition-all hover:scale-110"
                      />

                      {/* Node initial / mark */}
                      <text
                        y="4"
                        fill={theme.text}
                        fontSize="11"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        {node.type === 'network_device' ? 'SW' : node.type === 'server' ? 'SRV' : node.type === 'virtual_machine' ? 'VM' : 'WS'}
                      </text>

                      {/* Node Label Below */}
                      <text
                        y="34"
                        fill="#000000"
                        fontSize="11"
                        fontWeight="600"
                        textAnchor="middle"
                        className="select-none"
                      >
                        {node.label.length > 18 ? node.label.substring(0, 16) + '...' : node.label}
                      </text>

                      {/* IP Subtitle */}
                      <text
                        y="46"
                        fill="#475e75"
                        fontSize="9"
                        fontFamily="monospace"
                        textAnchor="middle"
                        className="select-none"
                      >
                        {node.ip || 'no-ip'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Detail Pane (1 Col) */}
          <div className="bg-[#f5f6f7] border border-[#d8dcde] rounded-[8px] p-5 flex flex-col justify-between">
            {selectedNode ? (
              <div className="space-y-5">
                <div className="border-b border-[#e1e4e8] pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-[2px] bg-[#107e3e]" />
                    <span className="text-[12px] font-medium text-[#475e75] uppercase tracking-wider">
                      Selected Topology Node
                    </span>
                  </div>
                  <h2 className="text-[18px] font-semibold text-[#000000] tracking-tight">
                    {selectedNode.label}
                  </h2>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[12px] px-2 py-0.5 rounded-[4px] font-medium border bg-[#ffffff] border-[#d8dcde] capitalize">
                      {selectedNode.type.replace('_', ' ')}
                    </span>
                    <span className="text-[12px] px-2 py-0.5 rounded-[4px] font-medium bg-[#e8f5e9] text-[#107e3e] border border-[#c8e6c9] capitalize">
                      {selectedNode.status}
                    </span>
                  </div>
                </div>

                {/* Node Attributes */}
                <div className="space-y-3 text-[13px]">
                  <div>
                    <div className="text-[11px] text-[#545454] uppercase font-semibold">Primary IP Address</div>
                    <div className="font-mono text-[#000000] font-medium mt-0.5">{selectedNode.ip || 'Not assigned'}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#545454] uppercase font-semibold">Asset ID</div>
                    <div className="font-mono text-[11px] text-[#475e75] mt-0.5">{selectedNode.id}</div>
                  </div>
                </div>

                {/* Direct Relationships */}
                <div className="border-t border-[#e1e4e8] pt-4">
                  <div className="text-[12px] font-semibold text-[#000000] mb-2 flex items-center justify-between">
                    <span>Active Links ({selectedNodeEdges.length})</span>
                    <span className="text-[11px] text-[#545454] font-normal">Reconciled</span>
                  </div>

                  {selectedNodeEdges.length === 0 ? (
                    <div className="text-[12px] text-[#545454] py-3 text-center">
                      No connected relationships recorded for this node.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {selectedNodeEdges.map(edge => {
                        const isSource = edge.source === selectedNode.id;
                        const partnerId = isSource ? edge.target : edge.source;
                        const partnerNode = data?.nodes.find(n => n.id === partnerId);

                        return (
                          <div
                            key={edge.id}
                            onClick={() => setSelectedNodeId(partnerId)}
                            className="bg-[#ffffff] border border-[#e1e4e8] rounded-[6px] p-2 text-[12px] hover:border-[#0057d2] cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#545454]">
                              <span className="font-mono font-semibold" style={{ color: relColors[edge.type] || '#0057d2' }}>
                                {edge.type}
                              </span>
                              <span>{Math.round(edge.confidence * 100)}% conf</span>
                            </div>
                            <div className="mt-1 font-medium text-[#000000] flex items-center gap-1.5 truncate">
                              <ArrowRight className="h-3 w-3 text-[#8997a5] shrink-0" />
                              <span className="truncate">{partnerNode?.label || partnerId}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <Link
                    to={`/assets/${selectedNode.id}`}
                    className="w-full h-9 bg-[#ffffff] border border-[#c2c8cf] hover:bg-[#eaecee] text-[#0057d2] text-[13px] font-medium rounded-[6px] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Open Asset Details</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-24 text-center text-[#545454]">
                <Info className="h-8 w-8 mx-auto text-[#8997a5] mb-2" />
                <p className="text-[13px]">Click on any node in the topology canvas to inspect properties and active links.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
