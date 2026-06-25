import React, { useEffect, useState } from "react";
import { Award, Trophy, Star, ShieldCheck, Flame, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { LeaderboardEntry } from "../types";

interface GamificationPageProps {
  currentUser: { name: string; email: string };
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  userHeroScore: number;
}

export default function GamificationPage({
  currentUser,
  leaderboard,
  loading,
  userHeroScore,
}: GamificationPageProps) {
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest mt-3">Opening Civic Leaderboard...</p>
      </div>
    );
  }

  // Rank Styling Helpers
  const getRankBadgeStyle = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          bg: "bg-amber-100 border-amber-300 text-amber-900",
          symbol: "🥇",
          ring: "border-l-4 border-amber-500",
        };
      case 1:
        return {
          bg: "bg-slate-100 border-slate-300 text-slate-900",
          symbol: "🥈",
          ring: "border-l-4 border-slate-400",
        };
      case 2:
        return {
          bg: "bg-amber-50 border-amber-200 text-amber-800",
          symbol: "🥉",
          ring: "border-l-4 border-amber-300",
        };
      default:
        return {
          bg: "bg-slate-50 border-slate-200 text-slate-700",
          symbol: `#${idx + 1}`,
          ring: "border-l-4 border-slate-300",
        };
    }
  };

  const getRankLevel = (score: number) => {
    if (score >= 150) return { name: "Guardian Hero", color: "text-blue-800 bg-blue-50 border-blue-200" };
    if (score >= 80) return { name: "Civic Champion", color: "text-indigo-800 bg-indigo-50 border-indigo-250" };
    if (score >= 30) return { name: "Local Vigilant", color: "text-amber-800 bg-amber-50 border-amber-200" };
    return { name: "Active Citizen", color: "text-slate-600 bg-slate-100 border-slate-250" };
  };

  const currentRank = getRankLevel(userHeroScore);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2 uppercase">
            <Trophy className="h-6 w-6 text-amber-500" />
            Civic Leaders & Gamification
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Track contribution stats, gain ranks, and climb the public leaderboard as you report and verify local issues.
          </p>
        </div>

        {/* Current User Card */}
        <div className="rounded-none border border-slate-200 bg-slate-900 p-5 text-white shadow-xl flex items-center justify-between min-w-[285px] relative overflow-hidden">
          <div className="absolute top-0 left-0 h-full w-1.5 bg-blue-600"></div>
          <div className="pl-2">
            <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Your Citizen Profile</span>
            <span className="block text-sm font-black mt-1 uppercase tracking-tight">{currentUser.name}</span>
            <span className="inline-block mt-2 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-blue-600/25 border border-blue-500/50 text-blue-300">
              🛡️ {currentRank.name}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Hero Score</span>
            <span className="block text-2xl font-black font-mono text-amber-400 mt-1">{userHeroScore}</span>
            <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Points Earned</span>
          </div>
        </div>
      </div>

      {/* Grid Layout: Leaderboard on Left, Points system info on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Leaderboard Panel */}
        <div className="rounded-none border border-slate-200 bg-white p-6 shadow-xl lg:col-span-2 space-y-5 relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-900"></div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Community Leaderboard</h3>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Top 10 Contributors</span>
          </div>

          <div className="space-y-3">
            {leaderboard.map((user, idx) => {
              const badge = getRankBadgeStyle(idx);
              const rankLvl = getRankLevel(user.hero_score);
              const isMe = user.email === currentUser.email;

              return (
                <div
                  key={user.email}
                  className={`flex items-center justify-between p-4 rounded-none border transition-colors ${
                    isMe
                      ? "bg-blue-50/50 border-blue-600 shadow-sm relative"
                      : "bg-white border-slate-200 hover:border-slate-800"
                  }`}
                >
                  {isMe && <div className="absolute top-0 left-0 w-1 h-full bg-blue-600" />}
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-none font-mono text-xs font-black border ${badge.bg} ${badge.ring}`}>
                      {badge.symbol}
                    </div>

                    {/* Name details */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900 uppercase tracking-tight flex items-center">
                          {user.name}
                          {isMe && (
                            <span className="ml-2 inline-block text-[8px] font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5">
                              You
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-400 font-black uppercase tracking-widest font-mono">
                        <span>📋 {user.reports_count || 0} Reports</span>
                        <span>•</span>
                        <span>🤝 {user.verifications_count || 0} Verifications</span>
                      </div>
                    </div>
                  </div>

                  {/* Level & Points right column */}
                  <div className="text-right">
                    <span className={`inline-block text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-none border ${rankLvl.color}`}>
                      {rankLvl.name}
                    </span>
                    <span className="block text-xs font-black text-slate-800 font-mono mt-1.5">
                      {user.hero_score} PTS
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gamification Points Structure details */}
        <div className="space-y-6">
          
          {/* Rules Panel */}
          <div className="rounded-none border border-slate-200 bg-white p-5 shadow-xl space-y-4 relative">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1 border-b border-slate-100 pb-3">
              <Star className="h-4 w-4 text-amber-500" />
              How to Earn Points
            </h3>

            <div className="space-y-4">
              {/* Rule 1 */}
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-none bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black shrink-0">
                  +10
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-tight text-slate-900">Report an Issue</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-semibold leading-normal">Submit an analyzed ticket with clean photographic proof and GPS data.</p>
                </div>
              </div>

              {/* Rule 2 */}
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-none bg-slate-100 text-slate-800 border border-slate-300 text-[10px] font-black shrink-0">
                  +2
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-tight text-slate-900">Upvote/Verify Incident</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-semibold leading-normal">Voters get rewarded for confirming real neighborhood issues reported by others.</p>
                </div>
              </div>

              {/* Rule 3 */}
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-none bg-indigo-50 text-indigo-750 border border-indigo-200 text-[10px] font-black shrink-0">
                  +5
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-tight text-slate-900">Receive Validation</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-semibold leading-normal">Earn points when other community members verify your reported incidents.</p>
                </div>
              </div>

              {/* Rule 4 */}
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-none bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black shrink-0">
                  +50
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-tight text-slate-900">Get Case Resolved</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-semibold leading-normal">Ultimate civic bounty when your reported ticket is resolved by the government board.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rank Milestones */}
          <div className="rounded-none border border-slate-200 bg-slate-50 p-5 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1 border-b border-slate-200 pb-3">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Citizen Rank Tiers
            </h3>

            <div className="space-y-3.5 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-700">Guardian Hero</span>
                <span className="font-mono text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-none border border-blue-100">150+ PTS</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-700">Civic Champion</span>
                <span className="font-mono text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-none border border-indigo-150">80+ PTS</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-700">Local Vigilant</span>
                <span className="font-mono text-amber-750 bg-amber-50 px-2.5 py-0.5 rounded-none border border-amber-150">30+ PTS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Active Citizen</span>
                <span className="font-mono text-slate-600 bg-slate-200 px-2.5 py-0.5 rounded-none border border-slate-300">0+ PTS</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
