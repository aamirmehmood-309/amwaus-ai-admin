import React, { useState } from 'react';
import { Button, Input, Card, Modal } from './ui/MaterialComponents';
import { aiCore } from '../services/aiCore';
import { BlogState } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, TrendingUp, Globe, Search, Newspaper, Zap, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { BlogEditor } from './BlogEditor';
import { useFilter } from '../context/FilterContext';

export const AIBlogCreator: React.FC = () => {
    const { categoryType } = useFilter();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [niche, setNiche] = useState('');
    const [topics, setTopics] = useState<{ title: string; summary: string; trendSource?: string; trendingReason?: string }[]>([]);
    const [selectedTopic, setSelectedTopic] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [generatedBlog, setGeneratedBlog] = useState<BlogState | null>(null);
    const [notification, setNotification] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const showNotification = (type: 'success' | 'error', msg: string) => {
        setNotification({ type, msg });
        setTimeout(() => setNotification(null), 4000);
    };

    const handleNicheSubmit = async () => {
        // Hardcoded context for Child Care
        // Set state for subsequent steps to show "Trending in Child Care"
        const targetNiche = 'Child Care & Education';
        setNiche(targetNiche);

        setLoading(true);
        try {
            // "Child Care News" gives better specific news than just "Child Care"
            const result = await aiCore.generateTopics("Child Care & Early Education News");
            setTopics(result);
            setStep(2);
        } catch (e) {
            console.error(e);
            showNotification('error', 'Failed to generate topics');
        } finally {
            setLoading(false);
        }
    };

    const handleTopicSelect = async (topic: string, trendContext?: string) => {
        setSelectedTopic(topic);
        setLoading(true);
        try {
            // Ensure we pass the niche if it's set, otherwise default
            const blog = await aiCore.generateBlog(niche || (categoryType === '2' ? "Employee Kare" : "Child Care"), topic, trendContext);
            // Pre-fill the categoryType based on current filter
            blog.categoryType = categoryType === 'all' ? '1' : categoryType;
            setGeneratedBlog(blog);
            setStep(3);
        } catch (e) {
            console.error(e);
            showNotification('error', 'Failed to generate blog');
        } finally {
            setLoading(false);
        }
    };

    const getSourceIcon = (source?: string) => {
        const s = source?.toLowerCase() || '';
        if (s.includes('news')) return <Newspaper size={14} />;
        if (s.includes('search')) return <Search size={14} />;
        if (s.includes('competitor')) return <Globe size={14} />;
        if (s.includes('policy') || s.includes('law')) return <AlertTriangle size={14} />;
        return <TrendingUp size={14} />;
    };

    const getSourceColor = (source?: string) => {
        const s = source?.toLowerCase() || '';
        if (s.includes('news')) return 'bg-red-100 text-red-700 border-red-200';
        if (s.includes('search')) return 'bg-blue-100 text-blue-700 border-blue-200';
        if (s.includes('competitor')) return 'bg-purple-100 text-purple-700 border-purple-200';
        if (s.includes('policy') || s.includes('law')) return 'bg-amber-100 text-amber-700 border-amber-200';
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {step === 1 && (
                <div className="max-w-2xl mx-auto">
                    <Card className="p-8 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-amber-50 rounded-full">
                                <Zap className="text-amber-500" size={48} />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Real-Time Industry Scanner</h2>
                        <p className="text-slate-500 mb-8 max-w-md mx-auto">
                            One-Click Intelligence. Our AI scans live Google News, competitor sites, and policy updates specifically for the <strong>Child Care & Education</strong> industry.
                        </p>

                        <Button onClick={handleNicheSubmit} disabled={loading} size="lg" className="w-full max-w-sm mx-auto justify-center py-4 text-lg shadow-lg shadow-primary-500/20">
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                    Scanning Live Networks...
                                </span>
                            ) : 'Scan for Viral Child Care Topics'}
                        </Button>

                        <p className="text-xs text-slate-400 mt-4">
                            Powered by Live Google News Data
                        </p>
                    </Card>
                </div>
            )}

            {step === 2 && (
                <div className="max-w-3xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <TrendingUp className="text-primary-600" />
                            Trending Now in {niche || 'Child Care'}
                        </h2>
                        <span className="text-xs font-medium px-3 py-1 bg-slate-100 rounded-full text-slate-500 border border-slate-200">
                            Live Analysis: {new Date().toLocaleTimeString()}
                        </span>
                    </div>

                    <Card className="p-6">
                        <div className="space-y-4">
                            {topics.map((topic, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleTopicSelect(topic.title, `${topic.trendSource}: ${topic.trendingReason}`)}
                                    disabled={loading}
                                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-primary-500 hover:shadow-md hover:bg-slate-50 transition-all group relative overflow-hidden"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={clsx("flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border", getSourceColor(topic.trendSource))}>
                                            {getSourceIcon(topic.trendSource)}
                                            {topic.trendSource || 'Trending'}
                                        </div>
                                        {topic.trendingReason && (
                                            <span className="text-xs text-slate-400 italic">
                                                "{topic.trendingReason}"
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary-700 mb-1">
                                        {topic.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {topic.summary}
                                    </p>
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-4">
                            <Button
                                onClick={handleNicheSubmit}
                                disabled={loading}
                                variant="secondary"
                                className="w-full"
                            >
                                {loading ? 'Analyzing...' : '🔄 Refresh with New Live Data'}
                            </Button>

                            <div className="relative my-2">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-slate-200" />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="bg-white px-2 text-slate-500">Or enter your own topic</span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Input
                                    placeholder="e.g. How to maintain a healthy work-life balance"
                                    value={selectedTopic}
                                    onChange={(e) => setSelectedTopic(e.target.value)}
                                />
                                <Button
                                    onClick={() => handleTopicSelect(selectedTopic)}
                                    disabled={!selectedTopic || loading}
                                >
                                    Generate
                                </Button>
                            </div>
                        </div>

                        {loading && (
                            <div className="mt-6 text-center space-y-2">
                                <div className="flex justify-center gap-1">
                                    <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                                <p className="text-sm font-medium text-slate-600">
                                    Simulating competitor audit & extracting data...
                                </p>
                            </div>
                        )}
                    </Card>
                </div>
            )}

            {step === 3 && generatedBlog && (
                <BlogEditor
                    initialData={generatedBlog}
                    onBack={() => setStep(2)}
                    onSaveSuccess={() => {
                        showNotification('success', 'Blog saved successfully');
                    }}
                />
            )}

            {/* Local Notification System */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className={clsx(
                            "fixed bottom-8 right-8 p-4 rounded-lg shadow-xl flex items-center gap-3 text-white z-50 font-medium",
                            notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                        )}
                    >
                        {notification.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                        {notification.msg}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
