import { ArrowLeft, Loader2, Mic, Shield, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoldParticles from "../components/GoldParticles";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginStatus, identity } = useInternetIdentity();
  const [error, setError] = useState<string | null>(null);

  const isLoggingIn = loginStatus === "logging-in";
  const isAuthenticated = !!identity;

  const handleLogin = async () => {
    setError(null);
    try {
      await login();
      navigate("/");
    } catch (err: any) {
      setError(err?.message || "Login failed. Please try again.");
    }
  };

  if (isAuthenticated) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#0B0B0C" }}
      >
        <div className="text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{
              background: "rgba(33,208,122,0.15)",
              border: "1px solid rgba(33,208,122,0.4)",
            }}
          >
            <Shield className="w-8 h-8" style={{ color: "#21D07A" }} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            You're signed in!
          </h2>
          <p className="mb-6" style={{ color: "#8D929B" }}>
            Welcome back to INDIEFIED.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              to="/admin"
              data-ocid="login.admin_button"
              className="px-6 py-2.5 rounded-full text-sm font-bold"
              style={{
                background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                color: "#0B0B0C",
              }}
            >
              Admin Panel
            </Link>
            <Link
              to="/judges"
              data-ocid="login.judges_button"
              className="px-6 py-2.5 rounded-full text-sm font-bold"
              style={{
                background: "rgba(215,179,90,0.1)",
                color: "#E6C777",
                border: "1px solid rgba(215,179,90,0.3)",
              }}
            >
              Judges Panel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "#0B0B0C" }}
      data-ocid="login.page"
    >
      <GoldParticles count={30} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Back link */}
        <Link
          to="/"
          data-ocid="login.link"
          className="inline-flex items-center gap-2 text-sm mb-8 transition-colors hover:text-primary"
          style={{ color: "#8D929B" }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Logo */}
        <div className="text-center mb-10">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{
              background: "linear-gradient(135deg, #D7B35A, #E6C777)",
              boxShadow: "0 0 30px rgba(215,179,90,0.4)",
            }}
          >
            <Mic className="w-8 h-8 text-black" />
          </div>
          <h1
            className="text-4xl font-bold mb-2"
            style={{
              background: "linear-gradient(135deg, #D7B35A, #E6C777)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            INDIEFIED
          </h1>
          <p className="text-sm" style={{ color: "#8D929B" }}>
            Sign in to access Admin & Judges panels
          </p>
        </div>

        {/* Login Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(26,27,30,0.95)",
            border: "1px solid rgba(215,179,90,0.25)",
            boxShadow: "0 0 40px rgba(215,179,90,0.08)",
          }}
          data-ocid="login.card"
        >
          <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-sm mb-8" style={{ color: "#8D929B" }}>
            Sign in with your Internet Identity to continue.
          </p>

          {/* Role info */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              {
                icon: Shield,
                label: "Admin",
                desc: "Full control",
                color: "#D7B35A",
              },
              {
                icon: Users,
                label: "Judge",
                desc: "Score contestants",
                color: "#21D07A",
              },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${color}33`,
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}18` }}
                >
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {label}
                  </div>
                  <div className="text-xs" style={{ color: "#8D929B" }}>
                    {desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoggingIn}
            data-ocid="login.submit_button"
            className="w-full h-14 rounded-full font-bold text-base uppercase tracking-wider transition-all hover:scale-[1.02] disabled:opacity-60 flex items-center justify-center gap-3"
            style={{
              background: "linear-gradient(135deg, #D7B35A, #E6C777)",
              color: "#0B0B0C",
              boxShadow: "0 0 30px rgba(215,179,90,0.3)",
            }}
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Signing in...
              </>
            ) : (
              <>🔐 Sign In with Internet Identity</>
            )}
          </button>

          {error && (
            <p
              className="mt-4 text-center text-sm px-4 py-2 rounded-lg"
              style={{
                background: "rgba(224,75,75,0.1)",
                color: "#E04B4B",
                border: "1px solid rgba(224,75,75,0.3)",
              }}
              data-ocid="login.error_state"
            >
              {error}
            </p>
          )}

          <p className="text-center text-xs mt-6" style={{ color: "#8D929B" }}>
            New here?{" "}
            <a
              href="https://identity.ic0.app"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
              style={{ color: "#D7B35A" }}
            >
              Create an Internet Identity
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
