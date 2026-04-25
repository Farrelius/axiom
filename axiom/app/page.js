"use client";
import React, { useState, useCallback, useEffect } from 'react';
import { ReactFlow, Background, applyEdgeChanges, applyNodeChanges, addEdge } from '@xyflow/react';
import { evaluate } from 'mathjs';
import { NumberNode, OperatorNode, ResultNode, GraphNode } from '@/components/nodes';
import '@xyflow/react/dist/style.css';

const nodeTypes = { 
  number: NumberNode, 
  operator: OperatorNode, 
  result: ResultNode,
  graph: GraphNode
};

export default function AxiomCanvas() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const onDeleteNode = useCallback((id) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
  }, []);

  // Reactive Calculation Engine + History Tracking
  useEffect(() => {
    const updateGraph = () => {
      let updated = false;
      const newNodes = nodes.map(node => {
        if (['operator', 'result', 'graph'].includes(node.type)) {
          const incomingEdges = edges.filter(e => e.target === node.id);
          const parentValues = incomingEdges.map(e => nodes.find(n => n.id === e.source)?.data?.value || 0);

          let res = node.data.value;
          if (node.type === 'operator') res = evaluate(`${parentValues[0] || 0} ${node.data.op} ${parentValues[1] || 0}`);
          if (node.type === 'result' || node.type === 'graph') res = parentValues[0] || 0;

          if (node.data.value !== res) {
            updated = true;
            const newHistory = [...(node.data.history || []), res].slice(-20);
            return { ...node, data: { ...node.data, value: res, history: newHistory, onDelete: onDeleteNode } };
          }
        }
        return { ...node, data: { ...node.data, onDelete: onDeleteNode } };
      });

      if (updated) setNodes(newNodes);
    };
    updateGraph();
  }, [edges, nodes, onDeleteNode]);

  const onNodesChange = useCallback((chs) => setNodes((nds) => applyNodeChanges(chs, nds)), []);
  const onEdgesChange = useCallback((chs) => setEdges((nds) => applyEdgeChanges(chs, nds)), []);
  const onConnect = useCallback((params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#06b6d4' } }, eds)), []);

  const addNode = (type) => {
    const id = `${type}-${Date.now()}`;
    const newNode = {
      id, type,
      position: { x: window.innerWidth / 3, y: window.innerHeight / 3 },
      data: {
        value: 0, op: '+', showVis: false, history: [],
        onDelete: onDeleteNode,
        onChange: (id, val) => setNodes(nds => nds.map(n => n.id === id ? { ...n, data: { ...n.data, [typeof val === 'number' ? 'value' : 'op']: val } } : n)),
        toggleVis: (id) => setNodes(nds => nds.map(n => n.id === id ? { ...n, data: { ...n.data, showVis: !n.data.showVis } } : n))
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  return (
    <div className="h-screen w-full bg-slate-950 flex overflow-hidden">
      <div className="w-64 bg-slate-900/50 border-r border-slate-800 p-6 flex flex-col gap-3 z-10">
        <h1 className="text-cyan-500 font-black text-2xl mb-6 tracking-tighter">AXIOM<span className="text-white">.LAB</span></h1>
        <button onClick={() => addNode('number')} className="p-3 bg-slate-800 hover:bg-cyan-900/30 border border-slate-700 rounded-lg text-xs font-bold uppercase text-slate-300 transition-all">+ Variable</button>
        <button onClick={() => addNode('operator')} className="p-3 bg-slate-800 hover:bg-amber-900/30 border border-slate-700 rounded-lg text-xs font-bold uppercase text-slate-300 transition-all">+ Operator</button>
        <button onClick={() => addNode('graph')} className="p-3 bg-slate-800 hover:bg-purple-900/30 border border-slate-700 rounded-lg text-xs font-bold uppercase text-slate-300 transition-all">+ Grapher</button>
        <button onClick={() => addNode('result')} className="p-3 bg-slate-800 hover:bg-emerald-900/30 border border-slate-700 rounded-lg text-xs font-bold uppercase text-slate-300 transition-all">+ Result</button>
      </div>

      <div className="flex-grow h-full relative">
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
          nodeTypes={nodeTypes}
          connectionLineStyle={{ stroke: '#06b6d4', strokeDasharray: '5,5' }}
          fitView
        >
          <Background color="#1e293b" variant="lines" gap={25} />
        </ReactFlow>
      </div>
    </div>
  );
}