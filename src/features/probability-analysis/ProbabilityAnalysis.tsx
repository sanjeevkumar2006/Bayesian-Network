import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Filter,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'];

export const ProbabilityAnalysis: React.FC = () => {
  const { activeNetwork, beliefs, priorBeliefs, evidence, settings } = useBayesian();

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    activeNetwork.nodes[0]?.id || ''
  );

  const selectedNode = useMemo(() => {
    return activeNetwork.nodes.find((n) => n.id === selectedNodeId) || activeNetwork.nodes[0];
  }, [activeNetwork.nodes, selectedNodeId]);

  // Data for all variables (Prior vs Posterior)
  const allVariablesBarData = useMemo(() => {
    const list: any[] = [];
    for (const node of activeNetwork.nodes) {
      const prior = priorBeliefs[node.id]?.states || {};
      const post = beliefs[node.id]?.states || {};

      for (const st of node.states) {
        list.push({
          name: `${node.name}: ${st}`,
          nodeName: node.name,
          state: st,
          Prior: Number(((prior[st] ?? 0) * 100).toFixed(settings.precision)),
          Posterior: Number(((post[st] ?? 0) * 100).toFixed(settings.precision)),
        });
      }
    }
    return list;
  }, [activeNetwork.nodes, priorBeliefs, beliefs, settings.precision]);

  // Data for single selected variable
  const selectedNodeBarData = useMemo(() => {
    if (!selectedNode) return [];
    const prior = priorBeliefs[selectedNode.id]?.states || {};
    const post = beliefs[selectedNode.id]?.states || {};

    return selectedNode.states.map((st) => ({
      state: st,
      Prior: Number(((prior[st] ?? 0) * 100).toFixed(settings.precision)),
      Posterior: Number(((post[st] ?? 0) * 100).toFixed(settings.precision)),
    }));
  }, [selectedNode, priorBeliefs, beliefs, settings.precision]);

  // Data for Pie / Donut Chart
  const selectedNodePieData = useMemo(() => {
    if (!selectedNode) return [];
    const post = beliefs[selectedNode.id]?.states || {};
    return selectedNode.states.map((st) => ({
      name: st,
      value: Number(((post[st] ?? 0) * 100).toFixed(settings.precision)),
    }));
  }, [selectedNode, beliefs, settings.precision]);

  if (!selectedNode) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>No variables available in this network.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Probability Visualizer & Distribution Shifts
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Interactive comparative charts showing prior distributions versus posterior beliefs updated by evidence.
          </p>
        </div>

        {/* Variable Filter Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Focused Variable:
          </span>
          <select
            value={selectedNodeId}
            onChange={(e) => setSelectedNodeId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
          >
            {activeNetwork.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Variable: In-depth Comparison Cards & Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Bar comparison for selected variable */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Prior vs Posterior: {selectedNode.name}
              </h3>
              <p className="text-xs text-slate-500">
                Probability percentages per discrete state
              </p>
            </div>
            {evidence[selectedNode.id] && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                Observed: {evidence[selectedNode.id]}
              </span>
            )}
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={selectedNodeBarData}
                margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="state" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, '']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend />
                <Bar dataKey="Prior" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Posterior" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Pie / Donut Chart */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-purple-600" />
              <span>Posterior Distribution</span>
            </h3>
            <p className="text-xs text-slate-500">
              State proportion for {selectedNode.name}
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={selectedNodePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {selectedNodePieData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`${value}%`, 'Probability']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {selectedNodePieData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {entry.name}: {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Network Distribution Overview */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Network-Wide State Comparison
          </h3>
          <p className="text-xs text-slate-500">
            Side-by-side prior vs posterior comparison for all variables in {activeNetwork.name}
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={allVariablesBarData}
              margin={{ top: 15, right: 20, left: -10, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                angle={-25}
                textAnchor="end"
                interval={0}
              />
              <YAxis unit="%" tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                formatter={(value: any) => [`${value}%`, '']}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                }}
              />
              <Legend verticalAlign="top" />
              <Bar dataKey="Prior" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Posterior" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
