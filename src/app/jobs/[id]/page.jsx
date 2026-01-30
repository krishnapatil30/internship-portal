"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function JobDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState(""); // NEW: State for the personal pitch
  const [hasApplied, setHasApplied] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function initializePage() {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      const { data: jobData } = await supabase.from("internships").select("*").eq("id", id).single();
      if (jobData) {
        setJob(jobData);
        if (session?.user) {
          const { data } = await supabase.from("applications").select("id").eq("internship_id", id).eq("user_id", session.user.id).maybeSingle();
          if (data) setHasApplied(true);
        }
      }
      setLoading(false);
    }
    initializePage();
  }, [id]);

  const handleApply = async () => {
    if (!user) return router.push("/login");
    if (!file) return alert("Please select a resume PDF first!");
    
    setApplying(true);
    try {
      // 1. Upload Resume to Supabase Storage
      const fileName = `${user.id}-${Date.now()}.pdf`;
      const { error: upErr } = await supabase.storage.from('resumes').upload(fileName, file);
      if (upErr) throw upErr;
      
      const { data: { publicUrl } } = supabase.storage.from('resumes').getPublicUrl(fileName);

      // 2. Insert Application with the NEW message field
      const { error } = await supabase.from("applications").insert([{
        internship_id: id, 
        user_id: user.id, 
        admin_id: job.admin_id, 
        resume_url: publicUrl, 
        message: message, // <--- Sending the pitch to the DB
        status: "pending"
      }]);

      if (error) throw error;
      setHasApplied(true);
      alert("Application sent! 🚀");
    } catch (err) { 
      alert(err.message); 
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black animate-pulse text-indigo-600 tracking-[0.3em]">INITIALIZING APPLICATION...</div>;
  if (!job) return <div className="p-10 text-center"><h1 className="text-2xl font-black mb-4">Role Not Found</h1><Link href="/jobs" className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold">Return to Feed</Link></div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <nav className="p-6 max-w-6xl mx-auto">
        <Link href="/jobs" className="text-slate-400 hover:text-indigo-600 font-bold flex items-center gap-2 transition-colors">
          ← Back to Opportunities
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-12 pb-24">
        {/* LEFT COLUMN: Job Info */}
        <div className="lg:col-span-2 space-y-10">
          <header>
            <span className="bg-indigo-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase mb-4 inline-block tracking-widest">{job.category}</span>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 leading-[0.9] mb-4 tracking-tighter">{job.title}</h1>
            <p className="text-2xl font-bold text-indigo-600 tracking-tight">{job.company_name}</p>
          </header>

          <div className="flex flex-wrap gap-4">
            <DetailChip icon="📍" label="Location" value={job.location} />
            <DetailChip icon="💰" label="Stipend" value={job.salary || "Competitive"} />
            <DetailChip icon="📅" label="Deadline" value={new Date(job.deadline).toLocaleDateString()} />
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-900 uppercase flex items-center gap-2 tracking-widest">
              Description <div className="h-1 w-12 bg-indigo-600 rounded-full" />
            </h3>
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-sm text-slate-600 text-lg leading-relaxed whitespace-pre-wrap font-medium">
              {job.description}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Application Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-10 bg-slate-900 text-white p-8 md:p-10 rounded-[3rem] shadow-2xl shadow-indigo-200/20 border border-slate-800">
            <div className="bg-white/5 p-5 rounded-2xl mb-8 border border-white/10 backdrop-blur-sm">
              <p className="text-[10px] font-black uppercase text-indigo-400 mb-1 tracking-widest text-center">Priority Application Window</p>
              <p className="text-xl font-bold text-center">Closes {new Date(job.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>
            </div>
            
            <h3 className="text-2xl font-black mb-6 tracking-tight">Apply to Position</h3>
            
            <div className="space-y-6">
              {!hasApplied ? (
                <>
                  {/* Message Input */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Personal Pitch</label>
                    <textarea 
                      placeholder="Tell the recruiter why you're the perfect fit..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none transition-all placeholder:text-slate-600"
                    />
                  </div>

                  {/* Resume Upload */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Resume (PDF)</label>
                    <div className="relative group border-2 border-dashed border-slate-700 hover:border-indigo-500 p-6 rounded-2xl text-center transition-all bg-slate-800/30">
                      <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                      <span className="text-2xl block mb-2">{file ? "✅" : "📄"}</span>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest truncate px-2">
                        {file ? file.name : "Drop PDF or Click to Browse"}
                      </p>
                    </div>
                  </div>

                  <button 
                    onClick={handleApply} 
                    disabled={applying} 
                    className="w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] bg-indigo-600 hover:bg-white hover:text-slate-900 transition-all shadow-xl shadow-indigo-900/40 disabled:opacity-50"
                  >
                    {applying ? "Processing..." : "Submit Application 🚀"}
                  </button>
                </>
              ) : (
                <div className="py-10 text-center space-y-4">
                   <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center text-3xl mx-auto">✓</div>
                   <p className="text-emerald-400 font-black uppercase text-xs tracking-widest">Application Locked In</p>
                   <p className="text-slate-400 text-sm font-medium">The recruiter has been notified. Check your dashboard for updates.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailChip({ icon, label, value }) {
  return (
    <div className="bg-white border border-slate-100 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
      <span className="text-xl">{icon}</span>
      <div>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-sm font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}