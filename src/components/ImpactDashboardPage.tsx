import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { BarChart3, AlertTriangle, CheckCircle2, MapPin, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { DashboardStats } from "../types";

interface ImpactDashboardProps {
  stats: DashboardStats | null;
  loading: boolean;
}

export default function ImpactDashboardPage({ stats, loading }: ImpactDashboardProps) {
  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest mt-3">Compiling real-time dashboard analytics...</p>
      </div>
    );
  }

  // Formatting Recharts Category Data
  const categoryData = stats.byCategory.map((item) => ({
    name: item.category,
    value: item.count,
  }));

  // Severity color mapping
  const SEVERITY_COLORS: { [key: string]: string } = {
    Critical: "#dc2626", // Red 600
    High: "#ea580c",     // Orange 600
    Medium: "#d97706",   // Amber 600
    Low: "#16a34a",      // Green 600
  };

  const severityData = stats.bySeverity.map((item) => ({
    name: item.severity,
    value: item.count,
    color: SEVERITY_COLORS[item.severity] || "#64748b",
  }));

  // Status pie data (Resolved vs Pending)
  const resolvedCount = stats.resolvedCount;
  const pendingCount = stats.pendingCount;
  const resolutionRate = stats.totalCount > 0 ? Math.round((resolvedCount / stats.totalCount) * 100) : 0;

  const statusData = [
    { name: "Resolved", value: resolvedCount, color: "#2563eb" }, // Blue 600
    { name: "Pending / In Review", value: pendingCount, color: "#e2e8f0" }, // Slate 200
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2 uppercase">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          Community Impact Dashboard
        </h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
          Hyperlocal data visualization tracking issue statuses, response times, severities, and high-frequency incident clusters.
        </p>
      </div>

      {/* Metrics Scorecard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Issues */}
        <div className="rounded-none border border-slate-200 bg-white p-5 shadow-xl flex items-center justify-between relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-slate-900"></div>
          <div>
            <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Total Incidents Filed</span>
            <span className="block text-3xl font-black text-slate-900 mt-1 font-mono leading-none">{stats.totalCount}</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-none bg-slate-50 text-slate-500 border border-slate-200 mt-1">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Resolved Issues */}
        <div className="rounded-none border border-slate-200 bg-white p-5 shadow-xl flex items-center justify-between relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
          <div>
            <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Resolved Tickets</span>
            <span className="block text-3xl font-black text-blue-700 mt-1 font-mono leading-none">{stats.resolvedCount}</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-none bg-blue-50 text-blue-700 border border-blue-200 mt-1">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        {/* Pending Issues */}
        <div className="rounded-none border border-slate-200 bg-white p-5 shadow-xl flex items-center justify-between relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500"></div>
          <div>
            <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">In Progress / Pending</span>
            <span className="block text-3xl font-black text-amber-700 mt-1 font-mono leading-none">{stats.pendingCount}</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-none bg-amber-50 text-amber-700 border border-amber-200 mt-1">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Resolution Rate */}
        <div className="rounded-none border border-slate-200 bg-white p-5 shadow-xl flex items-center justify-between relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-indigo-650"></div>
          <div>
            <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Resolution Rate</span>
            <span className="block text-3xl font-black text-indigo-700 mt-1 font-mono leading-none">{resolutionRate}%</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-none bg-indigo-50 text-indigo-700 border border-indigo-200 mt-1">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Distribution Bar Chart */}
        <div className="rounded-none border border-slate-200 bg-white p-6 shadow-xl lg:col-span-2 relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-900"></div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Incidents by Category</h3>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-450">Total Cases</span>
          </div>
          <div className="h-72 w-full">
            {categoryData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-xs text-slate-400 uppercase font-bold tracking-wider">No category data logged.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} style={{ fontWeight: 800, textTransform: 'uppercase' }} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} style={{ fontWeight: 800 }} />
                  <Tooltip cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="value" fill="#2563eb" radius={[0, 0, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Case Resolution Rate Donut Chart */}
        <div className="rounded-none border border-slate-200 bg-white p-6 shadow-xl flex flex-col justify-between relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Resolution Performance</h3>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-450">Solved vs Open</span>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            {stats.totalCount === 0 ? (
              <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">No resolved metrics logged.</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={0}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                {/* Embedded percentage directly in middle */}
                <div className="absolute text-center">
                  <span className="block text-2xl font-black text-slate-900 font-mono leading-none">{resolutionRate}%</span>
                  <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400 mt-1">Solved Rate</span>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col items-start gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-600 mt-4 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-blue-600 inline-block" />
              <span>Resolved ({stats.resolvedCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-slate-300 inline-block" />
              <span>Pending ({stats.pendingCount})</span>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Severity Composition Pie Chart */}
        <div className="rounded-none border border-slate-200 bg-white p-6 shadow-xl relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-900"></div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Severity Breakdown</h3>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-450">Alert Priority</span>
          </div>
          <div className="h-60 relative flex items-center justify-center">
            {severityData.length === 0 ? (
              <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">No severity metrics logged.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => percent > 0 ? `${name.toUpperCase()} ${(percent * 100).toFixed(0)}%` : ""}
                    labelLine={false}
                    style={{ fontSize: 9, fontWeight: 900, textTransform: 'uppercase' }}
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Clustered Geographic Hotspots */}
        <div className="rounded-none border border-slate-200 bg-white p-6 shadow-xl lg:col-span-2 flex flex-col justify-between relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1">
                <MapPin className="h-4.5 w-4.5 text-rose-600 fill-rose-100" />
                Hyperlocal Incident Clusters
              </h3>
              <span className="text-[8px] font-black uppercase tracking-widest text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-none animate-pulse">
                Heatmap
              </span>
            </div>

            {stats.recentHotspots.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400 uppercase font-bold tracking-wider">
                No geocoded coordinates recorded yet. Stamp coordinates on your reports to visualize clusters!
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentHotspots.map((hotspot, idx) => {
                  const level = hotspot.count >= 3 ? "Critical Danger" : hotspot.count >= 2 ? "Moderately Affected" : "Isolated Incident";
                  const levelColor = hotspot.count >= 3 ? "text-red-700 bg-red-50 border-red-200" : hotspot.count >= 2 ? "text-orange-750 bg-orange-50 border-orange-200" : "text-slate-650 bg-slate-50 border-slate-250";

                  return (
                    <div key={idx} className="flex items-center justify-between p-3.5 rounded-none border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-800 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-none bg-white border border-slate-200 shadow-sm text-xs font-bold">
                          📍
                        </div>
                        <div>
                          <span className="block text-xs font-black text-slate-900 uppercase tracking-tight">{hotspot.area}</span>
                          <span className={`inline-block mt-1 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-none border ${levelColor}`}>
                            {level}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Cases</span>
                        <span className="block text-xs font-black text-slate-800 font-mono mt-0.5">{hotspot.count} incidents</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-150 flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wide leading-relaxed">
            <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
            <span>Clustering aggregates nearby reported coordinate vectors (within 1.1km) using server-side SQL clustering algorithms.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
