/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ThemeToggle() {
  const { theme, setTheme } = useApp();

  const isDark = theme === 'dark';

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <button
      id="btn_custom_theme_toggle"
      onClick={toggleTheme}
      className="relative flex items-center bg-gray-100 dark:bg-slate-800 p-1 rounded-full border border-gray-200/80 dark:border-slate-700/80 select-none cursor-pointer w-16 h-8 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-blue-400/40 smooth-transition"
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle Theme"
    >
      {/* Background sliding pill indicator */}
      <motion.div
        id="theme_toggle_pill_indicator"
        className="absolute h-6 w-6 rounded-full bg-white dark:bg-slate-950 shadow-md border border-gray-200/50 dark:border-slate-800/80 pointer-events-none"
        animate={{
          x: isDark ? 32 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 24,
        }}
      />

      {/* Sun Icon */}
      <div 
        id="theme_toggle_sun_wrapper"
        className="z-10 flex items-center justify-center w-6 h-6 text-amber-500 dark:text-gray-500 smooth-transition pointer-events-none"
      >
        <motion.div
          animate={{
            rotate: isDark ? 45 : 0,
            scale: isDark ? 0.8 : 1,
          }}
          transition={{ duration: 0.2 }}
        >
          <Sun className="h-4 w-4" />
        </motion.div>
      </div>

      {/* Moon Icon */}
      <div 
        id="theme_toggle_moon_wrapper"
        className="ml-auto z-10 flex items-center justify-center w-6 h-6 text-gray-400 dark:text-blue-400 smooth-transition pointer-events-none"
      >
        <motion.div
          animate={{
            rotate: isDark ? 0 : -45,
            scale: isDark ? 1 : 0.8,
          }}
          transition={{ duration: 0.2 }}
        >
          <Moon className="h-4 w-4" />
        </motion.div>
      </div>
    </button>
  );
}
