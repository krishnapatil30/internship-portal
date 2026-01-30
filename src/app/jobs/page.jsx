"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function JobFeed() {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchJobs = async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .eq("is_open", true)
        .gte("deadline", today) // Only show jobs where deadline is today or in future
        .order("deadline", { ascending: true }); // Show most urgent first

      if (!error) {
        setJobs(data);
        setFilteredJobs(data);
      }
      setLoading(false);
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    const results = jobs.filter(job =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredJobs(results);
  }, [searchTerm, jobs]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="h-24 w-24 rounded-full border-t-4 border-indigo-600 animate-spin"></div>
      <p className="mt-8 text-slate-400 font-bold tracking-[0.3em] text-[10px] uppercase animate-pulse">Syncing Pipeline</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFF]">
      <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button onClick={() => router.push("/dashboard")} className="group px-5 py-2 rounded-xl hover:bg-slate-50 text-slate-600 font-bold flex items-center gap-2 transition-all">
            <span className="group-hover:-translate-x-1 transition-transform">←</span> Dashboard
          </button>
          <div className="text-xl font-black tracking-tighter text-slate-900">IAMS <span className="text-indigo-600 italic">PORTAL</span></div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 md:p-12">
        <header className="mb-20">
          <div className="inline-flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-full mb-6 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
            <span className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" /> Live Opportunities
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 tracking-tight leading-[0.9]">
            The <span className="text-indigo-600">Internship</span> <br /> Network.
          </h1>
          <div className="relative max-w-2xl bg-white rounded-[1.5rem] border border-slate-200 overflow-hidden px-4 shadow-sm flex items-center">
            <span className="text-xl ml-2">🔍</span>
            <input type="text" placeholder="Search roles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-5 outline-none font-medium text-slate-600" />
          </div>
        </header>

        <div className="grid gap-6">
          {filteredJobs.map((job) => {
            const isClosingSoon = new Date(job.deadline) - new Date() < 259200000; // 3 days
            return (
              <div key={job.id} className="group relative bg-white border border-slate-100 p-8 md:p-10 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-sm hover:shadow-2xl hover:shadow-indigo-100 transition-all">
                {isClosingSoon && (
                  <div className="absolute top-4 right-8 bg-rose-500 text-white text-[8px] font-black px-3 py-1 rounded-full animate-pulse tracking-widest">CLOSING SOON</div>
                )}
                <div className="flex-1 space-y-6">
                  <div className="flex gap-2">
                    <span className="bg-slate-900 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">{job.category}</span>
                    <span className="bg-indigo-50 text-indigo-600 text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">{job.location}</span>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{job.title}</h2>
                    <p className="text-slate-400 font-bold">{job.company_name}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Detail label="Financials" value={job.salary || "TBD"} />
                    <Detail label="Deadline" value={new Date(job.deadline).toLocaleDateString()} />
                  </div>
                </div>
                <Link href={`/jobs/${job.id}`} className="w-full md:w-auto text-center bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100">View Details →</Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{label}</span>
      <span className="text-sm font-bold text-slate-700">{value}</span>
    </div>
  );
}