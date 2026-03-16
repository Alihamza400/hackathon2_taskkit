"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth-client";

export default function AuthPage() {
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (isLogin) {
                const { data, error } = await signIn.email({ email, password });
                if (error) {
                    console.error("Login Error:", error);
                    throw new Error(error.message);
                }
                router.push("/dashboard");
            } else {
                const { data, error } = await signUp.email({ email, password, name: name || "Agent" });
                if (error) {
                    console.error("Signup Error:", error);
                    throw new Error(error.message);
                }
                router.push("/dashboard");
            }
        } catch (err: any) {
            console.error("Catch Error:", err);
            setError(err.message || "Authentication failed. Protocol aborted.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6 overflow-hidden relative">
            {/* Background mesh */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[130px] rounded-full"></div>
                <div className="absolute bottom-[20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[130px] rounded-full"></div>
            </div>

            <div className="max-w-6xl w-full grid lg:grid-cols-2 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden min-h-[700px]">

                {/* Visual Side */}
                <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-indigo-600/20 to-blue-600/10 relative overflow-hidden">
                    <div className="relative space-y-6">
                        <Link href="/" className="flex items-center space-x-3 mb-12">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <span className="font-bold text-sm italic uppercase">T</span>
                            </div>
                            <span className="text-xl font-black italic uppercase tracking-tighter uppercase">TaskKit</span>
                        </Link>

                        <h2 className="text-6xl font-black tracking-tight leading-[0.95] italic">
                            {isLogin ? "WELCOME BACK TO THE VORTEX." : "JOIN THE NEW ORDER."}
                        </h2>
                        <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-sm">
                            Authenticating with TaskKit connects you to a high-frequency workspace designed for elite contributors.
                        </p>
                    </div>

                    <div className="pt-10 flex flex-col space-y-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#020617] bg-white/10 backdrop-blur-md"></div>
                            ))}
                        </div>
                        <p className="text-xs font-black uppercase tracking-widest text-indigo-400">Join 10,000+ power users</p>
                    </div>

                    {/* Abstract vector shape */}
                    <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 border border-white/5 rounded-full"></div>
                    <div className="absolute bottom-[-5%] right-[-5%] w-48 h-48 border border-white/10 rounded-full"></div>
                </div>

                {/* Auth Side */}
                <div className="p-12 lg:p-20 flex flex-col justify-center space-y-10 z-10">
                    <div className="space-y-4">
                        <h3 className="text-3xl font-black tracking-tighter uppercase italic">
                            {isLogin ? "Authenticate" : "Register"}
                        </h3>
                        <p className="text-slate-400 font-medium">
                            Ready to transcend the ordinary?
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Full Identity</label>
                                <input
                                    type="text"
                                    placeholder="Agent Zero"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:bg-white/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/50"
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Neural Address (Email)</label>
                            <input
                                type="email"
                                placeholder="protocol@taskkit.ai"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:bg-white/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/50"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Access Code (Password)</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:bg-white/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 font-mono focus:ring-2 focus:ring-indigo-500/50"
                                required
                            />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm px-4 py-3 rounded-xl font-medium">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center items-center py-5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 rounded-2xl font-black text-lg transition-all shadow-2xl shadow-indigo-500/30 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                isLogin ? "INITIALIZE" : "CREATE ACCOUNT"
                            )}
                        </button>
                    </form>

                    <div className="pt-6 text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError("");
                            }}
                            type="button"
                            className="text-slate-500 hover:text-white transition-colors uppercase text-xs font-black tracking-widest"
                        >
                            {isLogin ? "Request New Account" : "Return to Authenticate"}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
