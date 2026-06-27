/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bot, LogIn, ShieldAlert, ArrowRight, Sparkles, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthPage() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your organizational email');
      return;
    }
    setLoading(true);
    setError('');

    setTimeout(() => {
      const success = login(email);
      setLoading(false);
      if (!success) {
        setError('Invalid corporate credentials. Try one of our standard demo accounts below.');
      }
    }, 800);
  };

  const handleDemoLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('demoPass123!');
    setLoading(true);
    setError('');
    setTimeout(() => {
      login(demoEmail);
      setLoading(false);
    }, 500);
  };

  return (
    <div id="auth_page_container" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-blue-100 selection:text-blue-900">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Head branding */}
        <div className="text-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-xl shadow-blue-500/20 mx-auto mb-4 animate-active-pulse">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold font-display text-gray-900 dark:text-white tracking-tight">PeopleDesk AI</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">Enterprise Custom Human Resource Platform</p>
        </div>

        {/* Auth form card */}
        <div id="auth_card" className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl p-8">
          <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider mb-6">Corporate Sign In</h3>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 rounded-lg text-rose-600 dark:text-rose-400 text-xs flex items-start space-x-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email_input" className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Work Email Address</label>
              <input
                id="email_input"
                type="email"
                required
                placeholder="you@peopledesk.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-gray-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 smooth-transition"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="password_input" className="block text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase tracking-wide">Password</label>
                <button type="button" onClick={() => setError('Password resets are governed by corporate IT admin.')} className="text-[11px] font-semibold text-blue-500 hover:underline">Forgot password?</button>
              </div>
              <input
                id="password_input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-gray-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 smooth-transition"
              />
            </div>

            <button
              id="btn_submit_signin"
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 smooth-transition flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Authenticate Session</span>
                </>
              )}
            </button>
          </form>

          {/* Quick simulation accounts divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-gray-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-3 text-gray-400 font-semibold font-mono">Simulate Demo Profiles</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn_demo_admin"
              onClick={() => handleDemoLogin('admin@peopledesk.com')}
              className="px-3 py-2 text-left bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-lg smooth-transition"
            >
              <p className="text-[10px] font-bold text-gray-800 dark:text-slate-200">Sarah Connor</p>
              <p className="text-[9px] text-gray-400 dark:text-slate-400 mt-0.5">CEO / Admin</p>
            </button>
            <button
              id="btn_demo_hr"
              onClick={() => handleDemoLogin('hr@peopledesk.com')}
              className="px-3 py-2 text-left bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-lg smooth-transition"
            >
              <p className="text-[10px] font-bold text-gray-800 dark:text-slate-200">Michael Scott</p>
              <p className="text-[9px] text-gray-400 dark:text-slate-400 mt-0.5">HR Manager</p>
            </button>
            <button
              id="btn_demo_manager"
              onClick={() => handleDemoLogin('manager@peopledesk.com')}
              className="px-3 py-2 text-left bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-lg smooth-transition"
            >
              <p className="text-[10px] font-bold text-gray-800 dark:text-slate-200">Linus Torvalds</p>
              <p className="text-[9px] text-gray-400 dark:text-slate-400 mt-0.5">Dept Manager</p>
            </button>
            <button
              id="btn_demo_employee"
              onClick={() => handleDemoLogin('employee@peopledesk.com')}
              className="px-3 py-2 text-left bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 rounded-lg smooth-transition"
            >
              <p className="text-[10px] font-bold text-gray-800 dark:text-slate-200">Ada Lovelace</p>
              <p className="text-[9px] text-gray-400 dark:text-slate-400 mt-0.5">Regular Employee</p>
            </button>
          </div>
        </div>

        {/* Trust disclaimer */}
        <p className="text-[11px] text-center text-gray-400 dark:text-slate-500 mt-6 max-w-sm mx-auto leading-relaxed">
          Authorized personnel only. Sessions are tracked via encrypted client storage tokens conforming to corporate security frameworks.
        </p>
      </motion.div>
    </div>
  );
}
