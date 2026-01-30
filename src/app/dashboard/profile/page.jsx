"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const [profile, setProfile] = useState({ full_name: "", bio: "", skills: "", resume_url: "" });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/login");

    const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
    if (data) {
      setProfile(data); // Pre-fills form with previous data
    }
    setLoading(false);
  };

  const handleRemoveResume = () => {
    // Clear the resume URL in state so the file input shows up again
    setProfile({ ...profile, resume_url: "" });
    setFile(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      let finalUrl = profile.resume_url;

      // 1. Handle File Upload (If user picked a new one or replaced an old one)
      if (file) {
        // Use a unique name to avoid cache issues while keeping it mapped to user
        const fileExt = file.name.split('.').pop();
        const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;
        
        const { error: upError } = await supabase.storage
          .from('resumes')
          .upload(fileName, file, { upsert: true });

        if (upError) throw upError;

        const { data: { publicUrl } } = supabase.storage
          .from('resumes')
          .getPublicUrl(fileName);
          
        finalUrl = publicUrl;
      }

      // 2. Save Data (Using .toISOString() to fix the Schema Cache date error)
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: session.user.id,
          full_name: profile.full_name,
          bio: profile.bio,
          skills: profile.skills,
          resume_url: finalUrl,
          updated_at: new Date().toISOString() 
        });

      if (error) throw error;
      
      alert("Profile updated successfully! ✨");
      fetchProfile(); // Refresh to show the latest state
    } catch (err) {
      console.error("Save Error:", err);
      alert("Error: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-20 text-center font-bold text-indigo-600 animate-pulse">Loading Your Data...</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
        <h1 className="text-3xl font-black mb-8">Edit Your <span className="text-indigo-600">Profile</span></h1>
        
        <div className="space-y-6">
          {/* Full Name */}
          <div>
            <label className="text-xs font-black uppercase text-slate-400 ml-1">Full Name</label>
            <input 
              className="w-full p-4 rounded-2xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 transition-all"
              value={profile.full_name || ""} 
              onChange={(e) => setProfile({...profile, full_name: e.target.value})}
              placeholder="e.g. Mayur"
            />
          </div>

          {/* Resume Management */}
          <div className="p-6 bg-indigo-50 rounded-2xl border-2 border-dashed border-indigo-200">
            <label className="text-xs font-black uppercase text-indigo-400">Resume (PDF)</label>
            
            {profile.resume_url ? (
              <div className="mt-2 flex items-center justify-between bg-white p-3 rounded-xl border border-indigo-100">
                <span className="text-sm font-bold text-slate-600 truncate mr-4">📄 Current Resume Saved</span>
                <button 
                  onClick={handleRemoveResume}
                  className="text-xs font-black text-rose-500 bg-rose-50 px-3 py-1.5 rounded-lg hover:bg-rose-100 transition-all"
                >
                  REMOVE & CHANGE
                </button>
              </div>
            ) : (
              <input 
                type="file" 
                accept=".pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="block mt-2 text-sm text-slate-500 cursor-pointer"
              />
            )}
          </div>

          {/* Skills */}
          <div>
            <label className="text-xs font-black uppercase text-slate-400 ml-1">Skills</label>
            <input 
              className="w-full p-4 rounded-2xl border border-slate-200 mt-1 outline-none focus:border-indigo-500 transition-all"
              value={profile.skills || ""} 
              onChange={(e) => setProfile({...profile, skills: e.target.value})}
              placeholder="e.g. React, Node.js, Design"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="text-xs font-black uppercase text-slate-400 ml-1">Bio</label>
            <textarea 
              className="w-full p-4 rounded-2xl border border-slate-200 mt-1 h-32 resize-none outline-none focus:border-indigo-500 transition-all"
              value={profile.bio || ""}
              onChange={(e) => setProfile({...profile, bio: e.target.value})}
              placeholder="Tell us a bit about yourself..."
            />
          </div>

          <button 
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-100 transition-all disabled:opacity-50"
          >
            {saving ? "Saving Changes..." : "Save Profile Details"}
          </button>

          <div className="text-center mt-4">
            <Link href="/dashboard" className="text-slate-400 text-sm font-bold hover:text-indigo-600">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}