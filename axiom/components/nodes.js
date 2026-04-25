import { Handle, Position } from '@xyflow/react';
import Visualizer from './Visualizer';
import { Eye, EyeOff, Zap, Trash2, TrendingUp } from 'lucide-react';

const NodeWrapper = ({ title, children, selected, color = "cyan", onDelete, id }) => (
  <div className={`px-4 py-3 rounded-xl bg-slate-950 border-2 transition-all ${selected ? `border-${color}-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]` : 'border-slate-800'} text-slate-200 min-w-[180px]`}>
    <div className="flex justify-between items-center mb-2">
      <div className={`text-[10px] uppercase tracking-widest text-${color}-400 font-bold flex items-center gap-1`}>
        <Zap size={10} className="fill-current" /> {title}
      </div>
      <button onClick={() => onDelete(id)} className="text-slate-600 hover:text-red-500 transition-colors">
        <Trash2 size={12} />
      </button>
    </div>
    {children}
  </div>
);

export const NumberNode = ({ data, id }) => (
  <NodeWrapper title="Variable" color="cyan" id={id} onDelete={data.onDelete}>
    <div className="flex flex-col gap-2">
      <input 
        type="range" min="0" max="50" step="1"
        value={data.value || 0} 
        onChange={(e) => data.onChange(id, parseFloat(e.target.value))}
        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
      />
      <div className="flex justify-between items-center">
        <span className="font-mono text-xl font-bold text-cyan-400">{data.value}</span>
        <button onClick={() => data.toggleVis(id)} className="text-slate-500 hover:text-cyan-400">
          {data.showVis ? <Eye size={16}/> : <EyeOff size={16}/>}
        </button>
      </div>
      {data.showVis && <Visualizer value={data.value} />}
    </div>
    <Handle type="source" position={Position.Right} className="!bg-cyan-500 border-none" />
  </NodeWrapper>
);

export const OperatorNode = ({ data, id }) => (
  <NodeWrapper title="Operator" color="amber" id={id} onDelete={data.onDelete}>
    <Handle type="target" position={Position.Left} className="!bg-slate-700" />
    <select 
      value={data.op} 
      onChange={(e) => data.onChange(id, e.target.value)}
      className="bg-slate-900 border border-slate-800 rounded px-2 py-1 w-full outline-none text-amber-400 font-bold"
    >
      <option value="+">+</option>
      <option value="-">-</option>
      <option value="*">×</option>
      <option value="/">÷</option>
    </select>
    <Handle type="source" position={Position.Right} className="!bg-amber-500" />
  </NodeWrapper>
);

export const GraphNode = ({ data, id }) => {
  const history = data.history || [];
  const points = history.map((val, i) => `${i * (150/19)},${50 - (val * 0.5)}`).join(' ');

  return (
    <NodeWrapper title="Graph" color="purple" id={id} onDelete={data.onDelete}>
      <Handle type="target" position={Position.Left} className="!bg-slate-700" />
      <div className="h-16 w-full bg-slate-900/50 rounded border border-slate-800 overflow-hidden relative">
        <svg viewBox="0 0 150 50" className="w-full h-full">
          <polyline fill="none" stroke="#a855f7" strokeWidth="2" points={points} />
        </svg>
        <div className="absolute bottom-1 right-2 text-[10px] font-mono text-purple-400">
          {data.value?.toFixed(1)}
        </div>
      </div>
    </NodeWrapper>
  );
};

export const ResultNode = ({ data, id }) => (
  <NodeWrapper title="Output" color="emerald" id={id} onDelete={data.onDelete}>
    <Handle type="target" position={Position.Left} className="!bg-slate-700" />
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-2xl font-mono font-bold text-emerald-400">
          {typeof data.value === 'number' ? data.value.toFixed(2).replace(/\.00$/, '') : '0'}
        </span>
        <button onClick={() => data.toggleVis(id)} className="text-slate-500 hover:text-emerald-400">
          {data.showVis ? <Eye size={16}/> : <EyeOff size={16}/>}
        </button>
      </div>
      {data.showVis && <Visualizer value={data.value} mode={data.op} inputs={data.inputs} />}
    </div>
  </NodeWrapper>
);