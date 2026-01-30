"use client";



import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { supabase } from "@/lib/supabaseClient";

import Link from "next/link";



export default function Dashboard() {

  const router = useRouter();

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [applications, setApplications] = useState([]);



  useEffect(() => {

    const initCheck = async () => {

      const { data: { session } } = await supabase.auth.getSession();

      if (session) {

        setUser(session.user);

        fetchMyApplications(session.user.id);

        setLoading(false);

      } else {

        router.push("/login");

      }

    };

    initCheck();

  }, [router]);



  // Find this function in your admin.jsx (Dashboard) and update the query:

const fetchMyApplications = async (userId) => {

  const { data, error } = await supabase

    .from("applications")

    .select(`

      id,

      status,

      internship_id,

      internships ( title, company_name )

    `)

    .eq("user_id", userId); // Changed from student_id to user_id

 

  if (!error) setApplications(data || []);

  else console.error(error);

};

   



  if (loading) return (

    <div className="min-h-screen flex items-center justify-center bg-slate-50">

      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>

    </div>

  );



  const acceptedApp = applications.find(app => app.status === 'accepted');



  return (

    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-indigo-100">

      <div className="h-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500"></div>



      <div className="max-w-7xl mx-auto p-6 md:p-10">

       

        {/* --- HEADER --- */}

        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">

          <div className="space-y-1">

            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">

              Intern <span className="text-indigo-600">Hub</span>

            </h1>

            <p className="text-slate-500 font-medium">

              Welcome back, <span className="text-slate-800">{user?.email}</span> 👋

            </p>

          </div>



          <div className="flex items-center gap-4">

  <Link

    href="/dashboard/profile"

    className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"

  >

    👤 Setup My Profile

  </Link>

 

  <button

    onClick={async () => {

      await supabase.auth.signOut();

      router.push("/login");

    }}

    className="bg-white border border-slate-200 text-slate-400 px-6 py-2.5 rounded-xl font-semibold hover:text-rose-600 hover:border-rose-100 transition-all"

  >

    Logout

  </button>

</div>

        </header>



        {/* --- SUCCESS BANNER --- */}

        {acceptedApp && (

          <div className="mb-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-emerald-200/50 flex justify-between items-center relative overflow-hidden">

            <div className="relative z-10">

              <span className="bg-white/20 backdrop-blur-md px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4 inline-block">Offer Received! 🎉</span>

              <h2 className="text-4xl font-black mb-2">You're Hired!</h2>

              <p className="text-emerald-50 text-lg max-w-md opacity-90">

                Congratulations! Your application for <strong>{acceptedApp.internships?.title}</strong> at <strong>{acceptedApp.internships?.company_name}</strong> has been approved.

              </p>

            </div>

            <div className="hidden md:block text-9xl opacity-10 absolute -right-4 -bottom-8 rotate-12">🚀</div>

          </div>

        )}



        {/* --- STATS SECTION --- */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">

          <StatCard title="Applied Jobs" value={applications.length} icon="📂" color="bg-blue-500" />

          <StatCard title="Interviews" value={applications.filter(a => a.status === 'accepted').length} icon="🤝" color="bg-emerald-500" />

          <StatCard title="Waitlist" value={applications.filter(a => a.status === 'pending').length} icon="⏳" color="bg-amber-500" />

        </div>



        {/* --- MY APPLICATIONS LIST --- */}

        <div className="space-y-6">

          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">

            <span className="w-2 h-8 bg-indigo-600 rounded-full"></span>

            My Application Status

          </h2>

         

          <div className="grid gap-4">

            {applications.length > 0 ? (

              applications.map((app) => (

                <div key={app.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:border-indigo-200 transition-all gap-4">

                  <div>

                    <h4 className="font-bold text-slate-900 text-xl">{app.internships?.title}</h4>

                    <p className="text-slate-500 font-medium">{app.internships?.company_name}</p>

                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto">

                    <span className={`flex-1 md:flex-none text-center px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${

                      app.status === 'accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :

                      app.status === 'rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :

                      'bg-slate-50 text-slate-400 border-slate-100'

                    }`}>

                      {app.status}

                    </span>

                    <Link href={`/jobs/${app.internship_id}`} className="p-2 hover:bg-slate-50 rounded-lg transition-colors">

                      <span className="grayscale opacity-50">👁️</span>

                    </Link>

                  </div>

                </div>

              ))

            ) : (

              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] py-16 text-center">

                <p className="text-slate-400 font-bold text-lg mb-4">You haven't applied to any jobs yet.</p>

                <Link href="/jobs" className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">

                  Find Your First Internship

                </Link>

              </div>

            )}

          </div>

        </div>



        {/* --- EXPLORE CARD --- */}

        <div className="mt-16 bg-slate-900 rounded-[3rem] p-10 md:p-16 overflow-hidden relative shadow-2xl">

            <div className="relative z-10">

               <h3 className="text-4xl font-black text-white mb-4 tracking-tight">Expand your horizons.</h3>

               <p className="text-slate-400 text-xl mb-10 max-w-lg">New internships are posted every day. Don't miss out on your dream role.</p>

               <Link href="/jobs" className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-black text-lg hover:shadow-2xl hover:-translate-y-1 transition-all inline-block">

                 Explore Jobs 🚀

               </Link>

            </div>

            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full -mr-32 -mt-32 blur-3xl"></div>

        </div>

      </div>

    </div>

  );

}



function StatCard({ title, value, icon, color }) {

  return (

    <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 flex items-center gap-6 hover:translate-y-[-4px] transition-all duration-300">

      <div className={`${color} w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-indigo-100/20`}>

        {icon}

      </div>

      <div>

        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{title}</p>

        <h2 className="text-4xl font-black text-slate-900">{value}</h2>

      </div>

    </div>

  );

}