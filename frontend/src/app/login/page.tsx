"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import apiService from "../../services/api";
import { Compass, Bot, Shield, User, Mail, Lock, Sparkles } from "lucide-react";

export default function LoginPage() {
  const { loginCredentials, signupCredentials, loginMock, loginWithGoogleToken, loading } = useAuth();

  // Toggle states
  const [isSignUp, setIsSignUp] = useState(false);

  // Form input states
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Google OAuth Config State
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);

  // Fetch oauth client ID configuration from backend config endpoint
  useEffect(() => {
    apiService.getAuthConfig()
      .then((res) => {
        if (res.googleClientId) {
          setGoogleClientId(res.googleClientId);
        }
      })
      .catch((err) => console.error("Failed to load Auth Config parameters:", err));
  }, []);

  // Dynamically load Google GSI client scripts and render Google Sign-in button
  useEffect(() => {
    if (!googleClientId) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      const g = (window as any).google;
      if (g && g.accounts) {
        g.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response: any) => {
            if (response.credential) {
              loginWithGoogleToken(response.credential);
            }
          }
        });

        const btnContainer = document.getElementById("google-signin-btn");
        if (btnContainer) {
          g.accounts.id.renderButton(btnContainer, {
            theme: "filled_blue",
            size: "large",
            width: 320,
            text: "continue_with"
          });
        }
      }
    };

    return () => {
      try {
        document.body.removeChild(script);
      } catch (e) {
        // script might have been removed already
      }
    };
  }, [googleClientId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && !name)) {
      setError("Please fill in all required fields");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      if (isSignUp) {
        await signupCredentials(email, password, name);
      } else {
        await loginCredentials(email, password);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleMockTrigger = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const mockGoogleToken = `mock_token_${email}_${name}`;
      await loginWithGoogleToken(mockGoogleToken);
    } catch (err: any) {
      setError(err.message || "Failed to authenticate with Google");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 flex flex-col justify-center items-center px-4 overflow-hidden">
      {/* Background glowing decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] glow-purple pointer-events-none"></div>

      <div className="w-full max-w-md z-10 space-y-6">

        {/* Header Branding */}
        <div className="flex flex-col items-center text-center space-y-2">
          <Link href="/" className="flex items-center gap-2">
            <Compass className="w-9 h-9 text-purple-500 animate-spin-slow" />
            <span className="font-heading font-black text-2xl tracking-tight bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              TravelCopilot AI
            </span>
          </Link>
          <h2 className="text-xl sm:text-2xl font-heading font-extrabold tracking-tight">
            {isSignUp ? "Create a New Workspace" : "Welcome to the Workspace"}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            {isSignUp ? "Sign up to start planning personalized itineraries." : "Sign in to manage and edit your itineraries."}
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800/80 shadow-2xl space-y-5">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg font-medium text-center">
              {error}
            </div>
          )}

          {/* CREDENTIALS LOGIN/SIGNUP FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label htmlFor="name-input" className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-purple-400" /> Full Name
                </label>
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-sm transition-colors"
                  required={isSignUp}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email-input" className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" /> Email Address
              </label>
              <input
                id="email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-sm transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password-input" className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" /> Password
              </label>
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-slate-950 border border-slate-850 focus:border-purple-500/80 focus:outline-none rounded-lg px-3 py-2 text-sm transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium py-3 rounded-lg text-sm shadow-lg hover:shadow-purple-500/10 hover:scale-101 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {isSubmitting || loading ? "Processing..." : isSignUp ? "Create Account" : "Sign In to Workspace"}
            </button>
          </form>

          {/* Toggle link */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="text-xs text-purple-400 hover:text-purple-300 font-medium hover:underline transition-colors"
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800/80"></div>
            </div>
            <span className="relative px-3 bg-[#0d1527] text-[9px] text-slate-500 uppercase tracking-widest font-bold">Or social connect</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            {googleClientId ? (
              <div className="w-full flex justify-center min-h-[40px] pt-1">
                <div id="google-signin-btn"></div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleMockTrigger}
                disabled={isSubmitting || loading}
                className="w-full inline-flex items-center justify-center gap-2 border border-slate-800 hover:bg-slate-900/60 bg-slate-900/20 py-2.5 rounded-lg text-xs transition-all text-slate-200 font-medium"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Continue with Google
              </button>
            )}


          </div>

        </div>

        {/* Security badge footer */}
        <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-500 font-semibold uppercase tracking-wider">
          <Shield className="w-3.5 h-3.5 text-emerald-500" /> Hashed Passwords & AES-256 JWT Guardrails Active
        </div>

      </div>
    </div>
  );
}
