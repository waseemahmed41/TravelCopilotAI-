"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "../../../../context/AuthContext";
import apiService from "../../../../services/api";
import {
  Compass,
  Calendar,
  Activity,
  ArrowLeft,
  DollarSign,
  Hotel,
  ShieldAlert,
  Send,
  CheckCircle,
  HelpCircle,
  MapPin,
  Clock,
  ExternalLink,
  Bot,
  User,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  Loader2,
  Trash2,
  Plus,
  RefreshCw,
  X
} from "lucide-react";

interface ActivityItem {
  time: string;
  activity: string;
  description: string;
  cost: number;
  duration: string;
  location?: string;
}

interface ItineraryDay {
  dayNumber: number;
  activities: ActivityItem[];
}

export default function TripDetailsPage() {
  const { id } = useParams() as { id: string };
  const { token } = useAuth();
  const router = useRouter();

  // Core Data State
  const [trip, setTrip] = useState<any>(null);
  const [plan, setPlan] = useState<any>(null);
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<"itinerary" | "budget" | "hotels" | "tips">("itinerary");
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Chat Input State
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Add Activity Modal Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTime, setNewTime] = useState("10:00 AM");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCost, setNewCost] = useState(0);
  const [newDuration, setNewDuration] = useState("2 hours");
  const [newLocation, setNewLocation] = useState("");

  // AI Day Regenerate Modal State
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenInstruction, setRegenInstruction] = useState("");
  const [isRegeneratingDay, setIsRegeneratingDay] = useState(false);

  const fetchTripDetails = async () => {
    if (!token || !id) return;
    try {
      setLoading(true);
      const res = await apiService.getTrip(token, id);
      setTrip(res.trip);
      setPlan(res.plan);
      setChatHistory(res.chatHistory || []);
    } catch (err: any) {
      setError(err.message || "Failed to load trip details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripDetails();
  }, [token, id]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !token || sendingChat) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setSendingChat(true);

    setChatHistory((prev) => [...prev, { role: "user", message: userMessage, timestamp: new Date().toISOString() }]);

    try {
      const res = await apiService.modifyTrip(token, id, userMessage);
      setTrip(res.trip);
      setPlan(res.plan);
      setChatHistory(res.chatHistory);
    } catch (err) {
      alert("Failed to send instruction");
    } finally {
      setSendingChat(false);
    }
  };

  // Add a manual custom activity
  const handleAddActivitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newTitle || !newDesc || !newTime || !newDuration) return;

    const activeDay = itineraryDays[activeDayIdx]?.dayNumber || 1;
    const newActivity = {
      time: newTime,
      activity: newTitle,
      description: newDesc,
      cost: Number(newCost),
      duration: newDuration,
      location: newLocation || undefined
    };

    setLoading(true);
    setShowAddModal(false);

    try {
      const res = await apiService.addActivity(token, id, activeDay, newActivity);
      setTrip(res.trip);
      setPlan(res.plan);
      setChatHistory(res.chatHistory);
      
      // Reset inputs
      setNewTitle("");
      setNewDesc("");
      setNewCost(0);
      setNewLocation("");
    } catch (err) {
      alert("Failed to add activity");
    } finally {
      setLoading(false);
    }
  };

  // Delete an activity
  const handleDeleteActivity = async (dayNumber: number, activityIndex: number) => {
    if (!token || !confirm("Are you sure you want to remove this activity?")) return;

    setLoading(true);
    try {
      const res = await apiService.deleteActivity(token, id, dayNumber, activityIndex);
      setTrip(res.trip);
      setPlan(res.plan);
      setChatHistory(res.chatHistory);
    } catch (err) {
      alert("Failed to delete activity");
    } finally {
      setLoading(false);
    }
  };

  // Trigger AI Day Regeneration
  const handleRegenerateDaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const activeDay = itineraryDays[activeDayIdx]?.dayNumber || 1;
    setIsRegeneratingDay(true);
    setShowRegenModal(false);

    try {
      const res = await apiService.regenerateDay(token, id, activeDay, regenInstruction);
      setTrip(res.trip);
      setPlan(res.plan);
      setChatHistory(res.chatHistory);
      setRegenInstruction("");
    } catch (err) {
      alert("Failed to regenerate day");
    } finally {
      setIsRegeneratingDay(false);
    }
  };

  if (loading && !isRegeneratingDay && !trip) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
        <span className="text-sm font-semibold tracking-wide uppercase">Assembling Workspace details...</span>
      </div>
    );
  }

  if (error || !trip || !plan) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto">
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm p-4 rounded-xl font-medium">
          {error || "Failed to fetch trip details."}
        </div>
        <button
          onClick={() => router.push("/dashboard")}
          className="inline-flex items-center gap-1 text-sm text-purple-400 font-bold hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const { score, suggestions, warnings, metrics } = plan.tripHealth || { score: 90, suggestions: [], warnings: [], metrics: {} };
  const itineraryDays: ItineraryDay[] = plan.itinerary || [];
  const budget = plan.budget || {};
  const hotels = plan.hotels || { budget: [], midRange: [], luxury: [] };
  const localTips = plan.localTips || { hiddenGems: [], localFoodStreets: [], publicTransportTips: [], commonScams: [] };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-4rem)] overflow-hidden">
      
      {/* LEFT SIDE: MAIN WORKSPACE (8 Columns) */}
      <div className="lg:col-span-8 flex flex-col p-4 sm:p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-900 pb-4 shrink-0">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-bold uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400">
              {trip.budgetType} Budget
            </span>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-600/10 border border-purple-500/20 text-purple-300">
              {trip.days} Days
            </span>
          </div>
        </div>

        {/* Title Summary Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 flex flex-col sm:flex-row justify-between gap-4 relative overflow-hidden shadow-lg shrink-0">
          <div className="space-y-2 z-10">
            <h1 className="text-xl sm:text-2xl font-heading font-black tracking-tight text-white capitalize">{trip.destination}</h1>
            <p className="text-slate-400 text-xs leading-relaxed max-w-xl">
              Collaborative multi-agent schedule generated for {trip.days} days, focusing on: {trip.interests.join(", ")}.
            </p>
          </div>
          
          {/* Radial/Ring Health Widget */}
          <div className="shrink-0 flex items-center gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-850 self-start sm:self-center">
            <div className="relative w-12 h-12 flex items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-heading font-extrabold shadow-inner shadow-emerald-950">
              {score}
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-bold block">HEALTH SCORE</span>
              <span className="text-xs font-semibold text-slate-300 block">
                {score >= 90 ? "Excellent Choice!" : score >= 75 ? "Balanced schedule" : "Pacing improvements needed"}
              </span>
            </div>
          </div>
        </div>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="flex border-b border-slate-900 text-xs sm:text-sm shrink-0">
          {[
            { id: "itinerary", label: "Itinerary", icon: Calendar },
            { id: "budget", label: "Budget", icon: DollarSign },
            { id: "hotels", label: "Hotels", icon: Hotel },
            { id: "tips", label: "Local Tips & Scams", icon: ShieldAlert }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-3 text-center font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                  isActive
                    ? "border-b-purple-500 text-purple-400"
                    : "border-transparent text-slate-500 hover:text-slate-300"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ACTIVE TAB DETAILS VIEWER */}
        <div className="flex-1">
          
          {/* TAB 1: ITINERARY TIMELINE */}
          {activeTab === "itinerary" && (
            <div className="space-y-6">
              {/* Day Selection Tabs & Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between gap-3 border-b border-slate-900 pb-3">
                <div className="flex flex-wrap gap-1.5">
                  {itineraryDays.map((day, idx) => (
                    <button
                      key={day.dayNumber}
                      onClick={() => setActiveDayIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        activeDayIdx === idx
                          ? "bg-purple-600/10 border-purple-500 text-purple-300"
                          : "bg-slate-950 border-slate-850 hover:bg-slate-900/60 text-slate-400"
                      }`}
                    >
                      Day {day.dayNumber}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 rounded-lg text-xs font-bold text-slate-300 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-purple-400" /> Add Activity
                  </button>
                  <button
                    onClick={() => setShowRegenModal(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-purple-900/30 bg-purple-950/20 hover:bg-purple-950/60 rounded-lg text-xs font-bold text-purple-400 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> AI Regenerate Day
                  </button>
                </div>
              </div>

              {/* Day activities timeline */}
              {isRegeneratingDay ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-3">
                  <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                  <span className="text-xs uppercase tracking-widest font-bold">AI Agent rebuilding Day schedule...</span>
                </div>
              ) : (
                <div className="relative border-l border-slate-850 pl-4 sm:pl-6 ml-3 py-2 space-y-8">
                  {itineraryDays[activeDayIdx]?.activities.length === 0 ? (
                    <div className="text-slate-500 text-xs py-4">No activities scheduled. Click 'Add Activity' to customize.</div>
                  ) : (
                    itineraryDays[activeDayIdx]?.activities.map((act, idx) => (
                      <div key={idx} className="relative space-y-2 group">
                        
                        {/* Circle Node */}
                        <div className="absolute -left-[25px] sm:-left-[33px] top-1 w-4 h-4 rounded-full bg-slate-950 border-2 border-purple-500 flex items-center justify-center shadow-lg">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
                            <Clock className="w-3.5 h-3.5" />
                            {act.time}
                            <span className="text-slate-500">•</span>
                            <span>{act.duration}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400">
                              {act.cost === 0 ? "Free" : `$${act.cost}`}
                            </span>
                            <button
                              onClick={() => handleDeleteActivity(itineraryDays[activeDayIdx].dayNumber, idx)}
                              className="opacity-0 group-hover:opacity-100 p-1 border border-slate-850 hover:border-rose-500/40 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="font-heading font-extrabold text-base text-slate-100">{act.activity}</h3>
                        <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{act.description}</p>
                        
                        {act.location && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-slate-500" />
                            {act.location}
                          </span>
                        )}

                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BUDGET CALCULATIONS */}
          {activeTab === "budget" && (
            <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 shadow-md space-y-6">
              <h3 className="font-heading font-extrabold text-lg text-slate-100 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-400" /> Cost breakdown estimation
              </h3>

              <div className="space-y-4 divide-y divide-slate-900">
                {[
                  { name: "Flights & Arrival Transit", data: budget.flights },
                  { name: "Accommodation / Lodging", data: budget.hotels },
                  { name: "Dining / Street Food", data: budget.food },
                  { name: "Activities & Ticket Entries", data: budget.activities },
                  { name: "Local Trains / Metro Passes", data: budget.transport }
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between py-3.5 text-xs sm:text-sm items-start gap-4">
                    <div>
                      <h4 className="font-bold text-slate-200">{item.name}</h4>
                      <p className="text-slate-500 text-[11px] sm:text-xs mt-0.5 leading-relaxed">{item.data?.details}</p>
                    </div>
                    <span className="font-heading font-extrabold text-slate-100 shrink-0">
                      ${item.data?.cost} USD
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-slate-300">Total Estimated Cost</h4>
                  <span className="text-[10px] text-slate-500">Subject to dynamic local rate changes</span>
                </div>
                <span className="text-xl sm:text-2xl font-heading font-black text-transparent bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text">
                  ${budget.totalEstimate} USD
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: HOTELS RECOMMENDATIONS */}
          {activeTab === "hotels" && (
            <div className="space-y-6">
              {[
                { label: "Economy & Budget Stays", items: hotels.budget, color: "border-l-emerald-500" },
                { label: "Comfort & Mid-range Stays", items: hotels.midRange, color: "border-l-amber-500" },
                { label: "Ultra-luxury Resorts & Suites", items: hotels.luxury, color: "border-l-purple-500" }
              ].map((tier, idx) => (
                <div key={idx} className="space-y-3">
                  <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest">{tier.label}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tier.items?.map((hotel: any, hIdx: number) => (
                      <div
                        key={hIdx}
                        className={`glass-panel p-4 rounded-xl border border-slate-900 border-l-4 ${tier.color} shadow-sm flex flex-col justify-between space-y-3`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-heading font-extrabold text-sm sm:text-base text-slate-100">{hotel.name}</h4>
                            {hotel.rating && (
                              <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-amber-400 flex items-center gap-0.5">
                                ★ {hotel.rating}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-400 text-xs leading-relaxed">{hotel.description}</p>
                        </div>
                        <div className="flex justify-between items-center text-xs font-semibold text-slate-300 bg-slate-950/40 p-2 rounded-lg border border-slate-850">
                          <span>Price Range</span>
                          <span className="text-purple-400 font-bold">{hotel.priceRange} / night</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: LOCAL TIPS & SCAMS WARNINGS */}
          {activeTab === "tips" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Hidden Gems & Food */}
              <div className="space-y-6">
                <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 shadow-md space-y-4">
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-slate-100 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-400" /> Hidden Gems
                  </h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside">
                    {localTips.hiddenGems?.map((tip: string, idx: number) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 shadow-md space-y-4">
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-slate-100 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-400" /> Culinary Hotspots
                  </h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside">
                    {localTips.localFoodStreets?.map((tip: string, idx: number) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: Transit Tips & Scams */}
              <div className="space-y-6">
                <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 shadow-md space-y-4">
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-slate-100 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-400 animate-spin-slow" /> Transit Secrets
                  </h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside">
                    {localTips.publicTransportTips?.map((tip: string, idx: number) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 border-l-4 border-l-rose-500 shadow-md space-y-4">
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-slate-100 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" /> Scam Warnings
                  </h3>
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside">
                    {localTips.commonScams?.map((tip: string, idx: number) => (
                      <li key={idx} className="marker:text-rose-500">{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Detailed Health score insights box */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-900/80 shadow-lg space-y-4 shrink-0">
          <h3 className="font-heading font-extrabold text-sm text-slate-200 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-purple-400" /> Itinerary Health Audit Details
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "Budget Efficiency", val: metrics.budgetEfficiency },
              { label: "Activity Vibe", val: metrics.activityDiversity },
              { label: "Fatigue Level", val: metrics.walkingFatigue },
              { label: "Food Quality", val: metrics.foodExperience },
              { label: "Culture Score", val: metrics.culturalCoverage }
            ].map((met, idx) => (
              <div key={idx} className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850 text-center">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block leading-tight">{met.label}</span>
                <span className="text-sm font-heading font-black text-slate-100 mt-1 block">{met.val || 85}/100</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-900 text-xs leading-relaxed">
            {suggestions?.length > 0 && (
              <div className="flex gap-2 items-start text-slate-400">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-300">Optimization Advice:</span>
                  <ul className="list-disc list-inside space-y-0.5 mt-0.5">
                    {suggestions.map((sug: string, idx: number) => (
                      <li key={idx}>{sug}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            
            {warnings?.length > 0 && (
              <div className="flex gap-2 items-start text-slate-400 pt-2 border-t border-slate-900/60">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-300 text-rose-400/90">Critical Flags:</span>
                  <ul className="list-disc list-inside space-y-0.5 mt-0.5">
                    {warnings.map((warn: string, idx: number) => (
                      <li key={idx}>{warn}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RIGHT SIDE: DOCKABLE AI COPILOT CHAT PANEL (4 Columns) */}
      <div className="lg:col-span-4 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-900 bg-slate-950/30 max-h-[calc(100vh-4rem)]">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-900 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="font-heading font-black text-xs sm:text-sm">AI Travel Copilot</h3>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block leading-none">Modify Itinerary Live</span>
            </div>
          </div>
        </div>

        {/* Chat message threads */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {chatHistory.map((chat, idx) => {
            const isAI = chat.role === "model" || chat.role === "assistant";
            return (
              <div
                key={idx}
                className={`flex gap-3 items-start max-w-[85%] ${
                  isAI ? "self-start" : "self-end flex-row-reverse ml-auto"
                }`}
              >
                {/* Mini avatar */}
                <div
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs border ${
                    isAI
                      ? "bg-purple-600/10 border-purple-500/20 text-purple-400"
                      : "bg-slate-900 border-slate-800 text-slate-300"
                  }`}
                >
                  {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`p-3 rounded-2xl leading-relaxed text-xs border ${
                    isAI
                      ? "bg-slate-900/60 border-slate-850 text-slate-300 rounded-tl-sm"
                      : "bg-purple-600 text-white border-transparent rounded-tr-sm"
                  }`}
                >
                  {chat.message}
                </div>
              </div>
            );
          })}
          
          {sendingChat && (
            <div className="flex gap-3 items-start self-start max-w-[85%] animate-pulse">
              <div className="w-7 h-7 rounded-full shrink-0 bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-850 text-slate-400 text-xs flex items-center gap-1.5 rounded-tl-sm">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                <span>Adjusting schedules & budget indices...</span>
              </div>
            </div>
          )}
          
          <div ref={chatBottomRef}></div>
        </div>

        {/* Dynamic chat helper hints */}
        <div className="px-4 py-2 border-t border-slate-900/60 bg-slate-950/20 flex flex-wrap gap-1.5 justify-center">
          {[
            { tag: "Add nightlife", prompt: "Add nightlife on Day 2" },
            { tag: "Add museums", prompt: "Add art museums to the schedule" },
            { tag: "Reduce budget", prompt: "Reduce budget and save money" },
            { tag: "Regenerate Day 1", prompt: "Regenerate Day 1 activities" }
          ].map((hint, idx) => (
            <button
              key={idx}
              disabled={sendingChat}
              onClick={() => {
                setChatInput(hint.prompt);
              }}
              className="text-[9px] font-bold bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-850 px-2 py-1 rounded transition-colors"
            >
              + {hint.tag}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendChat} className="p-3 border-t border-slate-900 bg-slate-950/60 flex items-center gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask AI Copilot to adjust schedule..."
            className="flex-1 bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-xl px-3.5 py-2.5 text-xs sm:text-sm transition-colors"
            disabled={sendingChat}
            required
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || sendingChat}
            className="p-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl shadow-md hover:scale-102 transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

      {/* MODAL 1: ADD ACTIVITY TIMELINE */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#020617]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-slate-800 shadow-2xl relative space-y-4">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="font-heading font-extrabold text-base sm:text-lg flex items-center gap-1.5 text-white">
              <Plus className="w-5 h-5 text-purple-400" /> Add Custom Activity
            </h3>

            <form onSubmit={handleAddActivitySubmit} className="space-y-3.5 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Activity Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Visit Shiba Park"
                  className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Time</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g. 02:30 PM"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Duration</label>
                  <input
                    type="text"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="e.g. 1.5 hours"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Cost (USD)</label>
                  <input
                    type="number"
                    value={newCost}
                    onChange={(e) => setNewCost(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Location (Optional)</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Minato Ward"
                    className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe the activity..."
                  className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-slate-200 min-h-[60px]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg text-xs uppercase tracking-wider shadow-lg"
              >
                Add to Itinerary
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: AI DAY REGENERATE DIALOG */}
      {showRegenModal && (
        <div className="fixed inset-0 z-50 bg-[#020617]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-slate-800 shadow-2xl relative space-y-4">
            <button
              onClick={() => setShowRegenModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="font-heading font-extrabold text-base sm:text-lg flex items-center gap-1.5 text-white">
              <RefreshCw className="w-5 h-5 text-purple-400 animate-spin-slow" /> AI Regenerate Day {itineraryDays[activeDayIdx]?.dayNumber}
            </h3>
            
            <p className="text-slate-400 text-xs leading-relaxed">
              Tell the Itinerary Agent how to adjust this specific day. Leave blank to generate standard replacements.
            </p>

            <form onSubmit={handleRegenerateDaySubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Custom Prompts / Guidelines</label>
                <input
                  type="text"
                  value={regenInstruction}
                  onChange={(e) => setRegenInstruction(e.target.value)}
                  placeholder="e.g. Regenerate Day with more outdoor activities / reduce walking steps"
                  className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-3 text-slate-200 text-xs sm:text-sm"
                  autoComplete="off"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg text-xs uppercase tracking-wider shadow-lg"
              >
                Trigger AI Rebuild
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
