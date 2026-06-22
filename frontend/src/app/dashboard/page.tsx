"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import apiService from "../../services/api";
import {
  Compass,
  Calendar,
  Layers,
  Trash2,
  ChevronRight,
  TrendingUp,
  Activity,
  Plus,
  Compass as CompassIcon,
  Heart,
  Loader2
} from "lucide-react";

interface TripMetadata {
  _id: string;
  destination: string;
  days: number;
  budgetType: "Low" | "Medium" | "High";
  interests: string[];
  tripHealthScore: number;
  createdAt: string;
}

export default function DashboardPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [trips, setTrips] = useState<TripMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await apiService.listTrips(token);
      setTrips(res.trips || []);
    } catch (err: any) {
      setError(err.message || "Failed to load trips");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [token]);

  const handleDelete = async (tripId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents navigating to details
    if (!token || !confirm("Are you sure you want to delete this trip?")) return;
    try {
      await apiService.deleteTrip(token, tripId);
      // Update local state
      setTrips(trips.filter((t) => t._id !== tripId));
    } catch (err) {
      alert("Failed to delete trip");
    }
  };

  // Compute analytics
  const totalTrips = trips.length;
  const avgHealthScore =
    totalTrips > 0
      ? Math.round(trips.reduce((sum, t) => sum + (t.tripHealthScore || 0), 0) / totalTrips)
      : 0;

  // Compute favorite interests
  const interestCounts: { [key: string]: number } = {};
  trips.forEach((t) => {
    t.interests.forEach((interest) => {
      interestCounts[interest] = (interestCounts[interest] || 0) + 1;
    });
  });
  let topInterest = "None";
  let maxCount = 0;
  Object.entries(interestCounts).forEach(([interest, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topInterest = interest;
    }
  });

  return (
    <div className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full space-y-8">
      {/* Welcome Card & Create Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-black tracking-tight flex items-center gap-2">
            Hello, {user?.name.split(" ")[0]}! 👋
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Welcome back. Ready to plan your next masterpiece voyage?
          </p>
        </div>
        <button
          onClick={() => router.push("/dashboard/create")}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium px-4 py-2.5 rounded-lg text-sm shadow-md hover:shadow-purple-500/15 hover:scale-102 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Trip
        </button>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: Compass, title: "Total Voyages", value: totalTrips, comment: "Itineraries generated" },
          { icon: Activity, title: "Avg Health Score", value: `${avgHealthScore}/100`, comment: "Itinerary wellness audit" },
          { icon: Heart, title: "Primary Vibe", value: topInterest, comment: "Based on interest tags" }
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-panel p-5 rounded-2xl flex items-center justify-between border border-slate-900/60 shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">{card.title}</span>
                <span className="text-xl sm:text-2xl font-heading font-extrabold text-slate-100 block">{card.value}</span>
                <span className="text-[10px] text-slate-400">{card.comment}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* TRIPS LIST SECTION */}
      <div className="space-y-4">
        <h2 className="text-lg font-heading font-extrabold tracking-tight">Recent Travel Plans</h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="glass-panel p-5 rounded-2xl animate-pulse flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-48"></div>
                  <div className="h-3 bg-slate-900 rounded w-32"></div>
                </div>
                <div className="h-8 bg-slate-900 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-panel p-6 rounded-2xl border border-rose-500/20 text-center text-rose-400 text-sm">
            {error}. <button onClick={fetchTrips} className="underline text-purple-400 hover:text-purple-300">Retry</button>
          </div>
        ) : trips.length === 0 ? (
          <div className="glass-panel p-10 rounded-2xl text-center border border-slate-900/60 flex flex-col items-center justify-center space-y-4">
            <CompassIcon className="w-12 h-12 text-slate-500 animate-spin-slow" />
            <h3 className="font-heading font-bold text-slate-300 text-base">No Voyages Created Yet</h3>
            <p className="text-slate-500 text-xs sm:text-sm max-w-sm">
              Launch our Custom Multi-Agent planning engine to formulate itineraries, budgets, and recommendations.
            </p>
            <button
              onClick={() => router.push("/dashboard/create")}
              className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-bold uppercase tracking-wider hover:text-purple-300"
            >
              Start Planning Now <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {trips.map((trip) => (
              <div
                key={trip._id}
                onClick={() => router.push(`/dashboard/trip/${trip._id}`)}
                className="glass-panel glass-panel-hover p-4 sm:p-5 rounded-2xl border border-slate-900/80 shadow-md cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="space-y-1 overflow-hidden">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-heading font-black text-slate-100 group-hover:text-purple-400 transition-colors text-sm sm:text-base truncate">
                      {trip.destination}
                    </h3>
                    <span className="shrink-0 text-[10px] font-semibold bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-850">
                      {trip.days} Days
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 flex flex-wrap gap-x-2 gap-y-1">
                    <span>Budget: <span className="text-slate-300 font-medium">{trip.budgetType}</span></span>
                    <span>•</span>
                    <span className="truncate">Interests: <span className="text-slate-300 font-medium">{trip.interests.join(", ")}</span></span>
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {/* Health Score indicator */}
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-bold block">HEALTH</span>
                    <span className="text-xs sm:text-sm font-heading font-black text-emerald-400 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5" />
                      {trip.tripHealthScore || 90}/100
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleDelete(trip._id, e)}
                    className="p-2 border border-slate-850 hover:border-rose-500/40 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
