import React from 'react';
import { Icon } from '../components/Icon';

export const AiToolsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <Icon name="auto_awesome" className="text-4xl text-primary" />
          <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white">AI 辅助创作工具 (AI Tools)</h1>
        </div>
        <p className="text-lg text-gray-500 dark:text-slate-400 max-w-2xl">
          Co-creation dashboard: Rhyme Finder, Flow Visualizer, Lyric Polisher. Empowering your creativity, not replacing it.
        </p>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 dark:bg-slate-900/50 dark:border-slate-700 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Icon name="info" className="text-primary mt-1" />
            <div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">Disclaimer / 免责声明</h3>
              <p className="text-sm text-gray-600 dark:text-slate-400">
                本工具旨在辅助创作灵感，并非替代创作。保持 Real，拒绝全自动生成。 (Tools are for inspiration only).
              </p>
            </div>
          </div>
          <button className="shrink-0 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-transparent px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-white shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
            I Understand
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rhyme Finder */}
        <div className="lg:col-span-7 flex flex-col rounded-xl bg-card-light dark:bg-card-dark border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Icon name="format_quote" className="text-primary" />
              <h2 className="text-lg font-bold">Rhyme Finder (押韵助手)</h2>
            </div>
            <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs px-2 py-1 rounded font-medium">Online</span>
          </div>
          <div className="p-6 flex flex-col gap-6 flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <Icon name="search" className="text-gray-400" />
              </div>
              <input className="block w-full rounded-lg border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 pl-11 pr-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:border-primary focus:ring-primary sm:text-sm" placeholder="输入押韵词 (Enter a word to find rhymes)..." type="text" defaultValue="Life" />
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Results for "Life"</h3>
              <div className="flex flex-wrap gap-2">
                {[
                    {w: "Strife", t: "单押"}, {w: "Knife", t: "单押"}, 
                    {w: "High Life", t: "双押", blue: true}, {w: "My Wife", t: "双押", blue: true}, 
                    {w: "Five", t: "近似", blue: true}
                ].map((item, i) => (
                    <span key={i} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset cursor-pointer ${item.blue ? 'bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 ring-blue-700/10' : 'bg-primary/10 text-primary ring-primary/20'}`}>
                        {item.w} <span className="text-xs opacity-60 ml-1">{item.t}</span>
                    </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Flow Visualizer */}
        <div className="lg:col-span-5 flex flex-col rounded-xl bg-card-light dark:bg-card-dark border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Icon name="graphic_eq" className="text-primary" />
              <h2 className="text-lg font-bold">Flow Visualizer</h2>
            </div>
          </div>
          <div className="p-6 flex flex-col gap-4 flex-1">
            <div className="flex items-end justify-between h-32 gap-1 px-2 pt-4 bg-gray-50 dark:bg-slate-900 rounded-lg border border-dashed border-gray-300 dark:border-slate-700">
               {[40, 80, 50, 30, 90, 45, 35, 60, 85, 50, 20, 75, 55, 35, 95, 45].map((h, i) => (
                   <div key={i} className={`w-2 rounded-t-sm h-[${h}%] ${h > 60 ? 'bg-primary' : 'bg-primary/40'}`}></div>
               ))}
            </div>
            <div className="flex justify-between items-center mt-auto">
              <div className="text-xs text-gray-500 font-mono">BPM: 94 | Pattern: 4/4</div>
              <div className="flex gap-2">
                <button className="flex items-center justify-center p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-white hover:bg-primary hover:text-white transition-colors">
                  <Icon name="play_arrow" className="text-lg" />
                </button>
                <button className="flex items-center justify-center p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-white hover:bg-red-500 hover:text-white transition-colors">
                  <Icon name="mic" className="text-lg" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lyric Polisher */}
        <div className="lg:col-span-12 flex flex-col rounded-xl bg-card-light dark:bg-card-dark border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Icon name="edit_note" className="text-primary" />
              <h2 className="text-lg font-bold">Lyric Polisher (歌词润色)</h2>
            </div>
            <div className="flex gap-2">
                <button className="text-xs font-bold text-gray-500 hover:text-primary transition-colors">Clear</button>
                <button className="text-xs font-bold text-gray-500 hover:text-primary transition-colors">Export</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200 dark:divide-gray-800">
            <div className="p-5 flex flex-col gap-3">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Original (原始歌词)</label>
              <textarea className="w-full h-48 bg-gray-50 dark:bg-slate-900 rounded-lg border-0 focus:ring-1 focus:ring-primary p-4 text-sm resize-none text-gray-800 dark:text-gray-200 font-mono leading-relaxed" placeholder="Paste your lyrics here..." defaultValue="Started from the bottom now we here&#10;Walking through the city without fear&#10;Looking at the stars appearing clear"></textarea>
            </div>
            <div className="p-5 flex flex-col gap-3 bg-gray-50/50 dark:bg-slate-900/50">
              <label className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                <Icon name="auto_awesome" className="text-sm" /> AI Suggestions
              </label>
              <div className="flex-1 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-800 p-4 overflow-y-auto h-48">
                <div className="flex flex-col gap-4">
                  <div className="group cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors border-l-2 border-transparent hover:border-primary">
                    <p className="text-xs text-gray-400 mb-1">Line 2 Suggestion (More vivid imagery)</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">"Strolling through the concrete with no tears"</p>
                  </div>
                  <div className="group cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors border-l-2 border-transparent hover:border-primary">
                    <p className="text-xs text-gray-400 mb-1">Line 3 Suggestion (Rhyme scheme fix)</p>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">"Gazing at the skyline, vision clear"</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-gray-800 flex justify-end">
            <button className="bg-primary hover:bg-primary-dark text-white text-sm font-bold py-2 px-6 rounded-lg shadow-lg shadow-primary/30 transition-all flex items-center gap-2">
              <Icon name="refresh" className="text-sm" /> Polish Lyrics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};