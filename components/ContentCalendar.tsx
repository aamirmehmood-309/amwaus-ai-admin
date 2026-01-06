import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BlogState } from '../types';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight, FileText, Clock, CheckCircle, Edit, Calendar as CalendarIcon } from 'lucide-react';
import { Card, Button, Badge } from './ui/MaterialComponents';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { useFilter } from '../context/FilterContext';

interface ContentCalendarProps {
    onEditBlog: (blog: BlogState) => void;
}

export const ContentCalendar: React.FC<ContentCalendarProps> = ({ onEditBlog }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [blogs, setBlogs] = useState<BlogState[]>([]);
    const [loading, setLoading] = useState(true);
    const { categoryType } = useFilter();
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    useEffect(() => {
        loadBlogs();
    }, [categoryType]);

    const loadBlogs = async () => {
        setLoading(true);
        try {
            const allData = await api.getAllBlogs();
            const data = categoryType === 'all' ? allData : allData.filter(b => b.categoryType === categoryType);
            setBlogs(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const resetToToday = () => setCurrentDate(new Date());

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const rows = [];
    const days = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let day = startDate;
    let formattedDate = "";

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate
    });

    const getBlogsForDay = (day: Date) => {
        return blogs.filter(blog => {
            const dateToCompare = blog.status === 'SCHEDULED' && blog.scheduledPublishAt
                ? parseISO(blog.scheduledPublishAt)
                : (blog.status === 'PUBLISHED' && blog.publishedAt ? parseISO(blog.publishedAt) : (blog.publishedAt ? parseISO(blog.publishedAt) : null)); // Fallback for drafts usually creation date but here we map by publish/schedule date

            // If draft, maybe use created_at (which is mapped to publishedAt in api.ts fallback? No, let's check types)
            // api.ts: publishedAt: data.created_at || data.Timestamp || null
            // So for drafts it uses created_at.

            if (!dateToCompare) return false;
            return isSameDay(dateToCompare, day);
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <CalendarIcon className="text-primary-600" />
                        {format(currentDate, "MMMM yyyy")}
                    </h2>
                    <div className="flex gap-1">
                        <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
                        <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
                    </div>
                </div>
                <Button variant="secondary" size="sm" onClick={resetToToday}>
                    Today
                </Button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                    {dayNames.map(d => (
                        <div key={d} className="py-3 text-center text-xs font-semibold uppercase text-slate-500 tracking-wider">
                            {d}
                        </div>
                    ))}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7 auto-rows-fr bg-slate-200 gap-px border-b border-slate-200">
                    {calendarDays.map((dayItem, idx) => {
                        const dayBlogs = getBlogsForDay(dayItem);
                        const isCurrentMonth = isSameMonth(dayItem, monthStart);
                        const isTodayDate = isToday(dayItem);

                        return (
                            <div
                                key={dayItem.toString()}
                                className={clsx(
                                    "min-h-[140px] bg-white p-2 flex flex-col gap-1 transition-colors hover:bg-slate-50/50",
                                    !isCurrentMonth && "bg-slate-50/30 text-slate-400"
                                )}
                                onClick={() => setSelectedDate(dayItem)}
                            >
                                <div className="flex justify-between items-start">
                                    <span className={clsx(
                                        "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                                        isTodayDate ? "bg-primary-600 text-white" : "text-slate-700"
                                    )}>
                                        {format(dayItem, "d")}
                                    </span>
                                    {dayBlogs.length > 0 && (
                                        <span className="text-[10px] bg-slate-100 px-1.5 rounded-full text-slate-500 font-medium">
                                            {dayBlogs.length}
                                        </span>
                                    )}
                                </div>

                                <div className="flex-1 flex flex-col gap-1 overflow-y-auto mt-1 custom-scrollbar">
                                    {dayBlogs.slice(0, 3).map(blog => (
                                        <motion.div
                                            key={blog.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className={clsx(
                                                "text-[10px] p-1.5 rounded border mb-0.5 cursor-pointer truncate transition-all hover:scale-[1.02]",
                                                blog.status === 'PUBLISHED' ? "bg-green-50 border-green-100 text-green-800" :
                                                    blog.status === 'SCHEDULED' ? "bg-purple-50 border-purple-100 text-purple-800" :
                                                        "bg-slate-50 border-slate-100 text-slate-600"
                                            )}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onEditBlog(blog);
                                            }}
                                            title={blog.title}
                                        >
                                            <div className="flex items-center gap-1">
                                                {blog.status === 'PUBLISHED' && <CheckCircle size={8} />}
                                                {blog.status === 'SCHEDULED' && <Clock size={8} />}
                                                {blog.status === 'DRAFT' && <FileText size={8} />}
                                                <span className="truncate font-medium">{blog.title || "Untitled"}</span>
                                            </div>
                                            {blog.status === 'SCHEDULED' && blog.scheduledPublishAt && (
                                                <div className="text-[8px] opacity-75 mt-0.5">
                                                    {format(parseISO(blog.scheduledPublishAt), "h:mm a")}
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                    {dayBlogs.length > 3 && (
                                        <div className="text-[10px] text-slate-400 text-center hover:text-primary-600 cursor-pointer">
                                            +{dayBlogs.length - 3} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <AnimatePresence>
                {selectedDate && (
                    <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm pointer-events-auto" onClick={() => setSelectedDate(null)} />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="bg-white w-full max-w-sm h-full shadow-2xl pointer-events-auto flex flex-col"
                        >
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <h3 className="font-bold text-slate-800">
                                    {format(selectedDate, "EEEE, MMMM do, yyyy")}
                                </h3>
                                <button onClick={() => setSelectedDate(null)} className="text-slate-400 hover:text-slate-600">
                                    <ChevronRight />
                                </button>
                            </div>
                            <div className="p-4 flex-1 overflow-y-auto space-y-3">
                                {getBlogsForDay(selectedDate).length === 0 ? (
                                    <div className="text-center py-10 text-slate-400">
                                        <CalendarIcon size={40} className="mx-auto mb-2 opacity-50" />
                                        <p>No posts for this date</p>
                                    </div>
                                ) : (
                                    getBlogsForDay(selectedDate).map(blog => (
                                        <div key={blog.id} className="p-3 rounded-lg border border-slate-200 hover:border-primary-200 hover:shadow-md transition-all group bg-white">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant={blog.status === 'PUBLISHED' ? 'success' : blog.status === 'SCHEDULED' ? 'scheduled' : 'neutral'}>
                                                    {blog.status}
                                                </Badge>
                                                <button onClick={() => onEditBlog(blog)} className="text-slate-400 hover:text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Edit size={16} />
                                                </button>
                                            </div>
                                            <h4 className="font-semibold text-slate-900 mb-1">{blog.title || "Untitled"}</h4>
                                            {blog.status === 'SCHEDULED' && blog.scheduledPublishAt && (
                                                <div className="text-xs text-purple-600 flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {format(parseISO(blog.scheduledPublishAt), "h:mm a")} ({blog.timezone || 'UTC'})
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
