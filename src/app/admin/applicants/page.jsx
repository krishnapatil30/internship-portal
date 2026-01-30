"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function ApplicantsPage() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => { fetchApplicants(); }, []);

  const fetchApplicants = async () => {
  setLoading(true);
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) return;

    const { data, error } = await supabase
      .from("applications")
      .select(`
        id, 
        status, 
        created_at, 
        internship_id,
        internships ( title, admin_id ),
        profiles ( full_name, resume_url, email )
      `) // Removed "message" from here
      .eq("internships.admin_id", session.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Fetch Error:", error.message);
    } else {
      setApplicants(data || []);
    }
  } catch (err) {
    console.error("Unexpected error:", err);
  } finally {
    setLoading(false);
  }
};

  const updateStatus = async (id, newStatus) => {
    const { error } = await supabase.from("applications").update({ status: newStatus }).eq("id", id);
    if (!error) {
      setApplicants(prev => prev.map(app => app.id === id ? { ...app, status: newStatus } : app));
    }
  };

  const displayList = applicants.filter(app => {
    if (activeTab === "pending") return app.status === "pending";
    if (activeTab === "approved") return app.status === "accepted";
    if (activeTab === "rejected") return app.status === "rejected";
    return true;
  });

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-indigo-600 font-black tracking-widest text-[10px] uppercase">Retrieving Talent Data...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              Talent <span className="text-indigo-600">Pipeline.</span>
            </h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">
              Active Selection / {displayList.length} filtered results
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
              {["pending", "approved", "rejected"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" 
                    : "text-slate-400 hover:text-indigo-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <Link href="/admin/dashboard" className="h-12 px-6 flex items-center justify-center bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-all shadow-sm">
              Close
            </Link>
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Candidate</th>
                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Target Role</th>
                <th className="p-8 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayList.map((app) => (
                <React.Fragment key={app.id}>
                  {/* Main Row */}
                  <tr 
                    className={`group transition-all cursor-pointer ${expandedId === app.id ? "bg-indigo-50/30" : "hover:bg-slate-50/80"}`}
                    onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}
                  >
                    <td className="p-8">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-sm group-hover:bg-indigo-600 transition-colors">
                          {app.profiles?.full_name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-base">{app.profiles?.full_name || "Unknown User"}</p>
                          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                            {expandedId === app.id ? "Click to collapse ↑" : "View Details →"}
                          </p>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-8">
                      <span className="inline-block px-4 py-1.5 bg-white border border-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-tight shadow-sm">
                        {app.internships?.title}
                      </span>
                    </td>

                    <td className="p-8 text-right">
                      <div className="flex gap-3 justify-end items-center">
                        <a 
                          href={app.profiles?.resume_url} 
                          target="_blank" 
                          onClick={(e) => e.stopPropagation()}
                          className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all"
                        >
                          Resume
                        </a>
                        {app.status === "pending" && (
                          <div className="flex gap-2">
                            <button onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "accepted"); }} className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all">✓</button>
                            <button onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "rejected"); }} className="h-10 w-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">✕</button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Detail Row */}
                  {expandedId === app.id && (
                    <tr className="bg-indigo-50/20 border-l-4 border-indigo-500 animate-in slide-in-from-top-2 duration-200">
                      <td colSpan="3" className="p-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                          <div>
                            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-3">Professional Statement</p>
                            <p className="text-sm text-slate-600 leading-relaxed font-medium bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm">
                              {app.message ? `"${app.message}"` : "No cover message provided by the candidate."}
                            </p>
                          </div>
                          <div className="space-y-6">
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Contact Channel</p>
                              <p className="text-sm font-black text-slate-800">{app.profiles?.email}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Submission Date</p>
                              <p className="text-sm font-black text-slate-800">{new Date(app.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                            <div className="pt-4 border-t border-indigo-100">
                               <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">Revert Status</p>
                               <div className="flex gap-3">
                                 <button onClick={() => updateStatus(app.id, "accepted")} className="px-6 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-100">Approve Candidate</button>
                                 <button onClick={() => updateStatus(app.id, "rejected")} className="px-6 py-2 bg-white border border-rose-200 text-rose-500 rounded-xl text-[10px] font-black uppercase tracking-widest">Reject</button>
                               </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          
          {displayList.length === 0 && (
            <div className="p-32 text-center">
              <span className="text-5xl block mb-6 grayscale opacity-30">📂</span>
              <p className="text-slate-400 font-black uppercase text-xs tracking-[0.4em]">
                Pipeline clear in {activeTab}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}