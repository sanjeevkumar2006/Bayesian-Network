import React, { useState } from 'react';
import {
  FileText,
  Download,
  Upload,
  Copy,
  Check,
  FileSpreadsheet,
  FileCode,
  Sparkles,
  AlertCircle,
  Printer,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';

export const ReportsExport: React.FC = () => {
  const {
    activeNetwork,
    evidence,
    beliefs,
    priorBeliefs,
    evidenceLikelihood,
    exportNetworkJSON,
    exportResultsCSV,
    importNetworkJSON,
    settings,
  } = useBayesian();

  const [importJsonText, setImportJsonText] = useState('');
  const [copiedJSON, setCopiedJSON] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const showStatus = (text: string, isError = false) => {
    setStatusMessage({ text, isError });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Download JSON
  const handleDownloadJSON = () => {
    const jsonStr = exportNetworkJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNetwork.name.toLowerCase().replace(/\s+/g, '_')}_bayesian_net.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('Network JSON downloaded.');
  };

  // Copy JSON
  const handleCopyJSON = () => {
    navigator.clipboard.writeText(exportNetworkJSON());
    setCopiedJSON(true);
    setTimeout(() => setCopiedJSON(false), 2000);
    showStatus('JSON copied to clipboard.');
  };

  // Download CSV
  const handleDownloadCSV = () => {
    const csvStr = exportResultsCSV();
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNetwork.name.toLowerCase().replace(/\s+/g, '_')}_inference_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('CSV inference table downloaded.');
  };

  // Import JSON
  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJsonText.trim()) {
      showStatus('Please paste valid JSON network specification.', true);
      return;
    }
    const res = importNetworkJSON(importJsonText);
    if (!res.success) {
      showStatus(res.error || 'Failed to import network JSON.', true);
    } else {
      showStatus('Network configuration successfully imported and loaded!');
      setImportJsonText('');
    }
  };

  // File Upload input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importNetworkJSON(content);
      if (!res.success) {
        showStatus(res.error || 'Failed to import uploaded JSON.', true);
      } else {
        showStatus('Network JSON file imported successfully!');
      }
    };
    reader.readAsText(file);
  };

  // Printable Report Generation
  const generateTextReport = (): string => {
    const date = new Date().toLocaleString();
    let r = `=======================================================\n`;
    r += `BAYESIAN NETWORK DIAGNOSTIC & PROBABILITY REPORT\n`;
    r += `=======================================================\n`;
    r += `Network Name:        ${activeNetwork.name}\n`;
    r += `Generated On:        ${date}\n`;
    r += `Variables Count:     ${activeNetwork.nodes.length}\n`;
    r += `Edges Count:         ${activeNetwork.edges.length}\n`;
    r += `Observed Evidence:   ${
      Object.keys(evidence).length > 0
        ? Object.entries(evidence).map(([id, st]) => `${id}=${st}`).join(', ')
        : 'None (Marginal Priors)'
    }\n`;
    r += `Evidence Likelihood: ${evidenceLikelihood.toFixed(6)}\n`;
    r += `-------------------------------------------------------\n\n`;

    r += `EXACT BELIEF DISTRIBUTIONS:\n`;
    for (const node of activeNetwork.nodes) {
      r += `\n[Variable: ${node.name} (${node.nodeType.toUpperCase()})]\n`;
      if (evidence[node.id]) {
        r += `  * HARD EVIDENCE: Observed as "${evidence[node.id]}" (100% Fixed)\n`;
      }
      const prior = priorBeliefs[node.id]?.states || {};
      const post = beliefs[node.id]?.states || {};

      for (const st of node.states) {
        const pPrior = ((prior[st] ?? 0) * 100).toFixed(settings.precision);
        const pPost = ((post[st] ?? 0) * 100).toFixed(settings.precision);
        const delta = ((post[st] ?? 0) - (prior[st] ?? 0)) * 100;
        const sign = delta >= 0 ? '+' : '';
        r += `  State "${st}": Prior = ${pPrior}% | Posterior = ${pPost}% (${sign}${delta.toFixed(settings.precision)}%)\n`;
      }
    }
    r += `\n=======================================================\n`;
    return r;
  };

  const handleCopyReport = () => {
    navigator.clipboard.writeText(generateTextReport());
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
    showStatus('Diagnostic Report copied to clipboard.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Export, Diagnostic Reports & Network Import
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Download JSON network configurations, export CSV inference data, and generate printable probability summaries.
          </p>
        </div>

        {statusMessage && (
          <div
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-in fade-in ${
              statusMessage.isError
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
            }`}
          >
            {statusMessage.isError ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export JSON & CSV Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Download className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Export Network & Inference Data
            </h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Export the complete Bayesian Network configuration including nodes, directed edges, and Conditional Probability Tables (CPTs) in standard JSON format, or export the inference probability distributions in CSV.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleDownloadJSON}
              className="p-4 rounded-2xl bg-indigo-50/70 hover:bg-indigo-100/80 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-900/60 text-indigo-900 dark:text-indigo-200 text-left transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <FileCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  JSON Format
                </span>
              </div>
              <div>
                <span className="font-bold text-xs block">Download Network JSON</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Full DAG & CPTs
                </span>
              </div>
            </button>

            <button
              onClick={handleDownloadCSV}
              className="p-4 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200 text-left transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  CSV Spreadsheet
                </span>
              </div>
              <div>
                <span className="font-bold text-xs block">Download Results CSV</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Priors, Posteriors & Deltas
                </span>
              </div>
            </button>
          </div>

          <div className="pt-2">
            <button
              onClick={handleCopyJSON}
              className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedJSON ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedJSON ? 'Copied to Clipboard!' : 'Copy JSON to Clipboard'}</span>
            </button>
          </div>
        </div>

        {/* Import JSON Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Import Bayesian Network
            </h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Load an existing network from JSON. Validates schema and DAG acyclicity before updating the workspace.
          </p>

          <form onSubmit={handleImportSubmit} className="space-y-3">
            <textarea
              rows={4}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste valid Bayesian Network JSON here..."
              className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />

            <div className="flex items-center justify-between gap-2">
              <label className="cursor-pointer px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold shadow-xs hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Parse & Load
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Formatted Diagnostic Report View */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Diagnostic Probability Summary Report
            </h3>
            <p className="text-xs text-slate-500">
              Formatted human-readable audit trail of network structure and active inference distributions
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyReport}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? 'Copied!' : 'Copy Report'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 max-h-96">
          {generateTextReport()}
        </pre>
      </div>
    </div>
  );
};
