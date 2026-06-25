import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import IssueReportPage from "./components/IssueReportPage";
import IssueTrackerPage from "./components/IssueTrackerPage";
import ImpactDashboardPage from "./components/ImpactDashboardPage";
import GamificationPage from "./components/GamificationPage";
import { Issue, LeaderboardEntry, DashboardStats } from "./types";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("report");
  
  // Local identity state: loaded from localStorage if present
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string }>(() => {
    const saved = localStorage.getItem("civic_ai_identity");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return { name: "Ravindra Bhavana", email: "ravibhavana33@gmail.com" };
  });

  // Persist identity changes
  useEffect(() => {
    localStorage.setItem("civic_ai_identity", JSON.stringify(currentUser));
    // Re-fetch everything when user logs in/changes identity so their rank highlights
    fetchData();
  }, [currentUser]);

  // Data States
  const [issues, setIssues] = useState<Issue[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [issuesRes, leaderboardRes, statsRes] = await Promise.all([
        fetch("/api/issues"),
        fetch("/api/leaderboard"),
        fetch("/api/dashboard/stats")
      ]);

      const [issuesData, leaderboardData, statsData] = await Promise.all([
        issuesRes.json(),
        leaderboardRes.json(),
        statsRes.json()
      ]);

      setIssues(issuesData);
      setLeaderboard(leaderboardData);
      setStats(statsData);
    } catch (err) {
      console.error("Failed to load civic data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute dynamic hero score for current user
  const me = leaderboard.find((u) => u.email === currentUser.email);
  const userHeroScore = me ? me.hero_score : 0;

  // Tab change triggers tab coordinate indicator click for issue tracker button
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col justify-between">
      <div>
        {/* Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          userHeroScore={userHeroScore}
        />

        {/* Hidden anchor button for programmatic tab redirects */}
        <button
          id="tracker-tab-trigger"
          className="hidden"
          onClick={() => setActiveTab("tracker")}
        />

        {/* Content View with Animation Transitions */}
        <main className="pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "report" && (
                <IssueReportPage
                  currentUser={currentUser}
                  onIssueReported={fetchData}
                />
              )}

              {activeTab === "tracker" && (
                <IssueTrackerPage
                  currentUser={currentUser}
                  issues={issues}
                  loading={loading}
                  onRefresh={fetchData}
                  onVoteSuccess={fetchData}
                />
              )}

              {activeTab === "dashboard" && (
                <ImpactDashboardPage
                  stats={stats}
                  loading={loading}
                />
              )}

              {activeTab === "leaderboard" && (
                <GamificationPage
                  currentUser={currentUser}
                  leaderboard={leaderboard}
                  loading={loading}
                  userHeroScore={userHeroScore}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400 font-medium">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-bold text-slate-600">CivicAI — Community Hero Platform</span>
          <span>
            Powered by Google Gemini 2.5 Flash · Built with React, Express, Tailwind CSS, Recharts · Deployed on Google Cloud Run
          </span>
        </div>
        <div className="mt-2 text-[10px] text-slate-300">
          © 2026 CivicAI. Empowering neighborhood leaders through AI-powered civic diagnostics.
        </div>
      </footer>
    </div>
  );
}
