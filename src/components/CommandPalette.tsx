/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Users, Laptop, Bot, Shield, Clock, X, HelpCircle } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const { dbState, setScreen, setActiveRole, isClockedIn, triggerClockIn, triggerClockOut } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle global shortcuts (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Build items list
  const employees = dbState.employees
    .filter(e => {
      const name = `${e.firstName} ${e.lastName}`.toLowerCase();
      const email = e.email.toLowerCase();
      const skills = e.skills.map(s => s.toLowerCase()).join(' ');
      return name.includes(query.toLowerCase()) || email.includes(query.toLowerCase()) || skills.includes(query.toLowerCase());
    })
    .slice(0, 5)
    .map(e => ({
      type: 'employee',
      id: e.id,
      title: `${e.firstName} ${e.lastName}`,
      subtitle: `${e.designation} • ${e.email}`,
      icon: Users,
      action: () => {
        setScreen('employees');
        onClose();
      }
    }));

  const assets = dbState.assets
    .filter(a => a.name.toLowerCase().includes(query.toLowerCase()) || a.serialNumber.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 3)
    .map(a => ({
      type: 'asset',
      id: a.id,
      title: a.name,
      subtitle: `S/N: ${a.serialNumber} • Status: ${a.status}`,
      icon: Laptop,
      action: () => {
        setScreen('assets');
        onClose();
      }
    }));

  const actions = [
    {
      type: 'action',
      id: 'act_clock',
      title: isClockedIn ? 'Clock Out Attendance' : 'Clock In Attendance',
      subtitle: 'Instantly record your attendance time logs',
      icon: Clock,
      action: () => {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        if (isClockedIn) triggerClockOut(timeStr);
        else triggerClockIn(timeStr);
        onClose();
      }
    },
    {
      type: 'action',
      id: 'act_ai',
      title: 'Open AI HR Assistant',
      subtitle: 'Ask about leave, holidays, or personalized info',
      icon: Bot,
      action: () => {
        setScreen('ai-assistant');
        onClose();
      }
    },
    {
      type: 'action',
      id: 'act_switch_admin',
      title: 'Emulate Super Admin Role',
      subtitle: 'Switch simulator mode to access company dashboard',
      icon: Shield,
      action: () => {
        setActiveRole('Super Admin');
        onClose();
      }
    }
  ].filter(a => a.title.toLowerCase().includes(query.toLowerCase()));

  const allItems = [...actions, ...employees, ...assets];

  // Key navigation logic
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % allItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + allItems.length) % allItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allItems[selectedIndex]) {
        allItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div id="cmd_palette_overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm p-4 pt-[10vh] flex justify-center">
      <div id="cmd_palette_container" className="relative w-full max-w-xl rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden h-fit animate-in fade-in zoom-in-95 duration-150">
        
        {/* Search header bar */}
        <div className="flex items-center border-b border-gray-100 dark:border-slate-800 px-4 py-3.5 space-x-3">
          <Search className="h-5 w-5 text-gray-400 dark:text-slate-500 shrink-0" />
          <input
            id="cmd_palette_input"
            ref={inputRef}
            type="text"
            placeholder="Search employees, assets, or trigger quick actions..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-0"
            aria-autocomplete="list"
            aria-controls="cmd_palette_results"
            aria-haspopup="listbox"
          />
          <button 
            id="cmd_palette_close"
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800 smooth-transition"
            aria-label="Close Command Palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results body */}
        <div id="cmd_palette_results" className="max-h-96 overflow-y-auto p-2" role="listbox">
          {allItems.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <HelpCircle className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-xs font-semibold text-gray-800 dark:text-slate-300">No results found</p>
              <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1">We couldn\'t find any records or commands matching your query.</p>
            </div>
          ) : (
            allItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  id={`cmd_item_${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-start space-x-3 px-3 py-2.5 rounded-lg cursor-pointer smooth-transition ${
                    isSelected 
                      ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' 
                      : 'text-gray-700 dark:text-slate-400 hover:bg-gray-50/50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className={`p-1.5 rounded-md ${isSelected ? 'bg-blue-100 dark:bg-slate-700' : 'bg-gray-100 dark:bg-slate-800'} shrink-0`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate leading-tight">{item.title}</p>
                    <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-mono font-medium text-blue-500 bg-blue-100/50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded shrink-0">
                      Enter
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Shortcuts footer */}
        <div className="bg-gray-50 dark:bg-slate-950/40 border-t border-gray-100 dark:border-slate-800/60 px-4 py-2.5 flex items-center justify-between text-[10px] font-mono text-gray-400 dark:text-slate-500">
          <div className="flex items-center space-x-4">
            <span><kbd className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-1 py-0.5 rounded shadow-sm">↑↓</kbd> to navigate</span>
            <span><kbd className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-1 py-0.5 rounded shadow-sm">Enter</kbd> to select</span>
          </div>
          <span><kbd className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-1 py-0.5 rounded shadow-sm">Esc</kbd> to close</span>
        </div>

      </div>
    </div>
  );
}
