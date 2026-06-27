/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  Megaphone, Vote, Sparkles, Send, CheckCircle2, ChevronRight, BarChart2,
  AlertTriangle, Smile, TrendingUp, HelpCircle, Heart, Plus
} from 'lucide-react';

export default function CommunicationsPage() {
  const { dbState, currentEmployee, currentUser, activeRole, refreshDbState } = useApp();

  // Sub-tabs: 'bulletins', 'polls', 'ai-sentiment'
  const [activeSubTab, setActiveSubTab] = useState<'bulletins' | 'polls' | 'ai-sentiment'>('bulletins');

  // AI announcement generator states
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState('We are launching a new unlimited wellness benefit for all full-time employees, including mental health coaching sessions and gym memberships up to $100/mo.');
  const [draftResult, setDraftResult] = useState('');
  const [draftLoading, setDraftLoading] = useState(false);

  // Poll state
  const [selectedPoll, setSelectedPoll] = useState<any>(null);

  // AI Sentiment States
  const [commentsInput, setCommentsInput] = useState([
    "The workload has been quite high since the Q2 sprint launch. I feel we need more headcounts.",
    "Really happy with the new hybrid work policy! It gives me so much focus time.",
    "Management communication is excellent. I always feel aligned with company goals.",
    "The technical debt is slowing us down. It is frustating to work with old tooling."
  ]);
  const [newCommentText, setNewCommentText] = useState('');
  const [sentimentResult, setSentimentResult] = useState<any>(null);
  const [sentimentLoading, setSentimentLoading] = useState(false);

  // Create bulletin
  const handlePublishBulletin = () => {
    if (!draftResult) return;
    db.announcements.create({
      title: draftResult.split('\n')[0].replace('#', '').trim() || 'New Corporate Bulletin',
      content: draftResult,
      category: 'General' as any,
      authorId: currentEmployee?.id || 'sys'
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');
    setShowDraftModal(false);
    setDraftResult('');
    refreshDbState();
  };

  // Trigger Gemini to Draft Bulletin Notice
  const draftBulletinNotice = async () => {
    setDraftLoading(true);
    setDraftResult('');
    try {
      const res = await fetch('/api/gemini/job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: `Bulletin announcement announcement regarding: ${draftPrompt}`,
          department: 'Corporate HR',
          experienceLevel: 'Executive Notice',
          requiredSkills: ['Empathy', 'Clarity']
        })
      });
      const data = await res.json();
      if (data.markdown) {
        setDraftResult(data.markdown);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to connect to bulletin draft server.');
    } finally {
      setDraftLoading(false);
    }
  };

  const handleVotePoll = (pollId: string, optionIdx: number) => {
    db.polls.vote(pollId, optionIdx, currentUser?.id || 'sys');
    refreshDbState();
  };

  const handleAddCustomComment = () => {
    if (!newCommentText.trim()) return;
    setCommentsInput([...commentsInput, newCommentText.trim()]);
    setNewCommentText('');
  };

  const handleRemoveComment = (idx: number) => {
    setCommentsInput(commentsInput.filter((_, i) => i !== idx));
  };

  // Run AI Sentiment Analysis
  const runSentimentAnalysis = async () => {
    if (commentsInput.length === 0) {
      alert('Please add at least one anonymous comment first');
      return;
    }
    setSentimentLoading(true);
    setSentimentResult(null);
    try {
      const res = await fetch('/api/gemini/sentiment-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedbackList: commentsInput
        })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setSentimentResult(data);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to execute AI sentiment-analysis API.');
    } finally {
      setSentimentLoading(false);
    }
  };

  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager';

  return (
    <div id="comms_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Corporate Communications Hub</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Broadcast organization-wide bulletins, collect feedback surveys, and run automated morale sentiment audits with Gemini.
          </p>
        </div>

        {isHRorAdmin && activeSubTab === 'bulletins' && (
          <button
            id="btn_draft_announcement_trigger"
            onClick={() => setShowDraftModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md smooth-transition"
          >
            <Sparkles className="h-4 w-4 text-white" />
            <span>Draft Bulletin Notice</span>
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('bulletins')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'bulletins' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Company Board Notice ({dbState.announcements.length})
        </button>
        <button
          onClick={() => setActiveSubTab('polls')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'polls' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Surveys & Active Polls ({dbState.polls.length})
        </button>
        {!isHRorAdmin && (
          <span className="hidden" />
        )}
        {isHRorAdmin && (
          <button
            onClick={() => setActiveSubTab('ai-sentiment')}
            className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'ai-sentiment' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            <span>AI Feedback Morale Analytics</span>
          </button>
        )}
      </div>

      {/* Sub Tab: Company Bulletins notices */}
      {activeSubTab === 'bulletins' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          <div className="lg:col-span-2 space-y-4">
            {dbState.announcements.map(ann => (
              <div key={ann.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-3">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800/60 pb-2">
                  <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded font-bold text-[10px]">{ann.category}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{ann.createdDate}</span>
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">{ann.title}</h4>
                <p className="text-gray-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{ann.content}</p>
              </div>
            ))}
          </div>

          {/* Quick tips panel */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm h-fit space-y-4">
            <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Corporate Bulletin Board Rules</h4>
            <ul className="space-y-3 text-gray-500 dark:text-slate-400 leading-relaxed">
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Only Authorized HR and Managers may draft new bulletin notices.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Always use empathetic, clear phrasing before publishing to all screens.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Sub Tab: Surveys & Active Polls */}
      {activeSubTab === 'polls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          {dbState.polls.map(pl => {
            const totalVotes = pl.options.reduce((sum, o) => sum + o.votes, 0) || 1;
            return (
              <div key={pl.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
                <div className="pb-2 border-b border-gray-100 dark:border-slate-800/60 flex justify-between items-center">
                  <span className="px-1.5 py-0.5 bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 rounded font-bold text-[10px]">survey poll</span>
                  <span className="text-[10px] text-gray-400 font-mono">{totalVotes} Votes</span>
                </div>
                
                <h4 className="font-bold text-gray-900 dark:text-white leading-snug">{pl.question}</h4>

                {/* Voting options */}
                <div className="space-y-3 pt-2">
                  {pl.options.map((opt, idx) => {
                    const votesCount = opt.votes || 0;
                    const pct = Math.round((votesCount / totalVotes) * 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <button
                          id={`btn_vote_poll_${pl.id}_opt_${idx}`}
                          onClick={() => handleVotePoll(pl.id, idx)}
                          className="w-full text-left py-2 px-3 border border-gray-100 dark:border-slate-800 hover:bg-blue-50/50 dark:hover:bg-slate-800/30 font-semibold rounded-lg flex justify-between items-center transition-all"
                        >
                          <span className="text-gray-700 dark:text-slate-300">{opt.text}</span>
                          <span className="font-mono text-gray-400 text-[10px]">{votesCount} votes ({pct}%)</span>
                        </button>
                        
                        {/* Vote loading progress bar */}
                        <div className="h-1 w-full bg-gray-50 dark:bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 smooth-transition" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sub Tab: AI Morale Sentiment analysis */}
      {activeSubTab === 'ai-sentiment' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Left Panel - Collect Comments */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>Feedback Morale Analysis Engine</span>
            </h4>
            <p className="text-[11px] text-gray-400">
              Input anonymous feedback comments from virtual polls or inbox suggestion tickets. Gemini will aggregate team morale scores, highlight friction nodes, and propose actions.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-100 dark:border-slate-800/80 rounded-xl p-3 bg-gray-50 dark:bg-slate-950/20">
              {commentsInput.map((comm, idx) => (
                <div key={idx} className="flex justify-between items-start gap-2 p-2 border-b border-gray-100 dark:border-slate-800/40 last:border-0 font-medium">
                  <p className="text-gray-700 dark:text-slate-300">"{comm}"</p>
                  <button onClick={() => handleRemoveComment(idx)} className="text-rose-500 font-semibold text-[10px] shrink-0 hover:underline">Remove</button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input 
                id="anonymous_comment_input_box"
                type="text" 
                placeholder="Enter custom anonymous feedback..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomComment(); }}
                className="flex-1 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
              />
              <button onClick={handleAddCustomComment} className="px-3 bg-gray-800 dark:bg-slate-700 text-white rounded font-bold hover:bg-gray-700">Add</button>
            </div>

            <button
              id="btn_run_sentiment_analysis"
              onClick={runSentimentAnalysis}
              disabled={sentimentLoading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md flex items-center justify-center space-x-1.5 smooth-transition disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{sentimentLoading ? 'Aggregating morale reports...' : 'Execute Sentiment Audit'}</span>
            </button>
          </div>

          {/* Right Panel - Result display */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between max-h-[80vh] overflow-y-auto">
            {sentimentLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20">
                <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-gray-500 font-semibold font-mono animate-pulse font-display">Gemini processing sentiment tokens...</p>
              </div>
            ) : sentimentResult ? (
              <div className="space-y-4 text-xs font-medium text-gray-700 dark:text-slate-300">
                <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 border-b border-gray-100 dark:border-slate-800 pb-3 flex items-center space-x-1.5">
                  <Smile className="h-4 w-4 text-emerald-500" />
                  <span>Team Morale Insight Ledger</span>
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800 rounded-xl space-y-1">
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Satisfaction Score</p>
                    <p className="text-xl font-mono font-extrabold text-blue-500">{sentimentResult.satisfactionScore}%</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800 rounded-xl space-y-1">
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Burnout Risks</p>
                    <p className={`text-xl font-bold uppercase ${sentimentResult.burnoutRisk === 'High' || sentimentResult.burnoutRisk === 'Critical' ? 'text-rose-500' : sentimentResult.burnoutRisk === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {sentimentResult.burnoutRisk}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <h5 className="font-bold text-gray-800 dark:text-slate-200">Burnout Warning Explanation:</h5>
                    <p className="text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-950 p-3 border border-gray-100 dark:border-slate-800 rounded-lg italic leading-relaxed text-[11px] whitespace-pre-wrap mt-1">
                      "{sentimentResult.riskExplanation}"
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-gray-800 dark:text-slate-200">Positive Themes Identified:</h5>
                    <ul className="list-disc pl-5 mt-1 text-gray-500 dark:text-slate-400 space-y-1">
                      {sentimentResult.positiveThemes.map((pt: string) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-bold text-rose-600 dark:text-rose-400">Pain Points & Friction Nodes:</h5>
                    <ul className="list-disc pl-5 mt-1 text-gray-500 dark:text-slate-400 space-y-1">
                      {sentimentResult.painPoints.map((pp: string) => (
                        <li key={pp}>{pp}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-bold text-blue-600 dark:text-blue-400">Strategic Engagement Proposals:</h5>
                    <ul className="list-disc pl-5 mt-1 text-gray-500 dark:text-slate-400 space-y-1 font-semibold">
                      {sentimentResult.strategicSuggestions.map((ss: string) => (
                        <li key={ss}>{ss}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center text-gray-400 h-full">
                <Smile className="h-10 w-10 text-gray-300 dark:text-slate-700 mb-2 animate-active-pulse" />
                <p className="text-xs font-semibold text-gray-800 dark:text-slate-300">Ready for Morale Audit</p>
                <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Fill out parameters on the left and trigger the evaluation to output satisfaction dashboards.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI draft notices modal */}
      {showDraftModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">AI announcement Notice Drafter</h4>
              <button onClick={() => setShowDraftModal(false)} className="text-gray-500 hover:text-gray-800 font-bold">Close</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">What is this bulletin about?</label>
                <textarea 
                  rows={3} 
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
                />
              </div>

              <button
                id="btn_draft_announcement_with_ai"
                onClick={draftBulletinNotice}
                disabled={draftLoading}
                className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 disabled:opacity-50"
              >
                {draftLoading ? 'Formulating announcement Draft...' : 'Write bulletin draft with Gemini'}
              </button>

              {draftResult && (
                <div className="border-t border-gray-100 dark:border-slate-800 pt-3 space-y-2">
                  <label className="block text-gray-600 dark:text-slate-400 font-bold">Draft Output (Edit if necessary):</label>
                  <textarea 
                    rows={6} 
                    value={draftResult}
                    onChange={(e) => setDraftResult(e.target.value)}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 font-mono text-[11px] focus:outline-none" 
                  />
                  <div className="flex justify-end space-x-2">
                    <button onClick={() => setShowDraftModal(false)} className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Discard</button>
                    <button onClick={handlePublishBulletin} id="btn_publish_draft" className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded shadow-md">Publish Announcement</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
