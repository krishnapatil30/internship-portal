"use client";
import { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter, useSearchParams } from "next/navigation";

function PostForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    location: "",
    salary: "",
    description: "",
    requirements: "",
    deadline: "",
    category: "Full-Time", // Added default category
  });

  useEffect(() => {
    const initializeMode = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push("/login");

      const { data: profile } = await supabase.from("profiles").select("role").eq("id", session.user.id).single();
      if (profile?.role !== "admin") return router.push("/dashboard");

      if (editId) {
        const { data: job } = await supabase.from("internships").select("*").eq("id", editId).single();
        if (job) setFormData(job);
      }
      setVerifying(false);
    };
    initializeMode();
  }, [router, editId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Safety check: Deadline cannot be in the past
    if (new Date(formData.deadline) < new Date().setHours(0,0,0,0)) {
      return alert("The deadline cannot be a date in the past.");
    }

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const query = editId 
      ? supabase.from("internships").update(formData).eq("id", editId)
      : supabase.from("internships").insert([{ ...formData, admin_id: user.id, is_open: true }]);

    const { error } = await query;
    if (error) alert("Error: " + error.message);
    else router.push("/admin/dashboard");
    setLoading(false);
  };

  if (verifying) return <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] font-black text-indigo-600 animate-pulse uppercase tracking-[0.3em]">Syncing Portal...</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[400px] h-[400px] bg-indigo-100 rounded-full blur-[100px] opacity-40"></div>
      <div className="max-w-3xl mx-auto relative z-10">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{editId ? "Update" : "Post"} <span className="text-indigo-600">Opportunity.</span></h1>
            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Admin Command Override</p>
          </div>
          <button onClick={() => router.back()} className="h-10 w-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 shadow-sm transition-colors">✕</button>
        </header>
        
        <form onSubmit={handleSubmit} className="bg-white rounded-[3rem] shadow-xl shadow-indigo-100/50 p-10 md:p-14 border border-white space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">Role Title</label>
              <input type="text" value={formData.title} required className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold" onChange={(e) => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">Category</label>
              <select 
                value={formData.category} 
                className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Summer Intake">Summer Intake</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">Company</label>
              <input type="text" value={formData.company_name} required className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold" onChange={(e) => setFormData({...formData, company_name: e.target.value})} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">Location</label>
              <input type="text" value={formData.location} required className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold" onChange={(e) => setFormData({...formData, location: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">Financial Stipend</label>
              <input type="text" placeholder="e.g. $2000/mo" value={formData.salary} className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold" onChange={(e) => setFormData({...formData, salary: e.target.value})} />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-rose-400 tracking-widest block mb-3 ml-1">Deadline Date</label>
              <input type="date" value={formData.deadline} required className="w-full bg-rose-50/30 border-none p-4 rounded-2xl focus:ring-2 focus:ring-rose-500 outline-none font-bold text-rose-700" onChange={(e) => setFormData({...formData, deadline: e.target.value})} />
            </div>
          </div>

          <textarea placeholder="Mission Description..." value={formData.description} required rows="4" className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold resize-none" onChange={(e) => setFormData({...formData, description: e.target.value})} />
          <textarea placeholder="Technical Requirements (Comma separated)..." value={formData.requirements} rows="2" className="w-full bg-slate-50 border-none p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold resize-none" onChange={(e) => setFormData({...formData, requirements: e.target.value})} />

          <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] hover:bg-indigo-600 transition-all shadow-2xl disabled:opacity-50">
            {loading ? "Processing..." : editId ? "Update Posting" : "Deploy Opening"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function PostInternship() {
  return <Suspense><PostForm /></Suspense>;
}