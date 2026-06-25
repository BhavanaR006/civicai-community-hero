import React, { useState, useEffect, useRef } from "react";
import { Upload, MapPin, Eye, Brain, ShieldCheck, HelpCircle, Loader2, RefreshCw, Sparkles, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Issue } from "../types";

interface IssueReportPageProps {
  currentUser: { name: string; email: string };
  onIssueReported: () => void;
}

export default function IssueReportPage({ currentUser, onIssueReported }: IssueReportPageProps) {
  // Form State
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "detecting" | "success" | "error">("idle");
  const [locationError, setLocationError] = useState("");

  // UI / Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<{
    issue: Issue;
    analysis: {
      category: string;
      severity: string;
      summary: string;
      department: string;
    };
  } | null>(null);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Auto-detect GPS location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("error");
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationStatus("detecting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationStatus("success");
      },
      (err) => {
        console.error("GPS detection failed:", err);
        setLocationStatus("error");
        setLocationError("Permission denied or signals unavailable. You can still submit reports.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      setError("Please upload an image or video file.");
      return;
    }
    setError("");
    setMimeType(file.type);

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Multi-stage loader steps
  const loadingSteps = [
    "Uploading media to CivicAI core...",
    "Sending request to Gemini 2.5 Flash...",
    "Analyzing image pixels & description...",
    "Determining civic category & severity...",
    "Routing to appropriate government bureau...",
    "Logging rewards to your Hero Profile...",
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSubmitting) {
      timer = setInterval(() => {
        setSubmitStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 2500);
    } else {
      setSubmitStep(0);
    }
    return () => clearInterval(timer);
  }, [isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      setError("Please upload an issue image or video.");
      return;
    }
    if (!description.trim()) {
      setError("Please describe the issue to assist our team.");
      return;
    }

    setIsSubmitting(true);
    setAnalysisResult(null);
    setError("");

    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: image,
          mime_type: mimeType || "image/jpeg",
          description,
          latitude,
          longitude,
          reporter_email: currentUser.email,
          reporter_name: currentUser.name,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit issue.");
      }

      setAnalysisResult(data);
      onIssueReported(); // Refresh other pages
      // Reset form
      setImage(null);
      setMimeType(null);
      setDescription("");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while submitting your report. Please check server logs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Icon Mapping
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Road": return "🚧";
      case "Water": return "💧";
      case "Electricity": return "⚡";
      case "Waste": return "🗑️";
      default: return "📌";
    }
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "Critical": return "bg-red-500/10 text-red-700 border-red-200";
      case "High": return "bg-orange-500/10 text-orange-700 border-orange-200";
      case "Medium": return "bg-amber-500/10 text-amber-700 border-amber-200";
      case "Low": return "bg-green-500/10 text-green-700 border-green-200";
      default: return "bg-slate-500/10 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title Header - Geometric style */}
      <div className="text-center max-w-xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-3.5 py-1 rounded-none text-[10px] font-black uppercase tracking-widest border border-slate-800 mb-4">
          <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
          AI-Powered Civic Guard
        </div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
          Report a Local Civic Issue
        </h1>
        <p className="mt-2 text-xs text-slate-500 font-medium">
          Upload an image, describe the situation, and let Gemini AI diagnose severity and route the ticket to the correct government department instantly.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Loading Screen */}
        {isSubmitting && (
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-none border border-slate-200 bg-white p-12 text-center shadow-xl flex flex-col items-center justify-center min-h-[400px] relative"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-blue-600"></div>
            <div className="relative flex items-center justify-center h-20 w-20 mb-6">
              <div className="absolute inset-0 rounded-none bg-blue-500/10 animate-ping" />
              <div className="absolute h-14 w-14 rounded-none border-2 border-blue-500/25 border-t-blue-600 animate-spin flex items-center justify-center" />
              <Brain className="h-6 w-6 text-blue-600 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">Analyzing Community Issue</h3>
            <div className="mt-3 text-xs font-black text-blue-700 font-mono flex items-center gap-2 uppercase tracking-wide">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              {loadingSteps[submitStep]}
            </div>
            <div className="mt-5 w-64 h-1.5 bg-slate-100 rounded-none overflow-hidden border border-slate-200">
              <motion.div
                className="h-full bg-blue-600"
                initial={{ width: "0%" }}
                animate={{ width: `${((submitStep + 1) / loadingSteps.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="mt-6 text-[10px] text-slate-400 max-w-sm font-semibold uppercase tracking-wider leading-relaxed">
              Our advanced full-stack engine matches camera pixels to severe infrastructure problems using Gemini 2.5 Flash. Please stand by.
            </p>
          </motion.div>
        )}

        {/* Success / Analysis Result Screen */}
        {!isSubmitting && analysisResult && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-2xl relative"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-blue-600"></div>
            {/* Celebration Header */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-6 text-white text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-1.5">
              <div className="flex items-center gap-3.5 justify-center sm:justify-start">
                <div className="flex h-12 w-12 items-center justify-center rounded-none bg-blue-600 text-white font-bold">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">Issue Successfully Filed</h3>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">Analyzed & routed by Gemini AI</p>
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-none px-4 py-2 text-center self-center sm:self-auto shadow-sm">
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Hero Reward</span>
                <span className="text-xs font-black font-mono text-amber-400 flex items-center gap-1 justify-center mt-0.5 uppercase tracking-wider">
                  🌟 +10 Points
                </span>
              </div>
            </div>

            {/* Content Analysis */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-white">
              {/* Media Preview inside analysis */}
              <div>
                <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Submitted Proof</span>
                <div className="relative aspect-video rounded-none overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={analysisResult.issue.image_url}
                    alt="Analyzed Civic Issue"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-4 p-4 rounded-none bg-slate-50 border-l-2 border-slate-800 border-y border-r border-slate-200">
                  <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Your Original Description</span>
                  <p className="mt-1.5 text-xs text-slate-600 italic">"{analysisResult.issue.description}"</p>
                </div>
              </div>

              {/* Gemini Findings */}
              <div className="flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3.5">AI Diagnostic Report</span>
                  
                  <div className="space-y-4">
                    {/* Category & Severity */}
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-none border border-slate-200 bg-slate-50 text-slate-800 uppercase tracking-wide">
                        <span>{getCategoryIcon(analysisResult.analysis.category)}</span>
                        Category: {analysisResult.analysis.category}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black rounded-none border uppercase tracking-wide ${getSeverityStyle(analysisResult.analysis.severity)}`}>
                        🔴 Severity: {analysisResult.analysis.severity}
                      </span>
                    </div>

                    {/* Summary */}
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Summary</span>
                      <p className="mt-1 text-sm font-bold text-slate-900 leading-relaxed uppercase tracking-tight">
                        {analysisResult.analysis.summary}
                      </p>
                    </div>

                    {/* Assigned Department */}
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Assigned Department</span>
                      <p className="mt-1 text-xs font-black text-blue-700 bg-blue-50 px-3 py-2 rounded-none inline-block border border-blue-200 uppercase tracking-widest">
                        {analysisResult.analysis.department}
                      </p>
                    </div>

                    {/* GPS Coordinates */}
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Geographic Stamp</span>
                      <p className="mt-1 text-xs text-slate-600 font-mono flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {analysisResult.issue.latitude && analysisResult.issue.longitude ? (
                          <span>LAT: {analysisResult.issue.latitude.toFixed(6)}, LNG: {analysisResult.issue.longitude.toFixed(6)}</span>
                        ) : (
                          <span>UNKNOWN / GPS DISABLED</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-3 mt-6">
                  <button
                    onClick={() => setAnalysisResult(null)}
                    className="flex-1 text-center bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-none px-4 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors"
                  >
                    File Another Report
                  </button>
                  <button
                    onClick={() => {
                      // Handled by App Tab Coordinator
                      const trackerBtn = document.getElementById("tracker-tab-trigger");
                      if (trackerBtn) trackerBtn.click();
                    }}
                    className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white rounded-none px-4 py-2.5 text-xs font-black uppercase tracking-widest transition-colors"
                  >
                    Go to Issue Tracker
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Regular Submission Form */}
        {!isSubmitting && !analysisResult && (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-none border border-slate-200 bg-white shadow-xl p-6 sm:p-8 space-y-6 relative"
          >
            {/* Left border highlight strip to match layout patterns */}
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>

            {/* Error alerts */}
            {error && (
              <div className="rounded-none border-l-4 border-red-600 border bg-red-50 p-4 text-xs font-semibold text-red-800 flex items-center gap-2">
                <span className="text-base">⚠️</span>
                {error}
              </div>
            )}

            {/* Media Upload Area */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Upload Proof Image</label>
              <div
                ref={dragRef}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`relative border border-dashed rounded-none aspect-video max-h-[280px] flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-150 overflow-hidden ${
                  isDragging
                    ? "border-blue-600 bg-slate-50"
                    : "border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />

                {image ? (
                  <>
                    <img src={image} alt="Preview" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-150">
                      <div className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-none text-xs font-bold text-slate-900 shadow-md uppercase tracking-wider">
                        <Eye className="h-3.5 w-3.5" />
                        Change Image
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-none bg-slate-100 text-slate-500 mb-3 border border-slate-200">
                      <Upload className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-700 uppercase tracking-tight">Drag & drop your issue image, or <span className="text-blue-600 underline cursor-pointer">browse</span></p>
                    <p className="mt-1.5 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">PNG, JPG, WebP, JPEG up to 10MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Description Fields */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Describe the Situation</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what the issue is, what needs fixing, any safety hazards, and exactly where it is located..."
                rows={4}
                required
                className="w-full rounded-none border border-slate-200 px-3.5 py-2.5 text-xs font-semibold focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition-colors"
              />
            </div>

            {/* Geolocation Section */}
            <div className="p-4 rounded-none border border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-none border ${
                  locationStatus === "success" 
                    ? "bg-blue-50 border-blue-200 text-blue-700"
                    : locationStatus === "error"
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-slate-100 border-slate-200 text-slate-500"
                }`}>
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-800 uppercase tracking-tight">Auto GPS Stamp</span>
                  {locationStatus === "success" ? (
                    <span className="block text-[10px] font-mono text-blue-700 font-bold uppercase mt-0.5">
                      LAT: {latitude?.toFixed(6)}, LNG: {longitude?.toFixed(6)} (Validated)
                    </span>
                  ) : locationStatus === "detecting" ? (
                    <span className="block text-[10px] text-slate-500 font-bold uppercase mt-0.5 animate-pulse flex items-center gap-1">
                      <RefreshCw className="h-3 w-3 animate-spin" /> Fetching GPS coordinates...
                    </span>
                  ) : locationStatus === "error" ? (
                    <span className="block text-[10px] text-amber-700 font-bold uppercase mt-0.5">
                      GPS failed. Manual location reporting enabled.
                    </span>
                  ) : (
                    <span className="block text-[10px] text-slate-400 font-bold uppercase mt-0.5">Location not stamped yet.</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={detectLocation}
                disabled={locationStatus === "detecting"}
                className="flex items-center justify-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-none border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${locationStatus === "detecting" ? "animate-spin" : ""}`} />
                Retrack GPS
              </button>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-none bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest shadow-none transition-all cursor-pointer"
              >
                <Brain className="h-4 w-4" />
                Submit and Analyze with Gemini AI
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
