import { useQueryClient } from "@tanstack/react-query";
import { Menu, Mic, Radio, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Navbar() {
  const location = useLocation();
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error("Login error:", error);
        if (error.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const navLinks = [
    { href: "/", label: "Live Events" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/vote", label: "Vote Now" },
    { href: "/judges", label: "Judges" },
    { href: "/admin", label: "Admin" },
  ];

  const isActive = (href: string) => location.pathname === href;

  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: "rgba(11,11,12,0.95)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(215,179,90,0.2)",
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #D7B35A, #E6C777)" }}
          >
            <Mic className="w-4 h-4 text-black" />
          </div>
          <span
            className="text-xl font-bold tracking-widest"
            style={{
              background: "linear-gradient(135deg, #D7B35A, #E6C777)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            INDIEFIED
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-ocid="nav.link"
              className="relative px-4 py-2 text-sm font-medium transition-colors"
              style={{
                color: isActive(link.href) ? "#E6C777" : "#B7BCC5",
              }}
            >
              {link.label}
              {isActive(link.href) && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: "linear-gradient(90deg, #D7B35A, #E6C777)",
                  }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Auth + Live button */}
        <div className="hidden md:flex items-center gap-3">
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold animate-pulse"
            style={{
              background: "rgba(33,208,122,0.15)",
              color: "#21D07A",
              border: "1px solid rgba(33,208,122,0.3)",
            }}
          >
            <Radio className="w-3 h-3" />
            LIVE
          </div>
          <button
            type="button"
            onClick={handleAuth}
            disabled={isLoggingIn}
            data-ocid="nav.button"
            className="px-5 py-2 text-sm font-bold rounded-full transition-all hover:scale-105"
            style={{
              background: isAuthenticated
                ? "rgba(215,179,90,0.15)"
                : "linear-gradient(135deg, #D7B35A, #E6C777)",
              color: isAuthenticated ? "#E6C777" : "#0B0B0C",
              border: isAuthenticated
                ? "1px solid rgba(215,179,90,0.4)"
                : "none",
            }}
          >
            {isLoggingIn
              ? "Logging in..."
              : isAuthenticated
                ? "Sign Out"
                : "Sign In"}
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 text-foreground"
          data-ocid="nav.toggle"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              background: "rgba(11,11,12,0.98)",
              borderBottom: "1px solid rgba(215,179,90,0.2)",
            }}
            className="md:hidden overflow-hidden"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  data-ocid="nav.link"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    color: isActive(link.href) ? "#E6C777" : "#B7BCC5",
                    background: isActive(link.href)
                      ? "rgba(215,179,90,0.1)"
                      : "transparent",
                  }}
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  handleAuth();
                  setMobileOpen(false);
                }}
                disabled={isLoggingIn}
                data-ocid="nav.button"
                className="mt-2 px-5 py-2.5 text-sm font-bold rounded-full"
                style={{
                  background: isAuthenticated
                    ? "rgba(215,179,90,0.15)"
                    : "linear-gradient(135deg, #D7B35A, #E6C777)",
                  color: isAuthenticated ? "#E6C777" : "#0B0B0C",
                }}
              >
                {isLoggingIn
                  ? "Logging in..."
                  : isAuthenticated
                    ? "Sign Out"
                    : "Sign In"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
