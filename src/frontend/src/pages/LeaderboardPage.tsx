import { Monitor, RefreshCw, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";
import CountdownTimer from "../components/CountdownTimer";
import GoldParticles from "../components/GoldParticles";
import Leaderboard from "../components/Leaderboard";
import Navbar from "../components/Navbar";
import {
  useGetActiveContestants,
  useGetActiveRounds,
  useGetJudgeScoresForRound,
  useGetVotesForRound,
} from "../hooks/useQueries";

export default function LeaderboardPage() {
  const prevRanksRef = useRef<Record<string, number>>({});

  const { data: contestants = [] } = useGetActiveContestants();
  const { data: rounds = [] } = useGetActiveRounds();
  const activeRound = rounds.find((r) => r.votingOpen) || rounds[0] || null;

  const { data: votes = [] } = useGetVotesForRound(activeRound?.id || null);
  const { data: judgeScores = [] } = useGetJudgeScoresForRound(
    activeRound?.id || null,
  );

  const displayContestants =
    contestants.length > 0
      ? contestants
      : ([
          {
            id: "demo-1",
            name: "Arjun Sharma",
            bio: "Soulful vocalist",
            isActive: true,
            photo: {
              getDirectURL: () =>
                "/assets/generated/contestant-1.dim_400x500.jpg",
            },
          },
          {
            id: "demo-2",
            name: "Priya Kapoor",
            bio: "Pop singer",
            isActive: true,
            photo: {
              getDirectURL: () =>
                "/assets/generated/contestant-2.dim_400x500.jpg",
            },
          },
          {
            id: "demo-3",
            name: "Rohan Verma",
            bio: "Rock guitarist",
            isActive: true,
            photo: {
              getDirectURL: () =>
                "/assets/generated/contestant-3.dim_400x500.jpg",
            },
          },
        ] as any[]);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0B0B0C" }}
      data-ocid="leaderboard.page"
    >
      <Navbar />

      {/* Hero */}
      <section
        className="relative py-20 px-6 text-center overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(215,179,90,0.05) 0%, transparent 100%)",
        }}
      >
        <GoldParticles count={30} />
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
            style={{
              background: "rgba(215,179,90,0.1)",
              color: "#D7B35A",
              border: "1px solid rgba(215,179,90,0.3)",
            }}
          >
            <Trophy className="w-3.5 h-3.5" />
            Live Rankings
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold"
            style={{
              background:
                "linear-gradient(135deg, #ffffff 0%, #E6C777 50%, #D7B35A 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            LEADERBOARD
          </motion.h1>
          {activeRound && (
            <div className="flex items-center justify-center gap-4 mt-4">
              <span
                className="text-lg font-semibold"
                style={{ color: "#B7BCC5" }}
              >
                {activeRound.name}
              </span>
              {activeRound.endTimeMs && (
                <CountdownTimer endTimeMs={activeRound.endTimeMs} />
              )}
            </div>
          )}
          <div
            className="flex items-center justify-center gap-2 mt-3 text-xs"
            style={{ color: "#8D929B" }}
          >
            <RefreshCw className="w-3 h-3" />
            Updates every 3 seconds • <Monitor className="w-3 h-3" />{" "}
            Projector-optimized
          </div>
        </div>
      </section>

      {/* Round weight info */}
      {activeRound && (
        <div className="max-w-4xl mx-auto w-full px-6 mb-4">
          <div
            className="flex flex-wrap items-center gap-4 justify-center px-6 py-3 rounded-xl"
            style={{
              background: "rgba(26,27,30,0.6)",
              border: "1px solid rgba(215,179,90,0.15)",
            }}
          >
            <div className="text-sm" style={{ color: "#8D929B" }}>
              <span style={{ color: "#D7B35A" }} className="font-bold">
                Judges
              </span>
              : {activeRound.judgeWeightPct}% &nbsp;&nbsp;·&nbsp;&nbsp;
              <span style={{ color: "#21D07A" }} className="font-bold">
                Audience
              </span>
              : {activeRound.audienceWeightPct}%
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-12">
        <Leaderboard
          contestants={displayContestants}
          votes={votes}
          judgeScores={judgeScores}
          round={activeRound}
          previousRanks={prevRanksRef.current}
        />
      </main>

      {/* Footer minimal */}
      <div
        className="py-4 text-center text-xs"
        style={{
          borderTop: "1px solid rgba(215,179,90,0.1)",
          color: "#8D929B",
        }}
      >
        INDIEFIED — Live Event Voting © {new Date().getFullYear()}
      </div>
    </div>
  );
}
