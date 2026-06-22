"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  DollarSign,
  Hotel,
  ShieldAlert,
  MessageSquare,
  Activity,
  ArrowRight,
  Play,
  Users,
  Star,
  CheckCircle,
  Globe as GlobeIcon,
  Bot,
  MapPin,
  Calendar,
  Layers
} from "lucide-react";
import Globe from "../components/ui/globe";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#020617] text-slate-100 flex flex-col">
      {/* Background glowing decorations */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] glow-purple -translate-y-1/2 pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] glow-blue pointer-events-none"></div>

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-900/80 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Compass className="w-7 h-7 text-purple-500 animate-spin-slow" />
            <span className="font-heading font-bold text-xl tracking-tight bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              TravelCopilot AI
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-purple-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-purple-400 transition-colors">How It Works</a>
            <a href="#agents" className="hover:text-purple-400 transition-colors">AI Agents</a>
            <a href="#preview" className="hover:text-purple-400 transition-colors">Workspace</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-300 hover:text-white px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white px-4 py-2.5 rounded-lg shadow-lg hover:shadow-purple-500/20 transition-all"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 1: 3D HERO */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Left Side Info */}
          <div className="lg:col-span-6 space-y-8 text-center lg:text-left z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-xs font-semibold text-purple-300">
              <Bot className="w-3.5 h-3.5" /> Next-Gen Multi-Agent Network
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight leading-none">
              Plan <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">Smarter.</span><br />
              Travel <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">Better.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              TravelCopilot AI orchestrates a custom multi-agent system to craft hyper-personalized itineraries, estimate budgets, select optimal hotels, audit walking fatigue, and issue safety warnings.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium px-6 py-3.5 rounded-lg shadow-xl shadow-purple-900/20 hover:shadow-purple-500/20 hover:scale-102 transition-all"
              >
                Start Planning <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 px-6 py-3.5 rounded-lg font-medium transition-all"
              >
                <Play className="w-4 h-4 text-purple-400 fill-purple-400/20" /> Watch Workspace
              </button>
            </div>

            {/* Social Trust Metrics */}
            <div className="pt-6 border-t border-slate-900/60 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <img
                    key={i}
                    className="w-8 h-8 rounded-full border border-slate-900 bg-slate-800"
                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=user${i}`}
                    alt="Traveler avatar"
                  />
                ))}
              </div>
              <div className="text-sm text-slate-400 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-500">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                  ))}
                  <span className="text-white font-semibold ml-1">5.0</span>
                </div>
                <span>Loved by <span className="text-white font-medium">10,000+</span> global adventurers</span>
              </div>
            </div>
          </div>

          {/* Right Side 3D Globe */}
          <div className="lg:col-span-6 w-full h-[400px] sm:h-[500px]">
            <Globe />
          </div>

        </div>
      </section>

      {/* SECTION 2: TRUST METRICS */}
      <section className="py-16 border-y border-slate-900/60 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { stat: "10,000+", label: "Trips Planned" },
              { stat: "95%", label: "Satisfaction Rate" },
              { stat: "50+", label: "Destinations Live" },
              { stat: "6", label: "Collaborative AI Agents" }
            ].map((metric, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-3xl sm:text-4xl font-heading font-black text-transparent bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text">
                  {metric.stat}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 font-medium uppercase tracking-wider">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: FEATURES */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-purple-400">Features Matrix</h2>
          <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight">Everything You Need for a Seamless Voyage</h3>
          <p className="text-slate-400 text-sm sm:text-base">
            Our multi-agent neural network covers every dimension of travel logistics, offering state-of-the-art trip planning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Compass, title: "Personalized Itineraries", desc: "Day-by-day activity sequencing compiled dynamically based on your budget, timeframe, and interests." },
            { icon: DollarSign, title: "Budget Optimization", desc: "Rigorous estimates covering flights, lodging, street dining, transit, and entry passes." },
            { icon: Hotel, title: "Hotel Recommendations", desc: "Curated accommodation options across Budget, Mid-range, and Luxury tiers with pricing and descriptions." },
            { icon: ShieldAlert, title: "Local Safety Insights", desc: "Guardrails highlighting common local scams, taxi tricks, pickpocket hubs, and hidden gems." },
            { icon: MessageSquare, title: "Conversational Copilot", desc: "Dynamic adjustment chat where you can type instructions to add events, trim costs, or regenerate days." },
            { icon: Activity, title: "Trip Health Score", desc: "AI audit of walking fatigue, cultural exposure, budget sanity, and itinerary pacing." }
          ].map((feat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <feat.icon className="w-5 h-5" />
                </div>
                <h4 className="font-heading font-bold text-lg text-slate-100">{feat.title}</h4>
                <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-slate-950/30 border-y border-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-blue-400">System Workflow</h2>
            <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight">How TravelCopilot Works</h3>
            <p className="text-slate-400 text-sm sm:text-base">
              A chronological view of our automated multi-agent compilation system.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative">
            {/* Timeline connectors */}
            <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-0.5 bg-slate-900 -translate-y-12 z-0"></div>

            {[
              { step: "1", title: "Enter Parameters", desc: "Select destination, length of stay, financial tier, and your personal travel interests." },
              { step: "2", title: "Schedule Orchestration", desc: "The Planner agent sets system instructions and launches specialized sub-agents concurrently." },
              { step: "3", title: "Multi-Agent Sync", desc: "Agents compile detailed daily schedules, lodging suggestions, budget matrices, and scam reports." },
              { step: "4", title: "Health Audit", desc: "The TripHealth auditor reviews the combined schedule to score pacing, exhaustion, and cost balance." },
              { step: "5", title: "Dynamic Adjust", desc: "Interact via the Copilot Chat to dynamically update itineraries and export final schedules." }
            ].map((step, idx) => (
              <div key={idx} className="space-y-4 relative z-10 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full border border-purple-500/30 bg-slate-950 flex items-center justify-center font-heading font-bold text-purple-400 shadow-lg shadow-purple-500/10">
                  {step.step}
                </div>
                <h4 className="font-heading font-bold text-base text-slate-100">{step.title}</h4>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xs">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: AI AGENTS SHOWCASE */}
      <section id="agents" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-purple-400">The Neural Team</h2>
          <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight">Powered by Specialized AI Agents</h3>
          <p className="text-slate-400 text-sm sm:text-base">
            Each agent handles a specific dimension of your journey, collaborating under the Planner Agent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: "Planner Agent", role: "Orchestrator", desc: "Acts as the team general, translating user preferences and scheduling sub-agents in parallel.", color: "from-purple-500/10 to-purple-600/5", border: "hover:border-purple-500/30" },
            { name: "Itinerary Agent", role: "Time Planner", desc: "Designs day-by-day, hour-by-hour activity cards, ensuring optimal geographic mapping of destinations.", color: "from-blue-500/10 to-blue-600/5", border: "hover:border-blue-500/30" },
            { name: "Budget Agent", role: "Financial Estimator", desc: "Generates cost breakdowns for flights, hotels, food, local transport, and tickets based on your budget tier.", color: "from-emerald-500/10 to-emerald-600/5", border: "hover:border-emerald-500/30" },
            { name: "Hotel Agent", role: "Booking Expert", desc: "Searches and catalogs lodging options, formatting suggestions under budget, mid-range, and luxury tiers.", color: "from-amber-500/10 to-amber-600/5", border: "hover:border-amber-500/30" },
            { name: "Local Tips Agent", role: "Street Guide", desc: "Exposes tourist trap locations, pickpocket areas, local cuisines, and transit hacks for the city.", color: "from-rose-500/10 to-rose-600/5", border: "hover:border-rose-500/30" },
            { name: "Trip Health Agent", role: "Audit Inspector", desc: "Runs calculations across walking step fatigue, budgeting, and diversity of events, outputting recommendations and a health score.", color: "from-cyan-500/10 to-cyan-600/5", border: "hover:border-cyan-500/30" }
          ].map((agent, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.02 }}
              className={`p-6 rounded-2xl border border-slate-900 bg-gradient-to-br ${agent.color} transition-all duration-300 ${agent.border}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-heading font-extrabold text-lg text-slate-100">{agent.name}</h4>
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-slate-900 text-slate-400">
                    {agent.role}
                  </span>
                </div>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{agent.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 6: WORKSPACE PREVIEW */}
      <section id="preview" className="py-24 bg-slate-950/20 border-t border-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-purple-400">Workspace Dashboard</h2>
            <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight">Your Dashboard in Action</h3>
            <p className="text-slate-400 text-sm sm:text-base">
              A glimpse at our glassmorphic planner workspace where itineraries are customized in real time.
            </p>
          </div>

          <div className="glass-panel p-2 sm:p-4 rounded-2xl shadow-2xl border border-slate-800/80 max-w-5xl mx-auto overflow-hidden">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/80 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                <span className="ml-2 font-mono text-[10px]">travelcopilot-workspace.config</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-900">Connected</span>
              </div>
            </div>

            {/* Dashboard Mock Grid */}
            <div className="grid grid-cols-12 gap-3 p-3 bg-slate-950/40 min-h-[300px]">
              {/* Left sidebar */}
              <div className="col-span-3 hidden md:block space-y-2 border-r border-slate-900/80 pr-3">
                <div className="p-2 rounded bg-purple-500/10 text-purple-300 font-medium text-xs flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" /> Core Workspace
                </div>
                <div className="p-2 rounded hover:bg-slate-900 text-slate-400 hover:text-white text-xs flex items-center gap-2 cursor-pointer transition-colors">
                  <Calendar className="w-3.5 h-3.5" /> My Saved Trips
                </div>
                <div className="p-2 rounded hover:bg-slate-900 text-slate-400 hover:text-white text-xs flex items-center gap-2 cursor-pointer transition-colors">
                  <Layers className="w-3.5 h-3.5" /> Multi-Agent Log
                </div>
              </div>

              {/* Main Content Area */}
              <div className="col-span-12 md:col-span-9 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-heading font-bold text-sm">Tokyo Family Expedition</h4>
                    <span className="text-[10px] text-slate-500">5 Days • Medium Budget • Food, Culture</span>
                  </div>
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-1 rounded flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" /> Health: 94/100
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/40">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Flights & Transit</div>
                    <div className="text-sm font-bold mt-1">$680 USD</div>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/40">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Accommodation</div>
                    <div className="text-sm font-bold mt-1">$480 USD</div>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/40">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Activities & Tickets</div>
                    <div className="text-sm font-bold mt-1">$150 USD</div>
                  </div>
                </div>

                <div className="bg-slate-900/30 rounded-lg p-3 border border-slate-800/45 space-y-2">
                  <div className="text-xs font-bold flex items-center gap-1"><MapPin className="w-3 h-3 text-purple-400" /> Day 1 Activities</div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] bg-slate-900/80 p-2 rounded flex justify-between">
                      <span>09:00 AM - Explore Sensō-ji Temple in Asakusa</span>
                      <span className="text-slate-500">Free</span>
                    </div>
                    <div className="text-[11px] bg-slate-900/80 p-2 rounded flex justify-between">
                      <span>01:00 PM - Tokyo National Museum Tour</span>
                      <span className="text-purple-400">$10</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: TESTIMONIALS */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-purple-400">User Reviews</h2>
          <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight">Approved by Travelers Around the Globe</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { quote: "This is the Linear of travel tools. I planned a full 7-day trip to Tokyo in minutes, and the local scam warning was spot on when a tout approached us in Shinjuku.", user: "Nathalie K.", location: "Berlin", role: "Product Manager" },
            { quote: "The Multi-Agent architecture is awesome. I asked the Copilot chat to 'reduce hotel costs and swap Day 3 to outdoor trails,' and the budget and fatigue metrics updated instantly.", user: "Aleksei M.", location: "San Francisco", role: "GenAI Engineer" },
            { quote: "Stunning UI, smooth interactions. The Trip Health Score is a game-changer; it flagged that my Day 2 was too packed with walking, saving our feet from blisters.", user: "Elena R.", location: "Madrid", role: "Travel Blogger" }
          ].map((t, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-6">
              <p className="text-slate-300 text-sm sm:text-base italic leading-relaxed">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-900">
                <img
                  className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700"
                  src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${t.user}`}
                  alt="User Avatar"
                />
                <div>
                  <h5 className="text-sm font-bold text-slate-100">{t.user}</h5>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{t.role} • {t.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 8: PREMIUM CTA */}
      <section className="relative py-28 overflow-hidden bg-gradient-to-br from-slate-950 via-[#0a0520] to-slate-950 border-t border-slate-900/60">
        {/* Animated Clouds Background */}
        <div className="absolute inset-0 opacity-15 pointer-events-none z-0">
          <div className="absolute top-10 left-10 w-44 h-24 rounded-full bg-white blur-xl animate-clouds"></div>
          <div className="absolute bottom-16 right-12 w-64 h-32 rounded-full bg-white blur-2xl animate-clouds"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 space-y-8">
          <Bot className="w-12 h-12 text-purple-400 mx-auto animate-bounce" />
          <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight">
            Ready to Plan Your Next Masterpiece Journey?
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Create an account, harness our Custom Multi-Agent intelligence, and navigate the globe with absolute confidence.
          </p>
          <div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-heading font-bold px-8 py-4 rounded-xl shadow-2xl shadow-purple-500/20 hover:scale-103 hover:shadow-purple-500/35 transition-all text-sm uppercase tracking-wider"
            >
              Start Planning For Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9: FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900/60 py-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-purple-500" />
              <span className="font-heading font-bold text-sm tracking-tight text-white">
                TravelCopilot AI
              </span>
            </Link>
            <p className="max-w-xs text-slate-500 leading-relaxed">
              Precision travel itinerary compiling powered by modular GenAI agents.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-slate-400 uppercase tracking-wider mb-3">Product</h5>
            <ul className="space-y-2">
              <li><a href="#features" className="hover:text-slate-300">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-slate-300">Workflow</a></li>
              <li><a href="#agents" className="hover:text-slate-300">AI Agents</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-400 uppercase tracking-wider mb-3">Security</h5>
            <ul className="space-y-2">
              <li><span className="hover:text-slate-300">Rate Limiter active</span></li>
              <li><span className="hover:text-slate-300">Helmet enabled</span></li>
              <li><span className="hover:text-slate-300">Google OAuth 2.0</span></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-400 uppercase tracking-wider mb-3">Legal</h5>
            <ul className="space-y-2">
              <li><span className="hover:text-slate-300">Terms of Service</span></li>
              <li><span className="hover:text-slate-300">Privacy Policy</span></li>
              <li><span className="hover:text-slate-300">Cookie Settings</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900/60 text-center">
          <p>© {new Date().getFullYear()} TravelCopilot AI Inc. All rights reserved. Made by Google DeepMind Advanced Agentic Coding.</p>
        </div>
      </footer>
    </div>
  );
}
