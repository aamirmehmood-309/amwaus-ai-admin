'use client';

import React, { useState, useEffect } from 'react';
import { Layout, List, BarChart2, Palette, Tags, Search, Calendar, Globe } from 'lucide-react'; // Added Globe for public site link
import { clsx } from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFilter } from '@/context/FilterContext';
import { Filter } from 'lucide-react';

const THEMES = [
    { name: 'Indigo', color: 'bg-indigo-600', values: { 50: '238 242 255', 100: '224 231 255', 500: '99 102 241', 600: '79 70 229', 700: '67 56 202' } },
    { name: 'Teal', color: 'bg-teal-600', values: { 50: '240 253 250', 100: '204 251 241', 500: '20 184 166', 600: '13 148 136', 700: '15 118 110' } },
    { name: 'Rose', color: 'bg-rose-600', values: { 50: '255 241 242', 100: '255 228 230', 500: '244 63 94', 600: '225 29 72', 700: '190 18 60' } },
    { name: 'Blue', color: 'bg-blue-600', values: { 50: '239 246 255', 100: '219 234 254', 500: '59 130 246', 600: '37 99 235', 700: '29 78 216' } },
];

export const AdminShell = ({ children }: { children: React.ReactNode }) => {
    const [currentTheme, setCurrentTheme] = useState(THEMES[0]);
    const { categoryType, setCategoryType } = useFilter();
    const pathname = usePathname();

    useEffect(() => {
        // Apply theme vars
        const root = document.documentElement;
        Object.entries(currentTheme.values).forEach(([key, value]) => {
            root.style.setProperty(`--primary-${key}`, value);
        });
    }, [currentTheme]);

    const isActive = (path: string) => {
        // Exact match or sub-path match (e.g. /admin/blogs/news matches /admin/blogs)
        if (path === '/admin' && pathname === '/admin') return true;
        if (path !== '/admin' && pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col z-50 transition-transform lg:translate-x-0 -translate-x-full lg:static shadow-2xl">
                <div className="p-6 flex items-center gap-3 text-white border-b border-slate-800">
                    <div className="bg-primary-600 rounded-lg p-1.5 transition-colors">
                        <Layout size={20} />
                    </div>
                    <span className="font-bold text-lg tracking-tight">AMWAUS </span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <div className="text-xs uppercase font-bold text-slate-500 px-3 mb-2">Analytics</div>

                    <Link
                        href="/admin"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin') && !isActive('/admin/seo') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <BarChart2 size={18} />
                        <span className="font-medium">Dashboard</span>
                    </Link>

                    <Link
                        href="/admin/seo"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin/seo') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <Search size={18} />
                        <span className="font-medium">SEO Indexing</span>
                    </Link>

                    <div className="text-xs uppercase font-bold text-slate-500 px-3 mt-8 mb-2">Content</div>

                    <Link
                        href="/admin/blogs"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin/blogs') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <List size={18} />
                        <span className="font-medium">All Posts</span>
                    </Link>

                    <Link
                        href="/admin/categories"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin/categories') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <Tags size={18} />
                        <span className="font-medium">Categories</span>
                    </Link>

                    <Link
                        href="/admin/ai-creator"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin/ai-creator') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <Search size={18} />
                        <span className="font-medium">AI Blog Creator</span>
                    </Link>

                    <Link
                        href="/admin/calendar"
                        className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                            isActive('/admin/calendar') ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20" : "hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <Calendar size={18} />
                        <span className="font-medium">Content Calendar</span>
                    </Link>

                    {/* Public Link */}
                    <div className="mt-8 pt-4 border-t border-slate-800">
                        <Link
                            href="https://childrenkare.com/blogs"
                            target="_blank"
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all hover:bg-slate-800 hover:text-white text-slate-400"
                        >
                            <Globe size={18} />
                            <span className="font-medium">View Live Site</span>
                        </Link>
                    </div>

                </nav>
            </aside>

            {/* Main Area */}
            <main className="flex-1 min-w-0 h-screen overflow-y-auto flex flex-col">
                {/* Top Bar with Theme Switcher */}
                <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 flex items-center">
                    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                        <div className="font-bold text-slate-900 lg:hidden text-lg tracking-tight">AMWAUS </div>
                        <div className="hidden lg:block text-slate-500 text-sm">Welcome back, Admin</div>

                        <div className="flex items-center gap-4">
                            {/* Global Category Filter */}
                            <div className="flex items-center gap-2 bg-slate-100 rounded-full p-1 pr-3">
                                <div className="flex items-center gap-2 px-2 text-slate-500 font-medium text-xs border-r border-slate-200">
                                    <Filter size={14} />
                                    Section
                                </div>
                                <select
                                    className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                                    value={categoryType}
                                    onChange={(e) => setCategoryType(e.target.value as any)}
                                >
                                    <option value="all">All Content</option>
                                    <option value="1">ChildrenKare</option>
                                    <option value="2">EmployeeKare</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-100 rounded-full p-1 pr-3">
                                <Palette size={16} className="text-slate-400 ml-2" />
                                <select
                                    className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                                    value={currentTheme.name}
                                    onChange={(e) => setCurrentTheme(THEMES.find(t => t.name === e.target.value) || THEMES[0])}
                                >
                                    {THEMES.map((theme) => (
                                        <option key={theme.name} value={theme.name}>
                                            {theme.name} Theme
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
};
