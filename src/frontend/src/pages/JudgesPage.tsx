import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CheckCircle, Loader2, Lock, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend";
import Footer from "../components/Footer";
import GoldParticles from "../components/GoldParticles";
import Navbar from "../components/Navbar";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetActiveContestants,
  useGetActiveRounds,
  useGetCallerUserRole,
  useGetJudgeScoresForRound,
} from "../hooks/useQueries";

interface ScoreEntry {
  talent: number;
  confidence: number;
  creativity: number;
  submitted: boolean;
  submitting: boolean;
}

// ─── Inline Judges Login Form ───────────────────────────────────────────────
function JudgesLoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      if (username === "judge" && password === "judge123") {
        onSuccess();
      } else {
        setError("Invalid username or password");
      }
      setLoading(false);
    }, 400);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0B0B0C" }}
    >
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 relative overflow-hidden">
        <GoldParticles count={20} />
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
          data-ocid="judges.login.card"
        >
          {/* Card */}
          <div
            className="rounded-3xl p-8 md:p-10"
            style={{
              background: "rgba(26,27,30,0.9)",
              border: "1px solid rgba(215,179,90,0.25)",
              boxShadow:
                "0 0 60px rgba(215,179,90,0.06), 0 24px 48px rgba(0,0,0,0.5)",
            }}
          >
            {/* Icon + Title */}
            <div className="text-center mb-8">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(215,179,90,0.15), rgba(230,199,119,0.08))",
                  border: "1px solid rgba(215,179,90,0.3)",
                }}
              >
                <Lock className="w-7 h-7" style={{ color: "#D7B35A" }} />
              </div>
              <h2
                className="text-2xl font-bold mb-1"
                style={{
                  background: "linear-gradient(135deg, #ffffff, #E6C777)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Judges Panel
              </h2>
              <p className="text-sm" style={{ color: "#8D929B" }}>
                Sign in to score contestants
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleLogin}
              className="space-y-5"
              data-ocid="judges.login.modal"
            >
              <div>
                <Label
                  htmlFor="judge-username"
                  className="block mb-1.5 text-sm font-medium"
                  style={{ color: "#B7BCC5" }}
                >
                  Username
                </Label>
                <Input
                  id="judge-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                  data-ocid="judges.login.input"
                  className="h-12 rounded-xl text-white placeholder:text-[#555] focus-visible:ring-1"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(215,179,90,0.2)",
                  }}
                />
              </div>

              <div>
                <Label
                  htmlFor="judge-password"
                  className="block mb-1.5 text-sm font-medium"
                  style={{ color: "#B7BCC5" }}
                >
                  Password
                </Label>
                <Input
                  id="judge-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  data-ocid="judges.login.input"
                  className="h-12 rounded-xl text-white placeholder:text-[#555] focus-visible:ring-1"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(215,179,90,0.2)",
                  }}
                />
              </div>

              {/* Error message */}
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm px-4 py-2.5 rounded-xl"
                  style={{
                    color: "#E04B4B",
                    background: "rgba(224,75,75,0.08)",
                    border: "1px solid rgba(224,75,75,0.2)",
                  }}
                  data-ocid="judges.login.error_state"
                >
                  {error}
                </motion.p>
              )}

              <Button
                type="submit"
                disabled={loading}
                data-ocid="judges.login.submit_button"
                className="w-full h-12 rounded-full font-bold text-base uppercase tracking-wider mt-2"
                style={{
                  background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                  color: "#0B0B0C",
                }}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}

// ─── Main Judges Page ────────────────────────────────────────────────────────
export default function JudgesPage() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();

  const [isJudgeLoggedIn, setIsJudgeLoggedIn] = useState(false);

  const { data: contestants = [] } = useGetActiveContestants();
  const { data: rounds = [] } = useGetActiveRounds();
  const activeRound = rounds.find((r) => r.isActive) || rounds[0] || null;
  const { data: judgeScores = [] } = useGetJudgeScoresForRound(
    activeRound?.id || null,
  );

  const [scores, setScores] = useState<Record<string, ScoreEntry>>({});

  // ── Show login form if not locally authenticated ──
  if (!isJudgeLoggedIn) {
    return <JudgesLoginForm onSuccess={() => setIsJudgeLoggedIn(true)} />;
  }

  const getScore = (contestantId: string): ScoreEntry => {
    return (
      scores[contestantId] || {
        talent: 7,
        confidence: 7,
        creativity: 7,
        submitted: false,
        submitting: false,
      }
    );
  };

  const updateScore = (
    contestantId: string,
    field: keyof Pick<ScoreEntry, "talent" | "confidence" | "creativity">,
    value: number,
  ) => {
    setScores((prev) => ({
      ...prev,
      [contestantId]: {
        ...getScore(contestantId),
        [field]: value,
        submitted: false,
      },
    }));
  };

  const submitScore = async (contestantId: string) => {
    if (!actor || !activeRound || !identity) return;
    const score = getScore(contestantId);
    setScores((prev) => ({
      ...prev,
      [contestantId]: { ...score, submitting: true },
    }));
    try {
      const judgeId = identity.getPrincipal().toString();
      await actor.submitJudgeScore(
        activeRound.id,
        contestantId,
        judgeId,
        score.talent,
        score.confidence,
        score.creativity,
      );
      setScores((prev) => ({
        ...prev,
        [contestantId]: { ...score, submitted: true, submitting: false },
      }));
      toast.success("Score submitted!");
    } catch (err: any) {
      setScores((prev) => ({
        ...prev,
        [contestantId]: { ...score, submitting: false },
      }));
      toast.error(err?.message || "Failed to submit score.");
    }
  };

  const getPreviousScore = (contestantId: string) => {
    if (!identity) return null;
    const judgeId = identity.getPrincipal().toString();
    return (
      judgeScores.find(
        (s) => s.contestantId === contestantId && s.judgeId === judgeId,
      ) || null
    );
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0B0B0C" }}
      data-ocid="judges.page"
    >
      <Navbar />

      {/* Header */}
      <section
        className="relative py-16 px-6 text-center overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(215,179,90,0.06) 0%, transparent 100%)",
        }}
      >
        <GoldParticles count={20} />
        <div className="relative z-10">
          <h1
            className="text-4xl md:text-5xl font-bold mb-2"
            style={{
              background: "linear-gradient(135deg, #ffffff, #E6C777)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Judges Panel
          </h1>
          {activeRound && (
            <p style={{ color: "#B7BCC5" }}>
              Scoring for:{" "}
              <span style={{ color: "#E6C777" }} className="font-semibold">
                {activeRound.name}
              </span>
            </p>
          )}
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-12">
        {!activeRound && (
          <div
            className="text-center py-16"
            style={{ color: "#8D929B" }}
            data-ocid="judges.empty_state"
          >
            <Star className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>No active round to score.</p>
          </div>
        )}

        {contestants.length === 0 && activeRound && (
          <div
            className="text-center py-16"
            style={{ color: "#8D929B" }}
            data-ocid="judges.empty_state"
          >
            <p>No active contestants in this round.</p>
          </div>
        )}

        <div className="space-y-6">
          {contestants.map((contestant, i) => {
            const score = getScore(contestant.id);
            const prevScore = getPreviousScore(contestant.id);
            const avg = (
              (score.talent + score.confidence + score.creativity) /
              3
            ).toFixed(1);

            return (
              <motion.div
                key={contestant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl p-6"
                style={{
                  background: "rgba(26,27,30,0.8)",
                  border: `1px solid ${score.submitted ? "rgba(33,208,122,0.4)" : "rgba(215,179,90,0.25)"}`,
                  boxShadow: score.submitted
                    ? "0 0 20px rgba(33,208,122,0.1)"
                    : "none",
                }}
                data-ocid={`judges.item.${i + 1}`}
              >
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={contestant.photo.getDirectURL()}
                    alt={contestant.name}
                    className="w-14 h-14 rounded-full object-cover flex-shrink-0"
                    style={{ border: "2px solid rgba(215,179,90,0.4)" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(contestant.name)}&background=1A1B1E&color=D7B35A&size=80`;
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white">
                      {contestant.name}
                    </h3>
                    <p className="text-sm" style={{ color: "#8D929B" }}>
                      {contestant.bio}
                    </p>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-3xl font-bold"
                      style={{
                        background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                      }}
                    >
                      {avg}
                    </div>
                    <div className="text-xs" style={{ color: "#8D929B" }}>
                      avg / 10
                    </div>
                  </div>
                </div>

                {/* Scoring sliders */}
                <div className="space-y-5">
                  {(
                    [
                      { key: "talent", label: "Talent", emoji: "🎭" },
                      { key: "confidence", label: "Confidence", emoji: "🔥" },
                      { key: "creativity", label: "Creativity", emoji: "✨" },
                    ] as const
                  ).map(({ key, label, emoji }) => (
                    <div key={key}>
                      <div className="flex justify-between items-center mb-2">
                        <span
                          className="text-sm font-medium"
                          style={{ color: "#B7BCC5" }}
                        >
                          {emoji} {label}
                        </span>
                        <span
                          className="text-sm font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: "rgba(215,179,90,0.1)",
                            color: "#E6C777",
                            border: "1px solid rgba(215,179,90,0.3)",
                          }}
                        >
                          {score[key]}/10
                        </span>
                      </div>
                      <Slider
                        value={[score[key]]}
                        min={0}
                        max={10}
                        step={1}
                        onValueChange={(val) =>
                          updateScore(contestant.id, key, val[0])
                        }
                        data-ocid={`judges.${key}.${i + 1}`}
                        className="[&>span]:bg-gold"
                      />
                    </div>
                  ))}
                </div>

                {/* Previous score */}
                {prevScore && (
                  <div
                    className="mt-4 px-3 py-2 rounded-lg text-xs flex gap-4"
                    style={{
                      background: "rgba(215,179,90,0.05)",
                      color: "#8D929B",
                    }}
                  >
                    <span>
                      Previous: T:{prevScore.talent} C:{prevScore.confidence}{" "}
                      Cr:{prevScore.creativity}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mt-5">
                  <Button
                    onClick={() => submitScore(contestant.id)}
                    disabled={score.submitting || !activeRound}
                    data-ocid={`judges.submit_button.${i + 1}`}
                    className="flex-1 h-11 rounded-full font-bold uppercase tracking-wider"
                    style={{
                      background: score.submitted
                        ? "rgba(33,208,122,0.15)"
                        : "linear-gradient(135deg, #D7B35A, #E6C777)",
                      color: score.submitted ? "#21D07A" : "#0B0B0C",
                      border: score.submitted
                        ? "1px solid rgba(33,208,122,0.4)"
                        : "none",
                    }}
                  >
                    {score.submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : score.submitted ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submitted
                      </>
                    ) : (
                      "Submit Score"
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
