"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "@/lib/auth-client";

const CHAT_API_URL = "http://localhost:8001/chat";

export default function ChatAssistant() {
    const { data: sessionData } = useSession();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 40, y: 40 }); // Bottom-right offsets
    const [isDragging, setIsDragging] = useState(false);
    const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startPosX: position.x,
            startPosY: position.y
        };
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging || !dragRef.current) return;
        const deltaX = dragRef.current.startX - e.clientX;
        const deltaY = dragRef.current.startY - e.clientY;
        setPosition({
            x: dragRef.current.startPosX + deltaX,
            y: dragRef.current.startPosY + deltaY
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        dragRef.current = null;
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
        } else {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        }
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [isDragging]);

    const sendMessage = async () => {
        if (!input.trim() || isTyping) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: "user", content: userMsg }]);
        setInput("");
        setIsTyping(true);

        try {
            const resp = await fetch(CHAT_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMsg,
                    user_id: sessionData?.user?.id || "unknown"
                })
            });

            if (resp.ok) {
                const data = await resp.json();
                setMessages(prev => [...prev, { role: "ai", content: data.response }]);
            } else {
                setMessages(prev => [...prev, { role: "ai", content: "Neural Protocol Error: Failed to synchronize with the assistant." }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: "ai", content: "System Abort: Connection to AI engine lost." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div 
            className="fixed z-[100] transition-transform duration-300"
            style={{ 
                bottom: `${position.y}px`, 
                right: `${position.x}px`,
                transform: isDragging ? "scale(1.02)" : "scale(1)"
            }}
        >
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    onMouseDown={handleMouseDown}
                    className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 hover:bg-indigo-500 transition-all group animate-bounce-slow"
                >
                    <svg className="w-8 h-8 text-white group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0f172a] animate-pulse"></div>
                </button>
            ) : (
                <div className="w-[380px] h-[550px] bg-[#020617]/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex flex-col shadow-3xl overflow-hidden animate-slide-up">
                    {/* Header */}
                    <div 
                        onMouseDown={handleMouseDown}
                        className="p-6 border-b border-white/5 flex items-center justify-between cursor-move"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-black italic text-xs uppercase tracking-widest text-indigo-400">Neural Assistant</h4>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Protocol Version 2.4.0</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages */}
                    <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-4 no-scrollbar">
                        {messages.length === 0 && (
                            <div className="text-center py-12 space-y-4">
                                <div className="w-16 h-16 bg-white/5 rounded-full mx-auto flex items-center justify-center border border-white/5">
                                    <svg className="w-8 h-8 text-indigo-500/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                </div>
                                <p className="text-xs text-slate-600 font-bold uppercase tracking-widest">Awaiting Neural Input</p>
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start animate-fade-in"}`}>
                                <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                                    msg.role === "user" 
                                    ? "bg-indigo-600 text-white rounded-br-none" 
                                    : "bg-white/5 text-slate-200 border border-white/5 rounded-bl-none"
                                }`}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start animate-pulse">
                                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl rounded-bl-none">
                                    <div className="flex space-x-1">
                                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                                        <div className="w-1.5 h-1.5 bg-indigo-500/60 rounded-full"></div>
                                        <div className="w-1.5 h-1.5 bg-indigo-500/30 rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="p-6 border-t border-white/5">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="Sync with AI..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-0 focus:border-indigo-500 transition-all placeholder-slate-600"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            />
                            <button
                                onClick={sendMessage}
                                className="absolute right-2 top-2 p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
