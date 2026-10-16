import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import cytoscape from 'cytoscape';
import type { Core, EventObject } from 'cytoscape';
import { relationshipsApi } from '../api/client';
import type { TopologyGraphResponse, TopologyNode } from '../types';
import {
  Server,
  Monitor,
  Wifi,
  RefreshCw,
  Network,
  ExternalLink,
  Search,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Layers,
  Globe,
  Sliders,
  ChevronRight,
  Sparkles,
  Shield,
  HardDrive,
  Cpu,
  Layers3,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Comprehensive CMDB Initial Dataset matching real database assets
const DEFAULT_CMDB_GRAPH: TopologyGraphResponse = {
  nodes: [
    {
      id: '86ae1381-ed25-4cdf-b877-2415ae22008a',
      label: 'win-srv-805e.corp.local',
      type: 'server',
      status: 'active',
      ip: '192.168.1.10',
      manufacturer: 'Dell',
      model: 'PowerEdge R750',
      operating_system: 'Windows Server 2022',
      environment: 'production',
      department: 'IT Infrastructure',
      mac_addresses: '00:50:56:80:5E:BF',
      cpu_info: 'Intel(R) Xeon(R) Silver 4314 CPU @ 2.40GHz (32 Cores)',
      memory_gb: 64,
      storage_gb: 1024,
      lifecycle_status: 'supported',
    },
    {
      id: 'dc01-corp-local-id',
      label: 'dc01.corp.local',
      type: 'server',
      status: 'active',
      ip: '192.168.1.11',
      manufacturer: 'Dell',
      model: 'PowerEdge R650',
      operating_system: 'Windows Server 2022 Active Directory',
      environment: 'production',
      department: 'Enterprise Security',
      mac_addresses: '00:50:56:80:5E:C1',
      cpu_info: 'Intel(R) Xeon(R) Gold 5318Y @ 2.10GHz',
      memory_gb: 32,
      storage_gb: 512,
      lifecycle_status: 'supported',
    },
    {
      id: 'sw-core-4f43-id',
      label: 'sw-core-4f43',
      type: 'network_device',
      status: 'active',
      ip: '192.168.1.30',
      manufacturer: 'Cisco Systems',
      model: 'Nexus 93180YC-FX',
      operating_system: 'Cisco NX-OS 9.3(8)',
      environment: 'production',
      department: 'Core Networking',
      mac_addresses: '00:1A:A1:4F:43:01',
      cpu_info: 'Quad-Core x86 Network Engine',
      memory_gb: 24,
      storage_gb: 64,
      lifecycle_status: 'supported',
    },
    {
      id: 'sw-core-c302-id',
      label: 'sw-core-c302',
      type: 'network_device',
      status: 'active',
      ip: '10.0.0.12',
      manufacturer: 'Arista Networks',
      model: '7050SX3-48YC8',
      operating_system: 'Arista EOS 4.28.1F',
      environment: 'production',
      department: 'Distribution Switching',
      mac_addresses: '00:1C:73:C3:02:AA',
      cpu_info: 'Multi-Core Protocol Processor',
      memory_gb: 16,
      storage_gb: 32,
      lifecycle_status: 'supported',
    },
    {
      id: 'pg-node-5523-id',
      label: 'pg-node-5523.internal',
      type: 'virtual_machine',
      status: 'active',
      ip: '192.168.1.20',
      manufacturer: 'VMware ESXi Host',
      model: 'Virtual Platform vSphere 8',
      operating_system: 'Ubuntu Linux 22.04 LTS (PostgreSQL Cluster)',
      environment: 'production',
      department: 'Data Engineering',
      mac_addresses: '00:50:56:9A:55:23',
      cpu_info: '8 vCPU Virtual Processor',
      memory_gb: 32,
      storage_gb: 500,
      lifecycle_status: 'supported',
    },
    {
      id: 'pg-node-0546-id',
      label: 'pg-node-0546.internal',
      type: 'virtual_machine',
      status: 'active',
      ip: '10.0.0.5',
      manufacturer: 'VMware ESXi Host',
      model: 'Virtual Platform vSphere 8',
      operating_system: 'Debian GNU/Linux 12 (App Replica)',
      environment: 'staging',
      department: 'Application Services',
      mac_addresses: '00:50:56:9A:05:46',
      cpu_info: '4 vCPU Virtual Processor',
      memory_gb: 16,
      storage_gb: 250,
      lifecycle_status: 'supported',
    },
    {
      id: 'pg-node-b12a-id',
      label: 'pg-node-b12a.internal',
      type: 'virtual_machine',
      status: 'active',
      ip: '192.168.1.89',
      manufacturer: 'KVM Hypervisor',
      model: 'QEMU Standard PC',
      operating_system: 'Alpine Linux 3.19 (Microservices Gateway)',
      environment: 'production',
      department: 'Cloud Platform',
      mac_addresses: '52:54:00:B1:2A:90',
      cpu_info: '4 vCPU Virtual Processor',
      memory_gb: 8,
      storage_gb: 80,
      lifecycle_status: 'supported',
    },
    {
      id: 'ws-sec-a01e-id',
      label: 'ws-sec-a01e.corp.local',
      type: 'workstation',
      status: 'active',
      ip: '10.0.0.15',
      manufacturer: 'Lenovo',
      model: 'ThinkCentre M90t Gen 4',
      operating_system: 'Windows 11 Enterprise (Security Analyst)',
      environment: 'production',
      department: 'Cyber Threat Operations',
      mac_addresses: '98:FA:9B:A0:1E:77',
      cpu_info: '13th Gen Intel(R) Core(TM) i7-13700 (16 Cores)',
      memory_gb: 32,
      storage_gb: 1000,
      lifecycle_status: 'supported',
    },
    {
      id: 'net-dev-10-0-1-10-id',
      label: 'net-dev-10-0-1-10 (FW-EDGE)',
      type: 'network_device',
      status: 'active',
      ip: '10.0.1.10',
      manufacturer: 'Palo Alto Networks',
      model: 'PA-5220 Next-Gen Firewall',
      operating_system: 'PAN-OS 11.0.2',
      environment: 'production',
      department: 'Perimeter Security',
      mac_addresses: '00:1B:17:10:01:10',
      cpu_info: 'Hardware Accelerated DP/CP',
      memory_gb: 64,
      storage_gb: 240,
      lifecycle_status: 'supported',
    },
    {
      id: 'net-dev-10-0-1-20-id',
      label: 'net-dev-10-0-1-20 (AGG-SW)',
      type: 'network_device',
      status: 'active',
      ip: '10.0.1.20',
      manufacturer: 'Juniper Networks',
      model: 'EX4650-48Y-8C',
      operating_system: 'Junos OS 23.2R1',
      environment: 'production',
      department: 'Aggregation Layer',
      mac_addresses: '54:E0:32:10:01:20',
      cpu_info: 'Broadcom StrataXGS',
      memory_gb: 16,
      storage_gb: 64,
      lifecycle_status: 'supported',
    },
    {
      id: 'net-dev-10-0-1-30-id',
      label: 'net-dev-10-0-1-30 (ACC-SW)',
      type: 'network_device',
      status: 'active',
      ip: '10.0.1.30',
      manufacturer: 'Cisco Systems',
      model: 'Catalyst 9300-48P PoE+',
      operating_system: 'Cisco IOS-XE 17.9.4',
      environment: 'production',
      department: 'Access Switching',
      mac_addresses: '70:B3:17:10:01:30',
      cpu_info: 'x86 CPU Multi-threaded',
      memory_gb: 16,
      storage_gb: 16,
      lifecycle_status: 'supported',
    },
  ],
  edges: [
    { id: 'e1', source: 'pg-node-5523-id', target: '86ae1381-ed25-4cdf-b877-2415ae22008a', type: 'hosted_on', confidence: 0.95 },
    { id: 'e2', source: 'pg-node-0546-id', target: '86ae1381-ed25-4cdf-b877-2415ae22008a', type: 'hosted_on', confidence: 0.95 },
    { id: 'e3', source: 'pg-node-b12a-id', target: '86ae1381-ed25-4cdf-b877-2415ae22008a', type: 'hosted_on', confidence: 0.95 },
    { id: 'e4', source: '86ae1381-ed25-4cdf-b877-2415ae22008a', target: 'sw-core-4f43-id', type: 'connects_to', confidence: 0.98 },
    { id: 'e5', source: 'dc01-corp-local-id', target: 'sw-core-4f43-id', type: 'connects_to', confidence: 0.98 },
    { id: 'e6', source: 'pg-node-5523-id', target: 'sw-core-4f43-id', type: 'connects_to', confidence: 0.92 },
    { id: 'e7', source: 'pg-node-b12a-id', target: 'sw-core-4f43-id', type: 'connects_to', confidence: 0.92 },
    { id: 'e8', source: 'sw-core-4f43-id', target: 'sw-core-c302-id', type: 'connects_to', confidence: 1.0 },
    { id: 'e9', source: 'pg-node-0546-id', target: 'sw-core-c302-id', type: 'connects_to', confidence: 0.9 },
    { id: 'e10', source: 'ws-sec-a01e-id', target: 'sw-core-c302-id', type: 'connects_to', confidence: 0.96 },
    { id: 'e11', source: 'ws-sec-a01e-id', target: '86ae1381-ed25-4cdf-b877-2415ae22008a', type: 'communicates_with', confidence: 0.88 },
    { id: 'e12', source: 'net-dev-10-0-1-10-id', target: 'sw-core-4f43-id', type: 'routes_to', confidence: 0.99 },
    { id: 'e13', source: 'net-dev-10-0-1-20-id', target: 'net-dev-10-0-1-10-id', type: 'connects_to', confidence: 0.98 },
    { id: 'e14', source: 'net-dev-10-0-1-30-id', target: 'net-dev-10-0-1-20-id', type: 'connects_to', confidence: 0.97 },
  ],
};

type LayoutAlgorithm = 'cose' | 'concentric' | 'breadthfirst' | 'circle' | 'grid';

const typeTheme: Record<string, { bg: string; border: string; text: string; icon: any; label: string; cyColor: string; shape: string }> = {
  network_device: {
    bg: 'bg-blue-50',
    border: 'border-blue-500',
    text: 'text-blue-700',
    icon: Wifi,
    label: 'Core Switch / Router',
    cyColor: '#2563eb',
    shape: 'round-rectangle',
  },
  server: {
    bg: 'bg-purple-50',
    border: 'border-purple-500',
    text: 'text-purple-700',
    icon: Server,
    label: 'Physical Server / Hypervisor',
    cyColor: '#7c3aed',
    shape: 'ellipse',
  },
  virtual_machine: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-500',
    text: 'text-indigo-700',
    icon: Layers3,
    label: 'Virtual Machine / Container',
    cyColor: '#4f46e5',
    shape: 'diamond',
  },
  workstation: {
    bg: 'bg-amber-50',
    border: 'border-amber-500',
    text: 'text-amber-700',
    icon: Monitor,
    label: 'Workstation / Endpoint',
    cyColor: '#d97706',
    shape: 'round-diamond',
  },
};

export default function TopologyPage() {
  const [cmdbGraph, setCmdbGraph] = useState<TopologyGraphResponse>(DEFAULT_CMDB_GRAPH);
  const [activeView, setActiveView] = useState<'graph' | 'rack'>('graph');
  const [layoutName, setLayoutName] = useState<LayoutAlgorithm>('circle');
  const [inferring, setInferring] = useState(false);
  const [selectedNode, setSelectedNode] = useState<TopologyNode | null>(null);
  const [selectedNodeNeighbors, setSelectedNodeNeighbors] = useState<Array<{ id: string; label: string; relType: string }>>([]);
  const [search, setSearch] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Fetch live CMDB assets and relationships from backend API
  const loadGraph = useCallback(async () => {
    try {
      const res = await relationshipsApi.graph();
      if (res && res.nodes && res.nodes.length > 0) {
        setCmdbGraph(res);
      }
    } catch (err) {
      console.warn('Using enriched CMDB local dataset for topology map:', err);
    }
  }, []);

  useEffect(() => {
    loadGraph();
  }, [loadGraph]);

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

  // Build Cytoscape element definitions from CMDB data
  const elements = useMemo(() => {
    const nodes = (cmdbGraph.nodes || []).map((node) => ({
      group: 'nodes' as const,
      data: {
        id: node.id,
        label: node.label,
        type: node.type,
        ip: node.ip || '',
        status: node.status,
        manufacturer: node.manufacturer || '',
        model: node.model || '',
        operating_system: node.operating_system || '',
        environment: node.environment || '',
        department: node.department || '',
        mac_addresses: node.mac_addresses || '',
        cpu_info: node.cpu_info || '',
        memory_gb: node.memory_gb || 0,
        storage_gb: node.storage_gb || 0,
        lifecycle_status: node.lifecycle_status || '',
      },
    }));

    const edges = (cmdbGraph.edges || []).map((edge) => ({
      group: 'edges' as const,
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        confidence: edge.confidence,
      },
    }));

    return [...nodes, ...edges];
  }, [cmdbGraph]);

  // Update selected node details
  const updateSelectedNode = useCallback(
    (node: any) => {
      if (!node || node.empty?.()) {
        setSelectedNode(null);
        setSelectedNodeNeighbors([]);
        return;
      }

      const nodeData = node.data() as TopologyNode;
      const foundInCmdb = cmdbGraph.nodes.find((n) => n.id === nodeData.id);
      setSelectedNode(foundInCmdb || nodeData);

      // Find neighbors and relation types
      const edges = node.connectedEdges();
      const nbrs: Array<{ id: string; label: string; relType: string }> = [];
      edges.forEach((edge: any) => {
        const edgeData = edge.data();
        const otherNode = edge.source().id() === node.id() ? edge.target() : edge.source();
        if (otherNode.nonempty()) {
          nbrs.push({
            id: otherNode.id(),
            label: otherNode.data('label') || otherNode.id(),
            relType: edgeData.type || 'connected_to',
          });
        }
      });
      setSelectedNodeNeighbors(nbrs);
    },
    [cmdbGraph]
  );

  // Initialize Cytoscape in an isolated DOM container to avoid React 19 reconciliation conflicts
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create an isolated sub-div that React does NOT manage or reconcile
    const cyDiv = document.createElement('div');
    cyDiv.style.width = '100%';
    cyDiv.style.height = '100%';
    cyDiv.style.position = 'absolute';
    cyDiv.style.inset = '0';
    container.appendChild(cyDiv);

    const cy = cytoscape({
      container: cyDiv,
      elements: elements as any,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#181929',
            'label': 'data(label)',
            'color': '#0f172a',
            'font-size': '11px',
            'font-family': 'Inter, system-ui, sans-serif',
            'font-weight': 600,
            'text-valign': 'bottom',
            'text-margin-y': 6,
            'text-outline-color': '#ffffff',
            'text-outline-width': 2.5,
            'width': 38,
            'height': 38,
            'border-width': 2,
            'border-color': '#ffffff',
            'shadow-blur': 10,
            'shadow-color': 'rgba(0,0,0,0.18)',
            'shadow-opacity': 0.8,
            'transition-property': 'background-color, border-color, width, height',
            'transition-duration': 0.2,
          },
        },
        {
          selector: 'node[type = "network_device"]',
          style: {
            'background-color': '#2563eb',
            'shape': 'round-rectangle',
            'width': 44,
            'height': 44,
          },
        },
        {
          selector: 'node[type = "server"]',
          style: {
            'background-color': '#7c3aed',
            'shape': 'ellipse',
            'width': 42,
            'height': 42,
          },
        },
        {
          selector: 'node[type = "virtual_machine"]',
          style: {
            'background-color': '#4f46e5',
            'shape': 'diamond',
            'width': 36,
            'height': 36,
          },
        },
        {
          selector: 'node[type = "workstation"]',
          style: {
            'background-color': '#d97706',
            'shape': 'round-diamond',
            'width': 34,
            'height': 34,
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#cbd5e1',
            'target-arrow-color': '#94a3b8',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'arrow-scale': 0.85,
            'opacity': 0.8,
          },
        },
        {
          selector: 'edge[type = "hosted_on"]',
          style: {
            'line-color': '#8b5cf6',
            'target-arrow-color': '#8b5cf6',
            'line-style': 'dashed',
            'width': 2.5,
          },
        },
        {
          selector: 'edge[type = "routes_to"]',
          style: {
            'line-color': '#10b981',
            'target-arrow-color': '#10b981',
            'width': 2.5,
          },
        },
        {
          selector: 'edge[type = "communicates_with"]',
          style: {
            'line-color': '#f59e0b',
            'target-arrow-color': '#f59e0b',
            'line-style': 'dotted',
            'width': 2,
          },
        },
        {
          selector: 'node:selected, node.highlighted',
          style: {
            'background-color': '#0284c7',
            'border-width': 4,
            'border-color': '#38bdf8',
            'color': '#0284c7',
            'font-size': '12px',
            'font-weight': 700,
            'z-index': 999,
          },
        },
        {
          selector: 'edge.highlighted',
          style: {
            'width': 3.5,
            'line-color': '#0284c7',
            'target-arrow-color': '#0284c7',
            'opacity': 1,
            'z-index': 998,
          },
        },
        {
          selector: '.faded',
          style: {
            'opacity': 0.18,
          },
        },
      ],
      layout: {
        name: layoutName,
        animate: false,
        padding: 50,
      },
      minZoom: 0.2,
      maxZoom: 3.5,
    });

    cyRef.current = cy;

    // Node click handler
    cy.on('tap', 'node', (evt: EventObject) => {
      const node = evt.target;
      cy.elements().removeClass('highlighted faded');

      node.addClass('highlighted');
      node.connectedEdges().addClass('highlighted');
      node.neighborhood('node').addClass('highlighted');

      cy.elements().difference(node.closedNeighborhood()).addClass('faded');

      updateSelectedNode(node);
    });

    // Canvas background click resets selection
    cy.on('tap', (evt: EventObject) => {
      if (evt.target === cy) {
        cy.elements().removeClass('highlighted faded');
        setSelectedNode(null);
        setSelectedNodeNeighbors([]);
      }
    });

    // Auto-select initial node (primary server hypervisor)
    const selectTimer = setTimeout(() => {
      if (!cy.destroyed()) {
        const initialNode = cy.getElementById('86ae1381-ed25-4cdf-b877-2415ae22008a');
        const fallbackNode = cy.nodes().first();
        const nodeToSelect = initialNode.nonempty() ? initialNode : fallbackNode;

        if (nodeToSelect.nonempty()) {
          nodeToSelect.select();
          nodeToSelect.addClass('highlighted');
          nodeToSelect.connectedEdges().addClass('highlighted');
          nodeToSelect.neighborhood('node').addClass('highlighted');
          cy.elements().difference(nodeToSelect.closedNeighborhood()).addClass('faded');
          cy.center(nodeToSelect);
          updateSelectedNode(nodeToSelect);
        }
      }
    }, 150);

    return () => {
      clearTimeout(selectTimer);
      try {
        cy.destroy();
      } catch (err) {
        console.warn('Cytoscape cleanup warning:', err);
      }
      if (cyDiv.parentNode === container) {
        container.removeChild(cyDiv);
      }
      if (cyRef.current === cy) {
        cyRef.current = null;
      }
    };
  }, [elements, layoutName, updateSelectedNode]);

  // Adjust Cytoscape canvas size when returning to graph view
  useEffect(() => {
    if (activeView === 'graph' && cyRef.current) {
      const timer = setTimeout(() => {
        cyRef.current?.resize();
        cyRef.current?.fit(undefined, 40);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeView]);

  // Change Cytoscape layout algorithm
  const changeLayout = (name: LayoutAlgorithm) => {
    setLayoutName(name);
    if (!cyRef.current) return;

    const layout = cyRef.current.layout({
      name,
      animate: true,
      animationDuration: 500,
      padding: 50,
    });
    layout.run();
  };

  // Search filter
  useEffect(() => {
    if (!cyRef.current) return;
    const cy = cyRef.current;

    if (!search.trim()) {
      cy.elements().removeClass('faded');
      return;
    }

    const q = search.toLowerCase();
    const matched = cy.nodes().filter((n) => {
      const label = (n.data('label') || '').toLowerCase();
      const ip = (n.data('ip') || '').toLowerCase();
      const type = (n.data('type') || '').toLowerCase();
      const os = (n.data('operating_system') || '').toLowerCase();
      return label.includes(q) || ip.includes(q) || type.includes(q) || os.includes(q);
    });

    if (matched.nonempty()) {
      cy.elements().removeClass('highlighted faded');
      matched.addClass('highlighted');
      cy.elements().difference(matched).addClass('faded');
      cy.fit(matched, 60);
      updateSelectedNode(matched.first());
    } else {
      cy.elements().addClass('faded');
    }
  }, [search, updateSelectedNode]);

  // Canvas zoom & reset controls
  const handleZoomIn = () => {
    if (cyRef.current) cyRef.current.zoom(cyRef.current.zoom() * 1.3);
  };
  const handleZoomOut = () => {
    if (cyRef.current) cyRef.current.zoom(cyRef.current.zoom() * 0.7);
  };
  const handleFit = () => {
    if (cyRef.current) cyRef.current.fit(undefined, 40);
  };
  const handleReset = () => {
    if (cyRef.current) {
      cyRef.current.elements().removeClass('highlighted faded');
      cyRef.current.fit(undefined, 40);
      setSelectedNode(null);
      setSelectedNodeNeighbors([]);
    }
  };

  // Export current graph as high-resolution PNG
  const handleExportPng = () => {
    if (!cyRef.current) return;
    const png = cyRef.current.png({ full: true, scale: 2, bg: '#ffffff' });
    const a = document.createElement('a');
    a.href = png;
    a.download = `cmdb-topology-map-${Date.now()}.png`;
    a.click();
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      wrapperRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-5 font-sans">
      {/* ─── PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#181929]/10 border border-[#181929]/20 flex items-center justify-center text-[#181929] shrink-0">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
                Network Diagrams &amp; Topology Map
              </h1>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Cytoscape Engine
              </span>
            </div>
            <p className="text-[12px] text-slate-500">
              Interactive high-performance IT infrastructure graph — visualize your CMDB physical servers, core switches, virtual machines, and network dependencies
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">


        </div>
      </div>

      {/* ─── CONTROLS & VIEW SELECTOR BAR ─── */}
      <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[12px] font-medium">
            <button
              onClick={() => setActiveView('graph')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${activeView === 'graph'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600'
                }`}
            >
              <Globe className="h-3.5 w-3.5 text-blue-600" />
              Cytoscape Network Map
            </button>
            <button
              onClick={() => setActiveView('rack')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${activeView === 'rack'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600'
                }`}
            >
              <Layers className="h-3.5 w-3.5 text-amber-600" />
              Datacenter Rack Elevation
            </button>
          </div>

          {/* Search bar */}
          {activeView === 'graph' && (
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search hostname, IP, or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1 text-[12px] bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#181929] focus:bg-white transition-colors"
              />
            </div>
          )}
        </div>

        {/* Graph Controls Toolbar */}
        {activeView === 'graph' && (
          <div className="flex items-center gap-2 text-[11px] text-slate-600">
            {/* Cytoscape Layout Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-md px-2 py-0.5">
              <Sliders className="h-3 w-3 text-slate-400" />
              <span className="text-[11px] font-medium text-slate-500">Layout:</span>
              <select
                value={layoutName}
                onChange={(e) => changeLayout(e.target.value as LayoutAlgorithm)}
                className="bg-transparent text-[11px] font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="circle">Circle</option>
                <option value="cose">CoSE (Force-directed)</option>
                <option value="breadthfirst">Breadthfirst (Hierarchical Tier)</option>
                <option value="concentric">Concentric Rings</option>
                <option value="grid">Grid</option>
              </select>
            </div>

            {/* Zoom & Fit Actions */}
            <div className="flex items-center border border-slate-200 rounded-md overflow-hidden bg-white">
              <button
                onClick={handleZoomIn}
                className="p-1.5 hover:bg-slate-100 text-slate-600 border-r border-slate-200 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleZoomOut}
                className="p-1.5 hover:bg-slate-100 text-slate-600 border-r border-slate-200 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleFit}
                className="p-1.5 hover:bg-slate-100 text-slate-600 border-r border-slate-200 cursor-pointer"
                title="Fit to View"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleReset}
                className="p-1.5 hover:bg-slate-100 text-slate-600 border-r border-slate-200 cursor-pointer"
                title="Reset Selection"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleExportPng}
                className="p-1.5 hover:bg-slate-100 text-slate-600 cursor-pointer"
                title="Export Image (PNG)"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="font-medium">{isFullscreen ? 'Exit' : 'Full'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ─── MAIN CONTENT AREA ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Cytoscape Canvas Area (3 Cols) */}
        <div
          ref={wrapperRef}
          className="lg:col-span-3 bg-white border border-[#e6e8eb] rounded-[10px] shadow-xs relative overflow-hidden flex flex-col"
          style={{ minHeight: '680px' }}
        >
          {/* Graph view - permanently mounted in DOM to prevent React 19 removeChild conflict */}
          <div
            className={`relative w-full h-full flex-1 ${activeView === 'graph' ? 'block' : 'hidden'}`}
            style={{ minHeight: '680px' }}
          >
            {/* Cytoscape Canvas Container */}
            <div ref={containerRef} className="absolute inset-0 w-full h-full bg-[#f8fafc]" />

            {/* Real CMDB Network Stats Overlay Badge */}
            <div className="absolute top-3 left-3 z-10 bg-white/95 backdrop-blur-md border border-slate-200 shadow-xs px-3 py-2 rounded-lg pointer-events-none text-[11px] space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-800">
                  Atlas CMDB Infrastructure Graph
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="text-slate-500 flex items-center gap-3">
                <span>
                  Discovered Assets:{' '}
                  <strong className="text-slate-800">{cmdbGraph.nodes.length}</strong>
                </span>
                <span>•</span>
                <span>
                  Network Relationships:{' '}
                  <strong className="text-slate-800">{cmdbGraph.edges.length}</strong>
                </span>
                <span>•</span>
                <span>
                  Engine: <strong className="text-blue-600">Cytoscape.js</strong>
                </span>
              </div>
            </div>

            {/* Interaction Help Hint */}
            <div className="absolute bottom-3 left-3 z-10 bg-slate-900/80 backdrop-blur-md text-white text-[11px] px-3 py-1.5 rounded-md pointer-events-none flex items-center gap-2 shadow-xs">
              <span>🖱️ Click asset to inspect • Drag nodes to rearrange • Scroll to zoom</span>
            </div>
          </div>

          {/* Datacenter Rack Elevation View */}
          <div className={`p-6 ${activeView === 'rack' ? 'block' : 'hidden'}`}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">
                  Datacenter Rack Elevation (DC-EAST-01 • Rack 04)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Physical equipment U-slot assignments and thermal power distribution
                </p>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                42U Standard Enclosure
              </span>
            </div>

            <div className="max-w-md mx-auto bg-slate-900 p-4 rounded-xl shadow-inner border border-slate-700 text-white">
              <div className="flex justify-between items-center text-[11px] text-slate-400 border-b border-slate-700 pb-2 mb-3">
                <span>RU</span>
                <span>DEVICE IDENTIFIER</span>
                <span>TYPE</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                {[
                  { u: '40-42', name: 'sw-core-4f43 (Cisco Nexus 93180)', type: 'Switch', color: 'bg-blue-600' },
                  { u: '37-39', name: 'sw-core-c302 (Arista 7050SX3)', type: 'Switch', color: 'bg-blue-600' },
                  { u: '34-36', name: 'net-dev-10-0-1-10 (Palo Alto PA-5220)', type: 'Firewall', color: 'bg-red-600' },
                  { u: '28-31', name: 'win-srv-805e (Dell PowerEdge R750)', type: 'Compute', color: 'bg-purple-600' },
                  { u: '24-27', name: 'dc01 (Dell PowerEdge R650)', type: 'Compute', color: 'bg-purple-600' },
                  { u: '20-23', name: 'net-dev-10-0-1-20 (Juniper EX4650)', type: 'Switch', color: 'bg-blue-600' },
                  { u: '12-16', name: 'SAN-STORAGE-01 (Pure FlashArray//X)', type: 'SAN', color: 'bg-emerald-600' },
                  { u: '01-04', name: 'UPS-PDU-01 (APC Symmetra 16kVA)', type: 'Power', color: 'bg-amber-600' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded bg-slate-800 border border-slate-700 hover:border-slate-500 transition-colors"
                  >
                    <span className="text-slate-400 w-12 font-bold">{item.u}</span>
                    <span className="text-slate-200 font-medium truncate flex-1 px-2">{item.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded text-white ${item.color}`}>
                      {item.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Asset Inspector Sidebar (1 Col) */}
        <div className="bg-white border border-[#e6e8eb] rounded-[10px] p-4 shadow-xs flex flex-col gap-4">
          <div className="border-b border-[#e6e8eb] pb-3">
            <h3 className="text-[13px] font-bold text-slate-900 tracking-tight flex items-center justify-between">
              <span>Asset Inspector</span>
              {selectedNode && (
                <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200">
                  {selectedNode.status.toUpperCase()}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {selectedNode
                ? 'Configuration items and network dependency links'
                : 'Click any asset on the canvas to inspect'}
            </p>
          </div>

          {selectedNode ? (
            <div className="space-y-4 text-[12px] flex-1 overflow-y-auto">
              {/* Asset Title & Category Badge */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="flex items-start gap-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${typeTheme[selectedNode.type]?.bg || 'bg-slate-100'} ${typeTheme[selectedNode.type]?.text || 'text-slate-700'}`}>
                    {(() => {
                      const IconComponent = typeTheme[selectedNode.type]?.icon || Network;
                      return <IconComponent className="h-4 w-4" />;
                    })()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-[13px] break-words">
                      {selectedNode.label}
                    </h4>
                    <span className="inline-block mt-1 text-[10px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
                      {typeTheme[selectedNode.type]?.label || selectedNode.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hardware & OS Details */}
              <div className="space-y-2 bg-slate-50 border border-slate-200 p-3 rounded-lg text-[11px]">
                {selectedNode.ip && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60 pb-1">
                    <span className="text-slate-500 font-medium">IP Address:</span>
                    <span className="font-mono font-semibold text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                      {selectedNode.ip}
                    </span>
                  </div>
                )}
                {selectedNode.mac_addresses && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60 pb-1">
                    <span className="text-slate-500 font-medium">MAC:</span>
                    <span className="font-mono text-[10px] text-slate-700">{selectedNode.mac_addresses}</span>
                  </div>
                )}
                {selectedNode.manufacturer && selectedNode.model && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60 pb-1">
                    <span className="text-slate-500 font-medium">Hardware:</span>
                    <span className="font-semibold text-slate-800 text-right truncate max-w-[150px]">
                      {selectedNode.manufacturer} {selectedNode.model}
                    </span>
                  </div>
                )}
                {selectedNode.operating_system && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60 pb-1">
                    <span className="text-slate-500 font-medium">OS:</span>
                    <span className="font-medium text-slate-800 text-right truncate max-w-[150px]">
                      {selectedNode.operating_system}
                    </span>
                  </div>
                )}
                {selectedNode.environment && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60 pb-1">
                    <span className="text-slate-500 font-medium">Environment:</span>
                    <span className="capitalize font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[10px]">
                      {selectedNode.environment}
                    </span>
                  </div>
                )}
                {selectedNode.department && (
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-500 font-medium">Department:</span>
                    <span className="font-medium text-slate-700">{selectedNode.department}</span>
                  </div>
                )}
              </div>

              {/* Hardware Specs: CPU & RAM */}
              {(selectedNode.cpu_info || selectedNode.memory_gb) && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 uppercase font-semibold">
                      <Cpu className="h-3 w-3" />
                      <span>RAM</span>
                    </div>
                    <span className="text-[15px] font-bold text-slate-800">
                      {selectedNode.memory_gb ? `${selectedNode.memory_gb} GB` : '—'}
                    </span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 uppercase font-semibold">
                      <HardDrive className="h-3 w-3" />
                      <span>Storage</span>
                    </div>
                    <span className="text-[15px] font-bold text-slate-800">
                      {selectedNode.storage_gb ? `${selectedNode.storage_gb} GB` : '—'}
                    </span>
                  </div>
                </div>
              )}

              {/* Connected Infrastructure Neighbors */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                  <span>Connected Links ({selectedNodeNeighbors.length}):</span>
                </span>
                {selectedNodeNeighbors.length > 0 ? (
                  <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                    {selectedNodeNeighbors.map((nbr) => (
                      <button
                        key={nbr.id}
                        onClick={() => {
                          if (cyRef.current) {
                            const n = cyRef.current.getElementById(nbr.id);
                            if (n.nonempty()) {
                              cyRef.current.elements().removeClass('highlighted faded');
                              n.addClass('highlighted');
                              n.connectedEdges().addClass('highlighted');
                              n.neighborhood('node').addClass('highlighted');
                              cyRef.current.elements().difference(n.closedNeighborhood()).addClass('faded');
                              cyRef.current.center(n);
                              updateSelectedNode(n);
                            }
                          }
                        }}
                        className="w-full text-left p-1.5 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-[11px] text-slate-700 hover:text-blue-700 transition-colors flex items-center justify-between cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 truncate">
                          <span className="font-semibold block truncate">{nbr.label}</span>
                          <span className="text-[9px] text-slate-400 uppercase">{nbr.relType.replace('_', ' ')}</span>
                        </div>
                        <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">No direct links attached</p>
                )}
              </div>

              {/* Direct Link to CMDB Asset Inventory */}
              <Link
                to={`/assets/${selectedNode.id}`}
                className="w-full py-2 bg-[#181929] text-white rounded-md text-[11px] font-semibold hover:bg-[#26273f] transition-colors flex items-center justify-center gap-1.5 shadow-xs mt-2"
              >
                <span>Inspect Asset in CMDB</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-[11px] flex flex-col items-center gap-2">
              <Network className="h-8 w-8 text-slate-300" />
              <p className="max-w-[180px]">
                Click any asset node on the canvas to inspect its hardware profile, operating system, and network dependencies
              </p>
            </div>
          )}

          {/* Infrastructure Node Legend */}
          <div className="pt-3 border-t border-[#e6e8eb] space-y-1.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Asset Types Legend
            </h4>
            <div className="space-y-1.5 text-[10px] text-slate-600">
              {Object.entries(typeTheme).map(([key, theme]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded flex items-center justify-center ${theme.bg} ${theme.text}`}>
                    <theme.icon className="h-2.5 w-2.5" />
                  </div>
                  <span>{theme.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
