import React, { useState } from 'react';
import { BayesianProvider } from './context/BayesianContext';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { Dashboard } from './features/dashboard/Dashboard';
import { NetworkBuilder } from './features/network-builder/NetworkBuilder';
import { CPTEditor } from './features/cpt-editor/CPTEditor';
import { BayesianInference } from './features/inference/BayesianInference';
import { EvidenceManager } from './features/evidence/EvidenceManager';
import { ProbabilityAnalysis } from './features/probability-analysis/ProbabilityAnalysis';
import { ScenarioSimulator } from './features/scenario-simulator/ScenarioSimulator';
import { NetworkAnalysis } from './features/network-analysis/NetworkAnalysis';
import { LearningCenter } from './features/learning/LearningCenter';
import { QuizPractice } from './features/quiz/QuizPractice';
import { ReportsExport } from './features/reports/ReportsExport';
import { SettingsView } from './features/settings/SettingsView';
import { LandingPage } from './features/landing/LandingPage';
import { X } from 'lucide-react';

export const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isLandingOpen, setIsLandingOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cptSelectedNodeId, setCptSelectedNodeId] = useState<string | undefined>(undefined);

  const handleOpenCPT = (nodeId?: string) => {
    setCptSelectedNodeId(nodeId);
    setActiveTab('cpt');
    setIsLandingOpen(false);
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsLandingOpen(false);
    setMobileMenuOpen(false);
  };

  if (isLandingOpen) {
    return (
      <LandingPage
        onGetStarted={() => {
          setIsLandingOpen(false);
          setActiveTab('builder');
        }}
        onExploreExamples={() => {
          setIsLandingOpen(false);
          setActiveTab('dashboard');
        }}
        onOpenLearning={() => {
          setIsLandingOpen(false);
          setActiveTab('learning');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex">
      {/* Desktop Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenLanding={() => setIsLandingOpen(true)}
      />

      {/* Mobile Drawer Backdrop & Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-xs bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-50">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Bayesian-Network
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <Sidebar
                activeTab={activeTab}
                onTabChange={handleTabChange}
                collapsed={false}
                onToggleCollapse={() => {}}
                onOpenLanding={() => {
                  setIsLandingOpen(true);
                  setMobileMenuOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        <Navbar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {activeTab === 'dashboard' && <Dashboard onNavigate={handleTabChange} />}
          {activeTab === 'builder' && <NetworkBuilder onOpenCPT={handleOpenCPT} />}
          {activeTab === 'cpt' && <CPTEditor initialSelectedNodeId={cptSelectedNodeId} />}
          {activeTab === 'inference' && <BayesianInference />}
          {activeTab === 'evidence' && <EvidenceManager />}
          {activeTab === 'probability' && <ProbabilityAnalysis />}
          {activeTab === 'scenarios' && <ScenarioSimulator />}
          {activeTab === 'network-analysis' && <NetworkAnalysis />}
          {activeTab === 'learning' && <LearningCenter />}
          {activeTab === 'quiz' && <QuizPractice />}
          {activeTab === 'reports' && <ReportsExport />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BayesianProvider>
      <AppContent />
    </BayesianProvider>
  );
}
