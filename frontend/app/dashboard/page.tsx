"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import ChatAssistant from "@/components/ChatAssistant";

const API_BASE_URL = "http://localhost:8000"; // Update accordingly

export default function Dashboard() {
    const router = useRouter();
    const { data: sessionData, isPending: sessionPending } = useSession();

    const [tasks, setTasks] = useState<{ id: number; title: string; description?: string; completed: boolean; is_archived: boolean }[]>([]);
    const [sortBy, setSortBy] = useState<"newest" | "title" | "status">("newest");
    const [filter, setFilter] = useState<"all" | "active" | "completed" | "archived">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [newTask, setNewTask] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
    const [editTaskTitle, setEditTaskTitle] = useState("");
    const [editTaskDescription, setEditTaskDescription] = useState("");
    const [loading, setLoading] = useState(true);
    const [showNav, setShowNav] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [showSettings, setShowSettings] = useState(false);
    const [focusTaskId, setFocusTaskId] = useState<number | null>(null);
    const [theme, setTheme] = useState<"dark" | "light">("dark");

    useEffect(() => {
        if (!sessionPending && !sessionData?.session) {
            router.push("/auth");
        }
    }, [sessionPending, sessionData, router]);

    useEffect(() => {
        if (sessionData?.session) {
            fetchTasks();
        }

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 50) {
                setShowNav(false);
            } else {
                setShowNav(true);
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    const fetchTasks = async () => {
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/`, {
                credentials: "include"
            });
            console.log("Fetch tasks response status:", resp.status);
            if (resp.ok) {
                const data = await resp.json();
                setTasks(data);
            } else {
                const errorData = await resp.text();
                console.error("Fetch tasks failed:", resp.status, errorData);
            }
        } catch (err) {
            console.error("Failed to fetch tasks", err);
        } finally {
            setLoading(false);
        }
    };

    const addTask = async () => {
        if (!newTask.trim()) return;
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: newTask, description: newDescription }),
                credentials: "include"
            });
            if (resp.ok) {
                const data = await resp.json();
                setTasks([...tasks, data]);
                setNewTask("");
                setNewDescription("");
            } else {
                const errorData = await resp.text();
                console.error("Add task failed:", resp.status, errorData);
            }
        } catch (err) {
            console.error("Failed to add task", err);
        }
    };

    const toggleTask = async (task: any) => {
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/${task.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ completed: !task.completed }),
                credentials: "include"
            });
            if (resp.ok) {
                const data = await resp.json();
                setTasks(tasks.map(t => t.id === task.id ? data : t));
            }
        } catch (err) {
            console.error("Failed to toggle task", err);
        }
    };

    const deleteTask = async (id: number) => {
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/${id}`, {
                method: "DELETE",
                credentials: "include"
            });
            if (resp.ok) {
                setTasks(tasks.filter(t => t.id !== id));
            }
        } catch (err) {
            console.error("Failed to delete task", err);
        }
    };

    const archiveTask = async (task: any) => {
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/${task.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_archived: !task.is_archived }),
                credentials: "include"
            });
            if (resp.ok) {
                const data = await resp.json();
                setTasks(tasks.map(t => t.id === task.id ? data : t));
            }
        } catch (err) {
            console.error("Failed to archive task", err);
        }
    };

    const displayedTasks = tasks
        .filter(t => {
            // First level: Archive filtering
            if (filter === "archived") return t.is_archived;
            if (t.is_archived) return false; // Hide archived tasks from other views

            // Second level: Functional filtering
            if (filter === "active") return !t.completed;
            if (filter === "completed") return t.completed;
            return true;
        })
        .filter(t => {
            // Third level: Search filtering
            if (!searchQuery.trim()) return true;
            const query = searchQuery.toLowerCase();
            return (
                t.title.toLowerCase().includes(query) || 
                (t.description && t.description.toLowerCase().includes(query))
            );
        })
        .sort((a, b) => {
            if (sortBy === "title") {
                return a.title.localeCompare(b.title);
            } else if (sortBy === "status") {
                return Number(a.completed) - Number(b.completed);
            } else {
                return b.id - a.id;
            }
        });

    const saveTask = async (id: number) => {
        try {
            const resp = await fetch(`${API_BASE_URL}/todos/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: editTaskTitle, description: editTaskDescription }),
                credentials: "include"
            });
            if (resp.ok) {
                const data = await resp.json();
                setTasks(tasks.map(t => t.id === id ? data : t));
                setEditingTaskId(null);
            }
        } catch (err) {
            console.error("Failed to save task", err);
        }
    };

    const startEditing = (task: any) => {
        setEditingTaskId(task.id);
        setEditTaskTitle(task.title);
        setEditTaskDescription(task.description || "");
    };


    return (
        <div className={`min-h-screen transition-all duration-1000 relative overflow-hidden ${
            theme === "dark" 
            ? "bg-[#020617] text-white" 
            : "bg-gradient-to-br from-[#f8fafc] via-white to-amber-50 text-slate-800"
        }`}>
            {/* Background Glow - Dynamic Phases */}
            <div className={`absolute top-0 left-0 w-full h-full -z-10 transition-opacity duration-1000 ${focusTaskId ? 'opacity-30' : 'opacity-100'}`}>
                {theme === "dark" ? (
                    <>
                        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/20 blur-[150px] rounded-full animate-float-slow"></div>
                        <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-purple-600/20 blur-[150px] rounded-full animate-float-slow-reverse"></div>
                        <div className="absolute top-[20%] right-[20%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full"></div>
                    </>
                ) : (
                    <>
                        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-amber-400/30 blur-[120px] rounded-full animate-float-slow"></div>
                        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] bg-teal-300/30 blur-[120px] rounded-full animate-float-slow-reverse"></div>
                        <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-pink-300/20 blur-[100px] rounded-full"></div>
                    </>
                )}
            </div>

            {showSettings && (
                <div className={`fixed inset-0 z-[100] backdrop-blur-3xl flex items-center justify-center p-6 animate-fade-in ${
                    theme === "dark" ? "bg-black/95" : "bg-white/80"
                }`}>
                    <button onClick={() => setShowSettings(false)} className={`absolute top-10 right-10 p-2 transition-colors ${
                        theme === "dark" ? "text-white/40 hover:text-white" : "text-slate-400 hover:text-slate-800"
                    }`}>
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <div className="max-w-2xl w-full space-y-8 animate-slide-up">
                        <h2 className={`text-5xl font-black italic tracking-tighter uppercase ${
                            theme === "dark" ? "text-indigo-400" : "text-indigo-600"
                        }`}>Workspace Protocol</h2>
                        <div className="grid gap-4">
                            {[
                                { l: "High Frequency Sync", d: "Optimize background data polling." },
                                { l: "Deep Work Audio", d: "Enable neural-binaural task sounds." },
                                { l: "Auto-Archive", d: "Automatically clear synchronized tasks." }
                            ].map((s, i) => (
                                <div key={i} className={`p-6 rounded-[2rem] border flex items-center justify-between group transition-all shadow-sm ${
                                    theme === "dark" 
                                    ? "bg-white/5 border-white/10 hover:border-indigo-500" 
                                    : "bg-white/40 border-white/60 hover:border-indigo-500"
                                }`}>
                                    <div>
                                        <p className={`font-bold ${theme === "dark" ? "text-white" : "text-slate-800"}`}>{s.l}</p>
                                        <p className="text-xs text-slate-500">{s.d}</p>
                                    </div>
                                    <div className="w-12 h-6 bg-indigo-600 rounded-full"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <header className={`fixed top-0 left-0 right-0 z-50 p-6 md:px-12 md:py-8 backdrop-blur-3xl border-b transition-all duration-700 ${
                showNav && !focusTaskId ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
            } ${
                theme === "dark" ? "bg-[#020617]/80 border-white/10" : "bg-white/60 border-white/40"
            }`}>
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center space-x-8">
                        <div className="space-y-1">
                            <h2 className={`text-4xl font-black tracking-tighter bg-clip-text text-transparent italic ${
                                theme === "dark" 
                                ? "bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400" 
                                : "bg-gradient-to-r from-indigo-600 to-teal-500"
                            }`}>
                                Workspace
                            </h2>
                            <div className="flex items-center space-x-4">
                                <p className={`text-xs font-black uppercase tracking-[0.2em] ${
                                    theme === "dark" ? "text-slate-400" : "text-slate-500"
                                }`}>
                                    {sessionData?.user?.name || "Agent_Unknown"} Active
                                </p>
                                <div className={`h-1 w-24 rounded-full relative overflow-hidden ${
                                    theme === "dark" ? "bg-white/10" : "bg-slate-200"
                                }`}>
                                    <div className="absolute left-0 top-0 h-full bg-indigo-500 w-[75%] rounded-full animate-pulse"></div>
                                </div>
                            </div>
                        </div>

                        {/* Theme Switcher Toggle */}
                        <button 
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            className={`flex items-center space-x-3 px-4 py-2 rounded-2xl border transition-all active:scale-95 group ${
                                theme === "dark" 
                                ? "bg-indigo-600/20 border-indigo-600/30 text-indigo-400" 
                                : "bg-amber-100 border-amber-200 text-amber-600"
                            }`}
                        >
                            <div className={`w-3 h-3 rounded-full animate-pulse transition-all ${
                                theme === "dark" ? "bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.5)]" : "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                            }`}></div>
                            <span className="text-[10px] font-black uppercase tracking-widest">Phase: {theme === "dark" ? "Indigo" : "Sunlight"}</span>
                        </button>
                    </div>

                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-3 group cursor-pointer">
                            <div className={`w-10 h-10 rounded-full border-2 overflow-hidden transition-all p-0.5 ${
                                theme === "dark" ? "border-indigo-400/30 group-hover:border-indigo-400" : "border-indigo-600/20 group-hover:border-indigo-600"
                            }`}>
                                <img 
                                    src={sessionData?.user?.image || `https://api.dicebear.com/7.x/bottts/svg?seed=${sessionData?.user?.name}`} 
                                    alt="Avatar" 
                                    className={`w-full h-full rounded-full ${theme === "dark" ? "bg-indigo-900/40" : "bg-indigo-50"}`}
                                />
                            </div>
                            <div className="hidden md:block">
                                <p className={`text-[10px] font-black uppercase tracking-widest ${
                                    theme === "dark" ? "text-indigo-400" : "text-indigo-600"
                                }`}>{sessionData?.user?.name || "Neural_Agent"}</p>
                                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">
                                    {theme === "dark" ? "Indigo Protocol" : "Sunlight Protocol"}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={async () => {
                                await signOut();
                                router.push("/");
                            }}
                            className={`px-6 py-2.5 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest shadow-sm border ${
                                theme === "dark" 
                                ? "bg-indigo-600/10 border-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white" 
                                : "bg-indigo-600/5 border-indigo-600/10 text-indigo-600 hover:bg-slate-800 hover:text-white"
                            }`}
                        >
                            Deactivate
                        </button>
                    </div>
                </div>
            </header>

            <div className="h-40"></div> {/* Spacer for fixed header */}

            <div className="max-w-4xl mx-auto space-y-12 pb-32">
                <section className="grid gap-12">
                    {/* Metrics Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: "Completed", val: tasks.filter(t => t.completed && !t.is_archived).length, color: theme === "dark" ? "text-emerald-400" : "text-emerald-600", bg: theme === "dark" ? "bg-emerald-500/10" : "bg-emerald-50" },
                            { label: "Pending", val: tasks.filter(t => !t.completed && !t.is_archived).length, color: theme === "dark" ? "text-amber-400" : "text-amber-600", bg: theme === "dark" ? "bg-amber-500/10" : "bg-amber-50" },
                            { label: "Neural Load", val: "Optimal", color: theme === "dark" ? "text-indigo-400" : "text-indigo-600", bg: theme === "dark" ? "bg-indigo-500/10" : "bg-indigo-50" },
                            { label: "Uptime", val: "100%", color: theme === "dark" ? "text-teal-400" : "text-teal-600", bg: theme === "dark" ? "bg-teal-500/10" : "bg-teal-50" }
                        ].map((stat, i) => (
                            <div key={i} className={`backdrop-blur-md border p-4 rounded-2xl space-y-1 shadow-sm transition-all hover:shadow-md hover:scale-105 ${
                                focusTaskId ? 'opacity-20 blur-[1px]' : ''
                            } ${
                                theme === "dark" ? "bg-white/5 border-white/10" : "bg-white/60 border-white"
                            }`}>
                                <p className={`text-[10px] font-black uppercase tracking-widest ${theme === "dark" ? "text-slate-500" : "text-slate-400"}`}>{stat.label}</p>
                                <p className={`text-2xl font-black italic ${stat.color}`}>{stat.val}</p>
                            </div>
                        ))}
                    </div>

                    <div className={`relative group transition-all duration-700 ${focusTaskId ? 'opacity-0 -translate-y-10 pointer-events-none' : ''}`}>
                        <div className={`absolute -inset-1 rounded-[2rem] blur transition duration-500 ${
                            theme === "dark" ? "bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20" : "bg-gradient-to-r from-amber-400 to-indigo-400 opacity-10"
                        } group-focus-within:opacity-40`}></div>
                        <div className={`relative backdrop-blur-xl border p-6 rounded-[2rem] space-y-4 shadow-xl ${
                            theme === "dark" ? "bg-white/5 border-white/10" : "bg-white/70 border-white"
                        }`}>
                            <div className="flex flex-col md:flex-row gap-4">
                                <input
                                    type="text"
                                    placeholder={theme === "dark" ? "Initialize neural objective..." : "Add to the optimistic flow..."}
                                    className={`flex-1 border focus:ring-4 text-lg px-6 py-4 rounded-2xl font-bold transition-all ${
                                        theme === "dark" 
                                        ? "bg-black/40 border-white/10 text-white focus:border-indigo-400 focus:ring-indigo-400/20 placeholder-slate-600" 
                                        : "bg-slate-50/50 border-slate-200 text-slate-800 focus:border-amber-400 focus:ring-amber-400/10 placeholder-slate-400"
                                    }`}
                                    value={newTask}
                                    onChange={(e) => setNewTask(e.target.value)}
                                />
                                <button
                                    onClick={addTask}
                                    className={`transition-all px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-lg active:scale-95 whitespace-nowrap ${
                                        theme === "dark" ? "bg-indigo-600 hover:bg-indigo-500 text-white" : "bg-slate-900 hover:bg-black text-white"
                                    }`}
                                >
                                    Add Task
                                </button>
                            </div>
                            <textarea
                                placeholder={theme === "dark" ? "Neural description protocol..." : "Add a neural description (optional)..."}
                                className={`w-full border focus:ring-4 text-sm px-6 py-4 rounded-2xl font-medium transition-all resize-none h-24 ${
                                    theme === "dark" 
                                    ? "bg-black/40 border-white/10 text-white focus:border-indigo-400 focus:ring-indigo-400/20 placeholder-slate-600" 
                                    : "bg-slate-50/50 border-slate-200 text-slate-800 focus:border-amber-400 focus:ring-amber-400/10 placeholder-slate-400"
                                }`}
                                value={newDescription}
                                onChange={(e) => setNewDescription(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className={`flex backdrop-blur-3xl border p-2 rounded-[2rem] shadow-xl overflow-x-auto no-scrollbar transition-all duration-700 ${focusTaskId ? 'opacity-20 blur-sm pointer-events-none' : ''} ${
                        theme === "dark" ? "bg-white/5 border-white/10" : "bg-white/60 border-white"
                    }`}>
                        {[
                            { id: "all", label: "Neural All", count: tasks.filter(t => !t.is_archived).length, color: "bg-indigo-500" },
                            { id: "active", label: "Active Protocol", count: tasks.filter(t => !t.completed && !t.is_archived).length, color: "bg-amber-500" },
                            { id: "completed", label: "Synchronized", count: tasks.filter(t => t.completed && !t.is_archived).length, color: "bg-emerald-500" },
                            { id: "archived", label: "Archive Protocol", count: tasks.filter(t => t.is_archived).length, color: "bg-slate-500" }
                        ].map((btn) => (
                            <button
                                key={btn.id}
                                onClick={() => setFilter(btn.id as any)}
                                className={`flex items-center space-x-4 px-8 py-4 rounded-[1.5rem] transition-all duration-500 flex-shrink-0 whitespace-nowrap ${
                                    filter === btn.id 
                                    ? (theme === "dark" ? "bg-white/10 border-white/10 shadow-xl" : "bg-white/20 border-white/10 shadow-xl")
                                    : "hover:bg-white/5 border border-transparent"
                                }`}
                            >
                                <div className={`w-2 h-2 rounded-full ${btn.color} ${filter === btn.id ? "animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "opacity-40"}`}></div>
                                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                                    filter === btn.id 
                                    ? (theme === "dark" ? "text-white" : "text-slate-900") 
                                    : (theme === "dark" ? "text-slate-500" : "text-slate-500")
                                }`}>
                                    {btn.label}
                                </span>
                                <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${
                                    filter === btn.id 
                                    ? (theme === "dark" ? "bg-indigo-600/30 text-indigo-400" : "bg-indigo-100 text-indigo-600") 
                                    : (theme === "dark" ? "bg-white/5 text-slate-600" : "bg-slate-100 text-slate-400")
                                }`}>
                                    {btn.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Universal Search Protocol */}
                    <div className={`relative group/search transition-all duration-700 ${focusTaskId ? 'opacity-20 blur-sm pointer-events-none' : ''}`}>
                        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                            <svg className={`w-5 h-5 transition-colors ${
                                theme === "dark" ? "text-slate-600 group-focus-within/search:text-indigo-400" : "text-slate-400 group-focus-within/search:text-amber-500"
                            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input 
                            type="text" 
                            placeholder={theme === "dark" ? "Search neural database..." : "Find your sunlight nodes..."}
                            className={`w-full backdrop-blur-3xl border rounded-[2rem] pl-16 pr-8 py-6 text-lg font-bold transition-all shadow-lg ${
                                theme === "dark" 
                                ? "bg-white/5 border-white/10 text-white focus:border-indigo-400 focus:ring-8 focus:ring-indigo-400/5 placeholder-slate-700" 
                                : "bg-white/70 border-white text-slate-800 focus:border-amber-400 focus:ring-8 focus:ring-amber-400/5 placeholder-slate-300"
                            }`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button 
                                onClick={() => setSearchQuery("")}
                                className={`absolute inset-y-0 right-6 flex items-center transition-colors ${
                                    theme === "dark" ? "text-slate-600 hover:text-white" : "text-slate-300 hover:text-slate-600"
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Task List Header with Sorting */}
                    <div className={`flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-700 ${focusTaskId ? 'opacity-20 blur-sm pointer-events-none' : ''}`}>
                        <div className="flex items-center space-x-4">
                            <div className={`w-2 h-8 rounded-full ${theme === "dark" ? "bg-indigo-500" : "bg-amber-400"}`}></div>
                            <h3 className={`text-2xl font-black uppercase tracking-tighter italic ${
                                theme === "dark" ? "text-white" : "text-slate-800"
                            }`}>Neural Flow</h3>
                        </div>
                        
                        <div className={`flex p-1 rounded-2xl ${theme === "dark" ? "bg-white/5" : "bg-slate-100"}`}>
                            {(["newest", "title", "status"] as const).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setSortBy(mode)}
                                    className={`px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                                        sortBy === mode 
                                        ? (theme === "dark" ? "bg-indigo-600 text-white shadow-lg" : "bg-white text-slate-900 shadow-sm")
                                        : (theme === "dark" ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600")
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Task List */}
                    <div className="space-y-6">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-4">
                                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Synchronizing Neural Workspace</p>
                            </div>
                        ) : tasks.length === 0 ? (
                            <div className="text-center py-24 bg-white/2 border border-dashed border-white/10 rounded-[3rem]">
                                <p className="text-slate-500 text-lg italic font-medium">Your schedule is a blank canvas. Start the flow.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {displayedTasks.map((task: any) => (
                                    <div
                                        key={task.id}
                                        onClick={() => !editingTaskId && toggleTask(task)}
                                        className={`group flex flex-col p-8 rounded-[2.5rem] border transition-all duration-500 relative overflow-hidden ${
                                            task.completed
                                            ? (theme === "dark" ? "bg-emerald-500/10 border-emerald-500/30 opacity-80" : "bg-emerald-500/5 border-emerald-500/20 opacity-60")
                                            : (theme === "dark" ? "bg-white/5 border-white/10 hover:bg-white/10 hover:border-indigo-500/50 hover:scale-[1.01]" : "bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-amber-400 hover:scale-[1.01]")
                                            } ${editingTaskId === task.id ? "ring-2 ring-indigo-500" : "cursor-pointer"} ${
                                                focusTaskId && focusTaskId !== task.id ? "opacity-20 blur-md scale-[0.98]" : ""
                                            } ${focusTaskId === task.id ? "scale-[1.05] z-10 shadow-2xl ring-2 ring-amber-400" : ""}`}
                                    >
                                        {/* Selection Indicator */}
                                        <div className={`absolute left-0 top-0 w-2 h-full transition-all duration-500 ${
                                            task.completed 
                                            ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" 
                                            : "bg-indigo-500 opacity-0 group-hover:opacity-100 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                                        }`}></div>

                                        <div className="flex items-start justify-between gap-6">
                                            <div className="flex items-start space-x-8 flex-1">
                                                <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 mt-1 flex-shrink-0 ${
                                                    task.completed 
                                                    ? "bg-emerald-500 border-emerald-500 shadow-lg" 
                                                    : (theme === "dark" ? "bg-white/5 border-white/10 group-hover:border-indigo-400" : "bg-white border-slate-200 group-hover:border-amber-400")
                                                }`}>
                                                    {task.completed ? (
                                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    ) : (
                                                        <div className={`w-2 h-2 rounded-full transition-all group-hover:scale-150 ${
                                                            theme === "dark" ? "bg-indigo-400" : "bg-slate-300 group-hover:bg-amber-400"
                                                        }`}></div>
                                                    )}
                                                </div>
                                                
                                                {editingTaskId === task.id ? (
                                                    <div className="flex-1 space-y-4">
                                                        <input 
                                                            className={`w-full border rounded-xl px-4 py-3 text-xl font-black focus:ring-4 transition-all ${
                                                                theme === "dark" 
                                                                ? "bg-black/40 border-white/10 text-white focus:border-indigo-400 focus:ring-indigo-400/20" 
                                                                : "bg-slate-50/50 border-slate-200 text-slate-800 focus:border-amber-400 focus:ring-amber-400/10"
                                                            }`}
                                                            value={editTaskTitle}
                                                            onChange={(e) => setEditTaskTitle(e.target.value)}
                                                        />
                                                        <textarea 
                                                            className={`w-full border rounded-xl px-4 py-3 text-sm font-medium focus:ring-4 transition-all min-h-[100px] ${
                                                                theme === "dark" 
                                                                ? "bg-black/40 border-white/10 text-white focus:border-indigo-400 focus:ring-indigo-400/20" 
                                                                : "bg-slate-50/50 border-slate-200 text-slate-600 focus:border-amber-400 focus:ring-amber-400/10"
                                                            }`}
                                                            value={editTaskDescription}
                                                            onChange={(e) => setEditTaskDescription(e.target.value)}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col flex-1">
                                                        <span className={`text-2xl font-black tracking-tight transition-all duration-500 ${
                                                            task.completed 
                                                            ? (theme === "dark" ? "text-emerald-400/60 line-through" : "text-slate-400 line-through") 
                                                            : (theme === "dark" ? "text-white" : "text-slate-800")
                                                        }`}>
                                                            {task.title}
                                                        </span>
                                                        {task.description && (
                                                            <p className={`mt-3 text-sm font-semibold leading-relaxed ${
                                                                task.completed 
                                                                ? "text-slate-500/50" 
                                                                : (theme === "dark" ? "text-slate-400" : "text-slate-500")
                                                            }`}>
                                                                {task.description}
                                                            </p>
                                                        )}
                                                        <div className="flex items-center space-x-3 mt-6">
                                                            <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                                task.completed 
                                                                ? "bg-emerald-500/20 text-emerald-400" 
                                                                : (theme === "dark" ? "bg-indigo-500/20 text-indigo-400" : "bg-amber-100 text-amber-600")
                                                            }`}>
                                                                {task.completed ? "Ready" : "In Progress"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                {editingTaskId === task.id ? (
                                                    <>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); saveTask(task.id); }}
                                                            className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg ${
                                                                theme === "dark" ? "bg-indigo-600 text-white hover:bg-indigo-500" : "bg-slate-900 text-white hover:bg-black"
                                                            }`}
                                                        >
                                                            Synchronize
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setEditingTaskId(null); }}
                                                            className={`px-6 py-3 rounded-xl border font-black text-[10px] uppercase tracking-widest transition-all ${
                                                                theme === "dark" ? "bg-white/5 border-white/10 text-white/40 hover:text-white" : "bg-white border-slate-200 text-slate-400 hover:text-slate-800"
                                                            }`}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={(e) => { 
                                                                e.stopPropagation(); 
                                                                setFocusTaskId(focusTaskId === task.id ? null : task.id);
                                                            }}
                                                            className={`p-4 rounded-2xl border transition-all active:scale-90 ${
                                                                focusTaskId === task.id 
                                                                ? "bg-amber-400 border-amber-500 text-white shadow-lg" 
                                                                : `opacity-0 group-hover:opacity-100 ${
                                                                    theme === "dark" ? "bg-white/5 border-white/10 text-white/40 hover:text-white" : "bg-white border-slate-100 text-slate-400 hover:border-amber-400 hover:text-amber-500"
                                                                }`
                                                            }`}
                                                            title="Zen Focus"
                                                        >
                                                            <svg className="w-5 h-5 font-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); archiveTask(task); }}
                                                            className={`p-4 rounded-2xl border transition-all active:scale-90 opacity-0 group-hover:opacity-100 ${
                                                                task.is_archived 
                                                                ? (theme === "dark" ? "bg-indigo-600/20 text-indigo-400 border-indigo-500/40" : "bg-indigo-50 text-indigo-600 border-indigo-200") 
                                                                : `border-transparent ${theme === "dark" ? "text-slate-500 hover:bg-white/5" : "text-slate-400 hover:bg-slate-50"}`
                                                            }`}
                                                            title={task.is_archived ? "Unarchive" : "Archive"}
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); startEditing(task); }}
                                                            className={`p-4 rounded-2xl border opacity-0 group-hover:opacity-100 transition-all active:scale-90 ${
                                                                theme === "dark" ? "bg-white/5 border-white/10 text-slate-500 hover:border-indigo-400 hover:text-indigo-400" : "bg-white border-slate-100 text-slate-400 hover:border-indigo-400 hover:text-indigo-500"
                                                            }`}
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                                                            className={`p-4 rounded-2xl border border-transparent opacity-0 group-hover:opacity-100 transition-all active:scale-90 ${
                                                                theme === "dark" ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" : "bg-red-50 text-red-500 hover:bg-red-100"
                                                            }`}
                                                        >
                                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Floating Protocol Button */}
            <button
                onClick={() => setShowSettings(true)}
                className={`fixed bottom-10 right-10 z-50 w-16 h-16 border shadow-2xl rounded-2xl flex items-center justify-center group transition-all duration-500 ${
                    focusTaskId ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
                } ${
                    theme === "dark" ? "bg-white/5 border-white/10 hover:bg-indigo-600" : "bg-white border-slate-100 hover:bg-slate-900"
                }`}
            >
                <svg className={`w-8 h-8 group-hover:text-white group-hover:rotate-90 transition-all duration-500 ${
                    theme === "dark" ? "text-indigo-400" : "text-slate-400"
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>

            {/* Neural Assistant Chat Hub */}
            <ChatAssistant />
        </div>
    );
}
