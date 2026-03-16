"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [overlay, setOverlay] = useState<"vision" | "manifesto" | "settings" | null>(null);
  const [showNav, setShowNav] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowNav(false);
      } else {
        setShowNav(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-[#020617] text-white selection:bg-indigo-500/30 overflow-x-hidden relative">
      {/* Dynamic Background Mesh */}
      <div className="fixed inset-0 -z-10 bg-[#020617]">
        <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] bg-indigo-900/40 blur-[130px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-900/30 blur-[130px] rounded-full animate-pulse [animation-delay:2s]"></div>
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-purple-900/20 blur-[100px] rounded-full animate-pulse [animation-delay:4s]"></div>
      </div>

      {/* Overlays */}
      {overlay && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-3xl flex items-center justify-center p-6 animate-fade-in">
          <button
            onClick={() => setOverlay(null)}
            className="absolute top-10 right-10 text-white/40 hover:text-white transition-colors p-2"
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="max-w-3xl w-full space-y-8 animate-slide-up">
            {overlay === "settings" ? (
              <>
                <h2 className="text-6xl font-black italic tracking-tighter uppercase bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  Protocol Settings
                </h2>
                <div className="grid gap-6">
                  {[
                    { label: "Neural Interface", desc: "Enable direct cognitive sync for faster task injection.", active: true },
                    { label: "Glassmorphism Intensity", desc: "Adjust the visual density of the interface artifacts.", active: false },
                    { label: "Ghost Mode", desc: "Hide activity from the neural network while operating.", active: true }
                  ].map((pref, i) => (
                    <div key={i} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 flex items-center justify-between group hover:border-indigo-500 transition-colors">
                      <div className="space-y-1">
                        <p className="text-xl font-bold">{pref.label}</p>
                        <p className="text-sm text-slate-500 font-medium">{pref.desc}</p>
                      </div>
                      <div className={`w-14 h-8 rounded-full p-1 transition-colors ${pref.active ? 'bg-indigo-600' : 'bg-white/10'}`}>
                        <div className={`w-6 h-6 bg-white rounded-full transition-transform ${pref.active ? 'translate-x-6' : ''}`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-6xl font-black italic tracking-tighter uppercase bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  {overlay === "vision" ? "The Vision" : "The Manifesto"}
                </h2>
                <p className="text-2xl text-slate-300 leading-relaxed font-medium">
                  {overlay === "vision"
                    ? "We envision a world where productivity isn't a chore, but an art form. TaskKit is built to bridge the gap between human intent and digital execution, creating a symbiotic relationship with your work."
                    : "Efficiency is our religion. Beauty is our mandate. We reject the cluttered, the slow, and the mundane. TaskKit is the tool for those who demand precision and soul in every byte of their workspace."}
                </p>
              </>
            )}
            <div className="pt-8 flex space-x-4">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-indigo-500 to-transparent"></div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 px-6 py-8 flex justify-between items-center max-w-7xl mx-auto left-0 right-0 transition-all duration-700 ${showNav ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="font-black text-xl italic uppercase">T</span>
          </div>
          <span className="text-2xl font-bold tracking-tighter uppercase italic bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            TaskKit
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-8 text-sm font-bold tracking-widest uppercase">
          <button onClick={() => setOverlay("vision")} className="hover:text-indigo-400 transition-colors">Vision</button>
          <button onClick={() => setOverlay("manifesto")} className="hover:text-indigo-400 transition-colors">Manifesto</button>
          <Link href="/auth" className="px-8 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-all">
            Initiate Session
          </Link>
        </div>
      </nav>

      {/* Floating Settings Button */}
      <button
        onClick={() => setOverlay("settings")}
        className="fixed bottom-10 right-10 z-50 w-16 h-16 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:border-indigo-500 transition-all shadow-2xl group group-active:scale-90"
      >
        <svg className="w-8 h-8 text-white/40 group-hover:text-white group-hover:rotate-90 transition-all duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      <section className="relative pt-40 pb-20 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Hero Content */}
          <div className="space-y-10">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] animate-fade-in">
              <span className="relative flex h-2 w-2 mr-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              The Protocol for Peak Performance
            </div>

            <h1 className="text-7xl xl:text-8xl font-black tracking-[-0.04em] leading-[0.9] italic animate-slide-up">
              MASTER <br />
              <span className="text-indigo-500">THE FLOW</span>
            </h1>

            <p className="text-xl text-slate-400 max-w-xl leading-relaxed font-medium">
              TaskKit isn&apos;t just a tool; it&apos;s a neural extension. Sculpt your productivity with precision-engineered workflows and a hauntingly beautiful interface.
            </p>

            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link href="/auth" className="w-full sm:w-auto px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-lg transition-all shadow-2xl shadow-indigo-500/40 transform hover:scale-[1.05] active:scale-[0.98]">
                Get Started →
              </Link>
              <Link href="/dashboard" className="w-full sm:w-auto px-10 py-5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl font-black text-lg transition-all backdrop-blur-xl">
                Live Demo
              </Link>
            </div>

            <div className="pt-10 flex items-center space-x-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
              <div className="text-[10px] font-black tracking-[0.3em] uppercase text-slate-500">Industry Standards</div>
              <div className="flex items-center space-x-8">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-white/20 rounded-sm"></div>
                  <span className="text-[10px] font-bold tracking-widest uppercase">Encryption++</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-white/20 rounded-sm italic flex items-center justify-center text-[8px]">S</div>
                  <span className="text-[10px] font-bold tracking-widest uppercase">Sovereign DB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Visual Artifact */}
          <div className="relative group animate-float">
            <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-500 to-blue-500 rounded-[3rem] blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000"></div>
            <div className="relative bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 shadow-2xl overflow-hidden">
              {/* Aesthetic Card Elements */}
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-6 border-b border-white/10">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-black tracking-widest text-indigo-400">System Load</span>
                    <span className="text-xl font-bold tracking-tighter">NEURAL_SYNC_ACTIVE</span>
                  </div>
                  <div className="h-10 w-10 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/20">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                {[
                  { label: "COGNITIVE_OVERHEAD", val: "12%", color: "bg-indigo-500" },
                  { label: "THROUGHPUT_EFFICIENCY", val: "94%", color: "bg-blue-500" },
                  { label: "PRIORITY_ALIGNMENT", val: "AUTO", color: "bg-purple-500" }
                ].map((item, i) => (
                  <div key={i} className={`p-6 rounded-2xl border border-white/5 flex items-center justify-between transition-all duration-500 hover:translate-x-2 bg-white/5 hover:border-white/10`}>
                    <div className="flex items-center space-x-4">
                      <div className={`h-8 w-8 rounded-lg ${item.color} shadow-lg flex items-center justify-center text-[10px] font-black`}>
                        {i + 1}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black tracking-widest text-slate-500">{item.label}</span>
                        <div className={`h-1.5 w-32 bg-white/10 rounded-full mt-2 relative overflow-hidden`}>
                          <div className={`absolute left-0 top-0 h-full ${item.color} rounded-full`} style={{ width: item.val === "AUTO" ? '100%' : item.val }}></div>
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-black font-mono text-white/40">{item.val}</span>
                  </div>
                ))}
              </div>

              {/* Decorative gradient overlay */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/20 blur-3xl rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative vertical line */}
      <div className="fixed right-10 top-1/2 -translate-y-1/2 h-64 w-[1px] bg-white/10 hidden xl:flex flex-col items-center justify-between py-4">
        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
        <div className="text-[10px] rotate-90 uppercase tracking-[0.4em] font-black text-white/20 whitespace-nowrap">Protocol Phase II</div>
      </div>
    </main>
  );
}
