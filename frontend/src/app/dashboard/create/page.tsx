"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import apiService from "../../../services/api";
import {
  Compass,
  Calendar,
  Sparkles,
  Search,
  Check,
  Bot,
  MapPin,
  Heart,
  Loader2,
  Users
} from "lucide-react";

export default function CreateTripPage() {
  const { token } = useAuth();
  const router = useRouter();

  // Inputs state
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(5);
  const [budgetType, setBudgetType] = useState<"Low" | "Medium" | "High">("Medium");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    "🍜 Food & Cafés",
    "🏛 Culture & History"
  ]);
  const [travelStyle, setTravelStyle] = useState<string>("👤 Solo");

  // Autocomplete state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Loading & Generation logging state
  const [generating, setGenerating] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const interestOptions = [
    "🍜 Food & Cafés",
    "🏛 Culture & History",
    "🏔 Adventure & Outdoors",
    "🛍 Shopping & Lifestyle",
    "🌃 Nightlife & Entertainment"
  ];

  // Fetch Trie Autocomplete suggestions
  useEffect(() => {
    if (destination.trim().length > 0) {
      apiService.getAutocomplete(destination).then((res) => {
        setSuggestions(res);
        setShowSuggestions(true);
      });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [destination]);

  // Click outside listener for autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInterestToggle = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const agentSteps = [
    "Planner Agent initializing neural orchestration...",
    "Itinerary Agent scheduling day-by-day activity cards...",
    "Budget Agent estimating flights, accommodation, food, and transport...",
    "Hotel Agent cataloging Budget, Comfort, and Luxury stays...",
    "Local Tips Agent compiling hidden gems and tourist trap reports...",
    "Trip Health Agent auditing walking fatigue and balancing scores...",
    "Planner Agent saving trip state to Mongoose..."
  ];

  // Rotate agents steps during mock or real generation loader
  useEffect(() => {
    if (!generating) return;
    const interval = setInterval(() => {
      setAgentStep((prev) => {
        if (prev < agentSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [generating]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination) {
      setError("Please provide a destination");
      return;
    }
    if (selectedInterests.length === 0) {
      setError("Please select at least one interest tag");
      return;
    }
    setError(null);
    setGenerating(true);
    setAgentStep(0);

    try {
      const result = await apiService.createTrip(token!, {
        destination,
        days: Number(days),
        budgetType,
        interests: selectedInterests,
        travelStyle
      });
      // Redirect to the trip details page
      router.push(`/dashboard/trip/${result.trip._id}`);
    } catch (err: any) {
      setError(err.message || "Failed to generate travel plan");
      setGenerating(false);
    }
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-3xl mx-auto w-full relative">
      
      {/* LOADING OVERLAY */}
      {generating && (
        <div className="fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-4">
          <div className="max-w-md w-full space-y-6">
            <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
            <h3 className="text-xl sm:text-2xl font-heading font-black tracking-tight">Compiling Your Voyage</h3>
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider h-12 flex items-center justify-center px-4">
              {agentSteps[agentStep]}
            </p>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full transition-all duration-1000"
                style={{ width: `${((agentStep + 1) / agentSteps.length) * 100}%` }}
              ></div>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Please do not refresh the page. Processing Custom Multi-Agent inputs...</div>
          </div>
        </div>
      )}

      {/* Title */}
      <div className="border-b border-slate-900 pb-6 mb-8">
        <h1 className="text-2xl sm:text-3xl font-heading font-black tracking-tight">Configure Your Voyage</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Tell us about your destination and preferences, and our neural team will do the rest.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs sm:text-sm rounded-xl font-medium text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Destination Autocomplete (Trie) */}
        <div className="space-y-2 relative" ref={dropdownRef}>
          <label htmlFor="destination-input" className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-purple-400" /> Destination
          </label>
          <div className="relative">
            <input
              id="destination-input"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Tokyo, Paris, Bali..."
              className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-xl px-10 py-3 text-sm transition-colors"
              required
              autoComplete="off"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Autocomplete Suggestions Panel */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-[calc(100%+0.5rem)] left-0 right-0 z-30 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden shadow-2xl">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setDestination(sug);
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-4 py-3 text-xs sm:text-sm hover:bg-slate-900 transition-colors flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  {sug}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Days & Budget Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="days-input" className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" /> Trip Duration (Days)
            </label>
            <input
              id="days-input"
              type="number"
              value={days}
              onChange={(e) => setDays(Math.max(1, Math.min(30, Number(e.target.value))))}
              min={1}
              max={30}
              className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-xl px-4 py-3 text-sm transition-colors"
              required
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              Budget Level
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(["Low", "Medium", "High"] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setBudgetType(tier)}
                  className={`py-3 text-xs sm:text-sm font-semibold rounded-xl border transition-all ${
                    budgetType === tier
                      ? "bg-purple-600/10 border-purple-500 text-purple-300 shadow-md shadow-purple-500/5"
                      : "bg-slate-950 border-slate-850 hover:bg-slate-900/60 text-slate-400"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Travel Style Selector */}
        <div className="space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-400" /> Travel Style
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              "👤 Solo",
              "💑 Couple",
              "👨👩👧 Family",
              "👥 Friends",
              "💼 Business"
            ].map((style) => {
              const isSelected = travelStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setTravelStyle(style)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                    isSelected
                      ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                      : "bg-slate-950 border-slate-850 hover:bg-slate-900/60 text-slate-400"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interests Selector */}
        <div className="space-y-2">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-400" /> Interests & Vibes
          </span>
          <div className="flex flex-wrap gap-2">
            {interestOptions.map((interest) => {
              const isSelected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => handleInterestToggle(interest)}
                  className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-blue-600/10 border-blue-500 text-blue-300"
                      : "bg-slate-950 border-slate-850 hover:bg-slate-900/60 text-slate-400"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-heading font-black uppercase tracking-wider py-4 rounded-xl text-sm shadow-xl hover:shadow-purple-500/15 hover:scale-101 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Generate AI Voyage Plan
          </button>
        </div>

      </form>
    </div>
  );
}
