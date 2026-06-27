/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  TrendingUp, Award, CheckCircle, Star, Sparkles, Send, 
  ChevronRight, AlertCircle, FileText, BarChart2, Plus, User
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function PerformancePage() {
  const { dbState, currentEmployee, currentUser, activeRole, refreshDbState } = useApp();

  // Sub-tabs: 'kpis', 'reviews', 'ai-insights'
  const [activeSubTab, setActiveSubTab] = useState<'kpis' | 'reviews' | 'ai-insights'>('kpis');

  // New KPI State
  const [showAddKpi, setShowAddKpi] = useState(false);
  const [newKpi, setNewKpi] = useState({
    title: '',
    target: '100%',
    progress: 0,
    dueDate: new Date().toISOString().split('T')[0]
  });

  // AI Insights State
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [customAttendanceRate, setCustomAttendanceRate] = useState('98%');
  const [customManagerRating, setCustomManagerRating] = useState('4.5');
  const [customKpiProgress, setCustomKpiProgress] = useState('Achieved 95% of sales KPIs and expanded regional leads.');
  const [customFeedbackText, setCustomFeedbackText] = useState('A highly reliable engineer who consistently writes high quality code. Needs to mentor junior engineers more proactively in the coming quarters.');
  
  const [insightsResult, setInsightsResult] = useState('');
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Computed KPIs list
  const activeKpis = useMemo(() => {
    if (activeRole === 'Employee' && currentEmployee) {
      return dbState.kpis.filter(k => k.employeeId === currentEmployee.id);
    }
    return dbState.kpis;
  }, [dbState.kpis, activeRole, currentEmployee]);

  const activeReviews = useMemo(() => {
    if (activeRole === 'Employee' && currentEmployee) {
      return dbState.performanceReviews.filter(r => r.employeeId === currentEmployee.id);
    }
    return dbState.performanceReviews;
  }, [dbState.performanceReviews, activeRole, currentEmployee]);

  const handleCreateKpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee) return;

    db.kpis.create({
      employeeId: currentEmployee.id,
      title: newKpi.title,
      target: newKpi.target,
      progress: Number(newKpi.progress),
      dueDate: newKpi.dueDate
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');

    setShowAddKpi(false);
    setNewKpi({ title: '', target: '100%', progress: 0, dueDate: new Date().toISOString().split('T')[0] });
    refreshDbState();
  };

  const handleUpdateProgress = (kpiId: string, progressStr: string) => {
    const prog = Math.min(Math.max(Number(progressStr) || 0, 0), 100);
    db.kpis.updateProgress(kpiId, prog, currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
  };

  // Trigger Gemini AI Performance Evaluation
  const generatePerformanceInsights = async () => {
    const emp = dbState.employees.find(e => e.id === selectedEmpId);
    const name = emp ? `${emp.firstName} ${emp.lastName}` : 'General Personnel';
    const desc = emp ? emp.designation : 'Staff';

    setInsightsLoading(true);
    setInsightsResult('');
    try {
      const res = await fetch('/api/gemini/performance-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeName: name,
          designation: desc,
          attendanceRate: customAttendanceRate,
          managerRating: customManagerRating,
          kpiProgress: customKpiProgress,
          feedbackText: customFeedbackText
        })
      });
      const data = await res.json();
      if (data.insights) {
        setInsightsResult(data.insights);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to connect to performance insights server endpoint.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const isEmployeeOnly = activeRole === 'Employee';

  return (
    <div id="performance_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Performance and Goals Center</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Map departmental KPIs, catalog employee review cycles, and generate smart developmental reports with Gemini.
          </p>
        </div>

        {currentEmployee && activeSubTab === 'kpis' && (
          <button
            id="btn_add_kpi_trigger"
            onClick={() => setShowAddKpi(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md smooth-transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Personal KPI</span>
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('kpis')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'kpis' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          {activeRole === 'Employee' ? 'My Core KPIs / Goals' : 'Corporate Goal Tracking'} ({activeKpis.length})
        </button>
        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'reviews' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Traditional Feedbacks ({activeReviews.length})
        </button>
        {!isEmployeeOnly && (
          <button
            onClick={() => {
              setActiveSubTab('ai-insights');
              // Auto-select first employee if none is selected
              if (!selectedEmpId && dbState.employees.length > 0) {
                setSelectedEmpId(dbState.employees[0].id);
              }
            }}
            className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'ai-insights' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            <span>AI Developmental Evaluator</span>
          </button>
        )}
      </div>

      {/* Sub Tab: Active KPIs / Goals Grid */}
      {activeSubTab === 'kpis' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          {activeKpis.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-gray-400">
              <TrendingUp className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
              <p>No goals logged. Map some items to track progress.</p>
            </div>
          ) : (
            activeKpis.map(k => {
              const emp = dbState.employees.find(e => e.id === k.employeeId);
              return (
                <div key={k.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-gray-900 dark:text-white leading-snug">{k.title}</h4>
                      <span className="font-mono text-gray-400 font-semibold">{k.progress}%</span>
                    </div>
                    
                    {!isEmployeeOnly && (
                      <p className="text-[10px] text-gray-400 font-semibold font-mono">Assigned to: {emp ? `${emp.firstName} ${emp.lastName}` : 'Staff'}</p>
                    )}
                  </div>

                  {/* Progress bar and slider */}
                  <div className="space-y-3">
                    <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full smooth-transition ${k.progress >= 90 ? 'bg-emerald-500' : k.progress >= 40 ? 'bg-blue-500' : 'bg-amber-500'}`} 
                        style={{ width: `${k.progress}%` }} 
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[10px] text-gray-400 font-semibold font-mono">Target: {k.target}</span>
                      {currentEmployee && k.employeeId === currentEmployee.id && (
                        <input
                          id={`progress_slider_${k.id}`}
                          type="range"
                          min={0}
                          max={100}
                          value={k.progress}
                          onChange={(e) => handleUpdateProgress(k.id, e.target.value)}
                          className="w-24 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sub Tab: Add KPI Modal slide panel */}
      {showAddKpi && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Add Core Business KPI</h4>
              <button onClick={() => setShowAddKpi(false)} className="text-gray-500 hover:text-gray-800 font-bold">Close</button>
            </div>

            <form onSubmit={handleCreateKpi} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Goal Metric Title</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Write and deploy 20 cloud unit tests" 
                  value={newKpi.title}
                  onChange={(e) => setNewKpi({...newKpi, title: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none focus:border-blue-500" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Target Description</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. 100%" 
                    value={newKpi.target}
                    onChange={(e) => setNewKpi({...newKpi, target: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                  />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Target Due Date</label>
                  <input 
                    type="date" 
                    required 
                    value={newKpi.dueDate}
                    onChange={(e) => setNewKpi({...newKpi, dueDate: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowAddKpi(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Cancel</button>
                <button type="submit" id="btn_submit_kpi" className="px-5 py-2 bg-blue-600 text-white font-semibold rounded shadow-md">Add KPI</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sub Tab: Feedbacks logs */}
      {activeSubTab === 'reviews' && (
        <div className="space-y-4">
          {activeReviews.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-gray-400 text-xs">
              <Award className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
              <p>No qualitative feedback records registered in database</p>
            </div>
          ) : (
            activeReviews.map(rev => {
              const emp = dbState.employees.find(e => e.id === rev.employeeId);
              return (
                <div key={rev.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4 text-xs">
                  <div className="flex justify-between items-start flex-wrap gap-4 border-b border-gray-100 dark:border-slate-800/60 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}</h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-1">Review Cycle: {rev.reviewPeriod}</p>
                    </div>
                    
                    <div className="flex items-center space-x-1 font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded text-xs">
                      <Star className="h-4 w-4 fill-amber-500" />
                      <span>{rev.managerRating}/5 Score</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
                    <div className="space-y-1">
                      <p className="font-bold text-gray-500">Employee Self Review Summary:</p>
                      <p className="text-gray-700 dark:text-slate-300 italic">"{rev.selfReview || 'No entry submitted yet.'}"</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-gray-500">Qualitative Manager Assessment:</p>
                      <p className="text-gray-700 dark:text-slate-300 italic">"{rev.managerReview || 'Assessment cycle is in progress.'}"</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sub Tab: AI Developmental Evaluator */}
      {activeSubTab === 'ai-insights' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Left panel parameters */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>AI Professional Development Assistant</span>
            </h4>
            <p className="text-[11px] text-gray-400">
              Input quantitative metrics and qualitative supervisor comments. Gemini will compile promotional readiness indicators and career advancement plans.
            </p>

            <div>
              <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Select Employee Target</label>
              <select
                id="ai_insight_employee_select"
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
              >
                {dbState.employees.map(e => (
                  <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.designation})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Attendance Rate</label>
                <input 
                  type="text" 
                  value={customAttendanceRate}
                  onChange={(e) => setCustomAttendanceRate(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
                />
              </div>
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Supervisor Rating (0 - 5)</label>
                <input 
                  type="text" 
                  value={customManagerRating}
                  onChange={(e) => setCustomManagerRating(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">KPI Goals Achievement Progress</label>
              <input 
                type="text" 
                value={customKpiProgress}
                onChange={(e) => setCustomKpiProgress(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Qualitative Core Team Feedback</label>
              <textarea 
                rows={4}
                value={customFeedbackText}
                onChange={(e) => setCustomFeedbackText(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
              />
            </div>

            <button
              id="btn_run_performance_ai"
              onClick={generatePerformanceInsights}
              disabled={insightsLoading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md flex items-center justify-center space-x-1.5 smooth-transition disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{insightsLoading ? 'Formulating promotion readiness...' : 'Run Gemini Performance Audit'}</span>
            </button>
          </div>

          {/* Right panel evaluation report */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between max-h-[80vh] overflow-y-auto">
            {insightsLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 h-full">
                <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-gray-500 font-semibold font-mono animate-pulse">Gemini auditing performance vectors...</p>
              </div>
            ) : insightsResult ? (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 border-b border-gray-100 dark:border-slate-800 pb-3">AI Professional Career Blueprint</h4>
                <div className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed pr-1 markdown-body whitespace-pre-wrap">
                  <ReactMarkdown>{insightsResult}</ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center text-gray-400 h-full">
                <Sparkles className="h-10 w-10 text-gray-300 dark:text-slate-700 mb-2 animate-active-pulse" />
                <p className="text-xs font-semibold text-gray-800 dark:text-slate-300">Ready for Career Blueprint</p>
                <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Fill out parameters on the left and trigger the evaluation audit to output developmental reports.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
