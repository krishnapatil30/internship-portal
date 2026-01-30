"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";// Updated to use the factory function

export default function SignupPage() {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("intern"); 
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false); // New state for success message

  const theme = {
    admin: {
      button: "bg-purple-600 shadow-purple-200",
      text: "text-purple-600",
      ring: "focus:ring-purple-500",
      bg: "bg-purple-200"
    },
    intern: {
      button: "bg-indigo-600 shadow-indigo-200",
      text: "text-indigo-600",
      ring: "focus:ring-indigo-500",
      bg: "bg-indigo-100"
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    // This URL will be used by the email link to send users to the right dashboard
    const redirectPath = "/login";
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { 
          full_name: name,
          role: role 
        },
        // We pass the path so Supabase knows where to send them after confirmation
        emailRedirectTo: `${baseUrl}/auth/callback?next=${redirectPath}` 
      },
    });

    if (signUpError) {
      alert(signUpError.message);
      setLoading(false);
      return;
    }

    if (signUpData.user) {
      setIsSent(true); // Switch UI to show success state
      setLoading(false);
      // Optional: Redirect to login after a few seconds
      setTimeout(() => router.push("/login"), 5000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFDFF] p-6 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-60">
        <div className={`absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-[120px] transition-all duration-700 ${theme[role].bg}`}></div>
        <div className={`absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-[120px] transition-all duration-700 ${role === 'admin' ? 'bg-indigo-100' : 'bg-purple-200'}`}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest mb-8 group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back
        </Link>

        <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-10 md:p-12">
          {isSent ? (
            // SUCCESS STATE
            <div className="text-center py-10 animate-in fade-in zoom-in">
              <div className="text-5xl mb-6">📧</div>
              <h2 className="text-2xl font-black text-slate-900 mb-4">Check your Inbox</h2>
              <p className="text-slate-500 font-medium text-sm leading-relaxed">
                We've sent a verification link to <span className="text-slate-900 font-bold">{email}</span>. 
                Please click it to activate your {role} account.
              </p>
              <button 
                onClick={() => setIsSent(false)}
                className="mt-8 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                ← Use a different email
              </button>
            </div>
          ) : (
            // FORM STATE
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  Create <span className={theme[role].text}>Account</span>
                </h1>
                <p className="text-slate-400 font-medium mt-2 text-sm">Join as an {role}</p>
              </div>

              <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-8">
                <button 
                  type="button"
                  onClick={() => setRole("intern")} 
                  className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === "intern" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400"}`}
                >
                  Intern
                </button>
                <button 
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === "admin" ? "bg-white text-purple-600 shadow-sm" : "text-slate-400"}`}
                >
                  Admin
                </button>
              </div>

              <form className="space-y-5" onSubmit={handleSignup}>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                  <input
                    type="text" required placeholder="John Doe" value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 transition-all ${theme[role].ring}`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                  <input
                    type="email" required placeholder="hello@company.com" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 transition-all ${theme[role].ring}`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</label>
                  <input
                    type="password" required placeholder="••••••••" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 transition-all ${theme[role].ring}`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full min-h-[60px] text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center ${theme[role].button}`}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Sending...
                    </span>
                  ) : `Join as ${role} →`}
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-slate-50 text-center text-xs font-bold text-slate-400">
                Already a member? <Link href="/login" className="text-slate-900 hover:underline ml-1">Sign In</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}