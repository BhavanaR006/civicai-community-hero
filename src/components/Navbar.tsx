import React, { useState } from "react";
import { Shield, Award, User, LogIn, ChevronDown } from "lucide-react";
import { motion } from "motion/react";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: { name: string; email: string };
  setCurrentUser: (user: { name: string; email: string }) => void;
  userHeroScore: number;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  currentUser,
  setCurrentUser,
  userHeroScore,
}: NavbarProps) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tempName, setTempName] = useState(currentUser.name);
  const [tempEmail, setTempEmail] = useState(currentUser.email);

  const tabs = [
    { id: "report", label: "Report Issue" },
    { id: "tracker", label: "Issue Tracker" },
    { id: "dashboard", label: "Impact Dashboard" },
    { id: "leaderboard", label: "Leaderboard" },
  ];

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim() && tempEmail.trim()) {
      setCurrentUser({ name: tempName, email: tempEmail });
      setShowProfileModal(false);
    }
  };

  // Determine user rank based on score
  const getRank = (score: number) => {
    if (score >= 150) return { name: "Guardian Hero", color: "text-blue-700 bg-blue-50 border-blue-200" };
    if (score >= 80) return { name: "Civic Champion", color: "text-orange-700 bg-orange-50 border-orange-200" };
    if (score >= 30) return { name: "Local Vigilant", color: "text-slate-800 bg-slate-100 border-slate-300" };
    return { name: "Active Citizen", color: "text-slate-600 bg-slate-50 border-slate-200" };
  };

  const rank = getRank(userHeroScore);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo - Geometric balance style */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("report")}>
          <div className="flex h-10 w-10 items-center justify-center rounded-none bg-blue-600 text-white font-bold text-xl shadow-none">
            C
          </div>
          <div>
            <span className="text-lg font-black tracking-tight text-slate-900 uppercase">CivicAI</span>
            <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Community Oversight</span>
          </div>
        </div>

        {/* Desktop Navigation - Flat Geometric style */}
        <nav className="hidden md:flex items-center h-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative h-16 px-5 py-2 text-xs font-black uppercase tracking-wider transition-all duration-150 border-b-4 rounded-none ${
                activeTab === tab.id
                  ? "text-blue-700 border-blue-600 bg-slate-50/70"
                  : "text-slate-500 border-transparent hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* User Identity & Stats */}
        <div className="flex items-center gap-3">
          <div 
            onClick={() => {
              setTempName(currentUser.name);
              setTempEmail(currentUser.email);
              setShowProfileModal(true);
            }}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-none border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-all duration-150"
          >
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-900 flex items-center justify-end gap-1 uppercase tracking-tight">
                {currentUser.name}
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="text-[10px] text-slate-500 font-mono leading-none mt-0.5">{currentUser.email}</div>
            </div>

            {/* Score Badge */}
            <div className="flex items-center gap-1.5 bg-slate-900 text-white border border-slate-800 px-3 py-1 rounded-none shadow-sm">
              <Award className="h-3.5 w-3.5 text-amber-400 fill-amber-400/20" />
              <span className="text-xs font-black font-mono tracking-tight">{userHeroScore}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 bg-white">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 text-center py-3 text-[10px] font-black uppercase tracking-widest border-b-2 rounded-none transition-colors duration-150 ${
              activeTab === tab.id
                ? "text-blue-700 border-blue-600 bg-slate-50"
                : "text-slate-500 border-transparent hover:text-slate-950"
            }`}
          >
            {tab.label.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Profile Setup Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md overflow-hidden rounded-none border border-slate-200 bg-white shadow-2xl"
          >
            <div className="bg-slate-900 px-6 py-5 text-white rounded-none border-b border-slate-800 relative">
              <div className="absolute top-0 left-0 h-1.5 w-full bg-blue-600"></div>
              <div className="flex items-center gap-2.5 mt-1">
                <User className="h-5.5 w-5.5 stroke-[2] text-blue-400" />
                <h3 className="text-sm font-black uppercase tracking-widest">Reporter Profile Configuration</h3>
              </div>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed font-normal">
                Set your name and email to submit civic issues, track your Hero Score, and rise on the community leaderboard.
              </p>
            </div>

            <form onSubmit={handleProfileSave} className="p-6 space-y-5 bg-white">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="e.g. Ravindra Bhavana"
                  className="w-full rounded-none border border-slate-200 px-3.5 py-2 text-xs font-semibold focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={tempEmail}
                  onChange={(e) => setTempEmail(e.target.value)}
                  placeholder="e.g. user@example.com"
                  className="w-full rounded-none border border-slate-200 px-3.5 py-2 text-xs font-semibold focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition-colors font-mono"
                />
              </div>

              {/* Current Level Info */}
              <div className="rounded-none border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
                <div>
                  <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Current Civic Rank</span>
                  <span className={`inline-block mt-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-none border ${rank.color}`}>
                    🛡️ {rank.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Total Points</span>
                  <span className="block mt-0.5 text-base font-black font-mono text-slate-900">{userHeroScore} PTS</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 rounded-none border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-widest hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-none bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest transition-colors"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Save Identity
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </header>
  );
}
