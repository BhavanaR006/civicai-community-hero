import React, { useState, useEffect } from "react";
import { Filter, ThumbsUp, Check, BadgeAlert, MapPin, Calendar, CheckSquare, Edit3, ArrowUpDown, RefreshCw, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Issue } from "../types";

interface IssueTrackerPageProps {
  currentUser: { name: string; email: string };
  issues: Issue[];
  loading: boolean;
  onRefresh: () => void;
  onVoteSuccess: () => void;
}

export default function IssueTrackerPage({
  currentUser,
  issues,
  loading,
  onRefresh,
  onVoteSuccess,
}: IssueTrackerPageProps) {
  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"newest" | "votes">("newest");

  // Local card state
  const [expandedIssueId, setExpandedIssueId] = useState<number | null>(null);
  const [actioningIssueId, setActioningIssueId] = useState<number | null>(null);
  const [activeStatusMenuId, setActiveStatusMenuId] = useState<number | null>(null);

  // Resolution Success Celebration state
  const [showResolvedToast, setShowResolvedToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const categories = ["All", "Road", "Water", "Electricity", "Waste", "Other"];
  const severities = ["All", "Low", "Medium", "High", "Critical"];

  const handleUpvote = async (issueId: number) => {
    setActioningIssueId(issueId);
    try {
      const response = await fetch(`/api/issues/${issueId}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: currentUser.email,
          user_name: currentUser.name,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Failed to submit verification/upvote.");
        return;
      }

      onVoteSuccess(); // Trigger App parent state refresh to update scores & list
    } catch (err) {
      console.error("Error upvoting issue:", err);
    } finally {
      setActioningIssueId(null);
    }
  };

  const handleStatusUpdate = async (issueId: number, status: string) => {
    setActioningIssueId(issueId);
    setActiveStatusMenuId(null);
    try {
      const response = await fetch(`/api/issues/${issueId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Failed to update status.");
        return;
      }

      if (status === "Resolved") {
        setToastMessage(`Issue #${issueId} successfully marked as RESOLVED! Original reporter awarded +50 Hero Points!`);
        setShowResolvedToast(true);
        setTimeout(() => setShowResolvedToast(false), 5000);
      }

      onVoteSuccess(); // Refresh list & metrics
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setActioningIssueId(null);
    }
  };

  // Filter & sort logic
  const filteredIssues = issues
    .filter((issue) => {
      const categoryMatch = selectedCategory === "All" || issue.category === selectedCategory;
      const severityMatch = selectedSeverity === "All" || issue.severity === selectedSeverity;
      return categoryMatch && severityMatch;
    })
    .sort((a, b) => {
      if (sortBy === "votes") {
        return b.upvotes - a.upvotes;
      } else {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  // Icon / Style Helpers
  const getCategoryEmoji = (cat: string) => {
    switch (cat) {
      case "Road": return "🚧";
      case "Water": return "💧";
      case "Electricity": return "⚡";
      case "Waste": return "🗑️";
      default: return "📌";
    }
  };

  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case "Critical": return "bg-red-500/15 text-red-700 border-red-200/50";
      case "High": return "bg-orange-500/15 text-orange-700 border-orange-200/50";
      case "Medium": return "bg-amber-500/15 text-amber-700 border-amber-200/50";
      case "Low": return "bg-green-500/15 text-green-700 border-green-200/50";
      default: return "bg-slate-500/15 text-slate-700 border-slate-200/50";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Resolved": return "bg-emerald-500 text-white";
      case "Under Review": return "bg-blue-500 text-white";
      default: return "bg-slate-500 text-white";
    }
  };

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Active Civic Reports</h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
            Review, upvote to verify, or simulate government resolution workflows for reported incidents.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 border border-slate-900 bg-white hover:bg-slate-50 text-slate-900 text-xs font-black uppercase tracking-widest transition-all self-start sm:self-auto rounded-none"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
          Sync Reports
        </button>
      </div>

      {/* Filter and Sort Panels */}
      <div className="mb-6 rounded-none border border-slate-200 bg-white shadow-xl p-6 space-y-5 relative">
        <div className="absolute top-0 left-0 w-1 h-full bg-slate-900"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Category Filter */}
          <div className="flex-1">
            <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">Filter by Category</span>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 rounded-none text-[10px] font-black uppercase tracking-widest border transition-colors ${
                    selectedCategory === cat
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {cat === "All" ? "🏷️ All Categories" : `${getCategoryEmoji(cat)} ${cat}`}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Toggles */}
          <div className="shrink-0">
            <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">Sorting Order</span>
            <div className="flex rounded-none border border-slate-900 p-0.5 bg-slate-50">
              <button
                onClick={() => setSortBy("newest")}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-colors ${
                  sortBy === "newest" ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-850"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Newest First
              </button>
              <button
                onClick={() => setSortBy("votes")}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-colors ${
                  sortBy === "votes" ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-850"
                }`}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                Most Upvotes
              </button>
            </div>
          </div>

        </div>

        {/* Severity Filter Row */}
        <div>
          <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">Filter by Severity</span>
          <div className="flex flex-wrap gap-1.5">
            {severities.map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`px-3 py-2 rounded-none text-[10px] font-black uppercase tracking-widest border transition-colors ${
                  selectedSeverity === sev
                    ? "bg-blue-600 border-blue-650 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {sev === "All" ? "🔴 All Severities" : sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Resolution Toast */}
      <AnimatePresence>
        {showResolvedToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-md rounded-none bg-slate-950 p-5 shadow-2xl border border-blue-500 text-white flex items-center gap-4"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-blue-600 text-white font-bold">
              <Check className="h-5.5 w-5.5 stroke-[2.5]" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Resolution Complete</p>
              <p className="text-xs text-slate-200 mt-1 leading-snug font-medium">{toastMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid Content */}
      {loading && filteredIssues.length === 0 ? (
        <div className="text-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto" />
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-3">Loading active civic cases...</p>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="text-center py-20 rounded-none border border-dashed border-slate-200 bg-white/50">
          <span className="text-3xl">📭</span>
          <h3 className="text-xs font-black text-slate-850 uppercase tracking-wider mt-3">No matching issues found</h3>
          <p className="text-[10px] text-slate-400 mt-1.5 max-w-sm mx-auto uppercase tracking-wide font-semibold">
            Try resetting your filters or file a brand new community case to verify system operation!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIssues.map((issue) => {
            const isExpanded = expandedIssueId === issue.id;
            const isActioning = actioningIssueId === issue.id;
            const isStatusMenuOpen = activeStatusMenuOpen(issue.id);

            return (
              <motion.div
                key={issue.id}
                layout
                id={`issue-card-${issue.id}`}
                className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-lg hover:border-slate-800 hover:shadow-2xl transition-all flex flex-col justify-between relative"
              >
                {/* Visual marker bar to anchor card geometry */}
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-900"></div>

                {/* Card Media Preview */}
                <div className="relative aspect-video bg-slate-50 border-b border-slate-100 mt-1">
                  <img
                    src={issue.image_url}
                    alt={issue.summary}
                    className="h-full w-full object-cover"
                  />
                  {/* Category Stamp floating on image */}
                  <div className="absolute top-3 left-3 flex items-center gap-1 bg-slate-950 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-none border border-slate-800">
                    <span>{getCategoryEmoji(issue.category)}</span>
                    {issue.category}
                  </div>

                  {/* Status Stamp floating on image */}
                  <div className={`absolute top-3 right-3 text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-none border ${
                    issue.status === "Resolved" 
                      ? "bg-blue-600 text-white border-blue-700" 
                      : issue.status === "Under Review" 
                      ? "bg-amber-500 text-white border-amber-600" 
                      : "bg-slate-900 text-white border-slate-850"
                  }`}>
                    {issue.status}
                  </div>
                </div>

                {/* Card Content details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Severity & Verification */}
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <span className={`inline-block px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-none border ${getSeverityStyle(issue.severity)}`}>
                        {issue.severity} Severity
                      </span>

                      {/* Community verification Badge (3+ upvotes) */}
                      {issue.verified === 1 ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-none">
                          <CheckSquare className="h-3 w-3" /> Community Verified
                        </span>
                      ) : (
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                          {3 - issue.upvotes} votes to verify
                        </span>
                      )}
                    </div>

                    {/* Summary heading */}
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight leading-snug hover:text-blue-600 cursor-pointer" onClick={() => toggleExpand(issue.id)}>
                      {issue.summary}
                    </h3>

                    {/* Department tag */}
                    <div className="mt-1.5">
                      <span className="inline-block text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Assigned: <span className="text-blue-700 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded-none">{issue.department}</span>
                      </span>
                    </div>

                    {/* Toggleable Description */}
                    <div className="mt-3.5 border-t border-slate-100 pt-3">
                      {isExpanded ? (
                        <div>
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold whitespace-pre-line">
                            {issue.description}
                          </p>
                          <button
                            onClick={() => toggleExpand(issue.id)}
                            className="text-[10px] text-blue-600 font-black uppercase tracking-widest hover:underline mt-2 flex items-center gap-0.5"
                          >
                            <ChevronUp className="h-3 w-3" /> Hide Details
                          </button>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-slate-500 truncate leading-relaxed font-semibold">
                            {issue.description}
                          </p>
                          <button
                            onClick={() => toggleExpand(issue.id)}
                            className="text-[10px] text-blue-600 font-black uppercase tracking-widest hover:underline mt-2 flex items-center gap-0.5"
                          >
                            <ChevronDown className="h-3 w-3" /> Read Full Case
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Location & Metadata footer inside card */}
                  <div className="mt-4 border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between text-[10px] text-slate-400 font-black uppercase tracking-widest gap-2">
                    <span className="flex items-center gap-1 font-mono text-[9px]">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {issue.latitude && issue.longitude ? (
                        <span>{issue.latitude.toFixed(4)}, {issue.longitude.toFixed(4)}</span>
                      ) : (
                        <span>Generic location</span>
                      )}
                    </span>

                    <span className="flex items-center gap-1 font-mono text-[9px]">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDate(issue.created_at)}
                    </span>
                  </div>
                </div>

                {/* Actions: Upvote & simulated municipal resolution workflow */}
                <div className="border-t border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between gap-3 relative">
                  
                  {/* Upvote/Confirm Button */}
                  <button
                    onClick={() => handleUpvote(issue.id)}
                    disabled={isActioning}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-none border text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer ${
                      issue.verified === 1
                        ? "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                        : "bg-white border-slate-300 hover:border-slate-800 text-slate-700"
                    }`}
                  >
                    <ThumbsUp className={`h-3 w-3 ${isActioning ? "animate-pulse" : ""}`} />
                    <span>{issue.upvotes} Confirmed</span>
                  </button>

                  {/* Simulate Status Change Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => toggleStatusMenu(issue.id)}
                      className="flex items-center gap-1 px-3 py-2 rounded-none border border-slate-300 bg-white hover:bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-700 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3 text-slate-400" />
                      Update Status
                    </button>

                    {isStatusMenuOpen && (
                      <div className="absolute right-0 bottom-full mb-2 z-20 w-44 rounded-none border border-slate-900 bg-white p-1 shadow-2xl">
                        <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400 px-2.5 py-2 border-b border-slate-100">
                          Set Case State
                        </span>
                        {["Reported", "Under Review", "Resolved"].map((statusOption) => (
                          <button
                            key={statusOption}
                            onClick={() => handleStatusUpdate(issue.id, statusOption)}
                            className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest rounded-none flex items-center justify-between transition-colors ${
                              issue.status === statusOption
                                ? "bg-slate-100 text-slate-900"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {statusOption}
                            {issue.status === statusOption && <Check className="h-3.5 w-3.5 text-blue-600" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );

  function toggleExpand(id: number) {
    setExpandedIssueId(expandedIssueId === id ? null : id);
  }

  function toggleStatusMenu(id: number) {
    setActiveStatusMenuId(activeStatusMenuId === id ? null : id);
  }

  function activeStatusMenuOpen(id: number) {
    return activeStatusMenuId === id;
  }
}
