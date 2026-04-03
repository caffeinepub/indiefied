import confetti from "canvas-confetti";
import { ChevronLeft, ChevronRight, Wifi } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { VoteType } from "../backend";
import CountdownTimer from "../components/CountdownTimer";
import Footer from "../components/Footer";
import GoldParticles from "../components/GoldParticles";
import Navbar from "../components/Navbar";
import VoteButtons from "../components/VoteButtons";
import {
  useGetActiveContestants,
  useGetActiveRounds,
  useGetVotesForRound,
} from "../hooks/useQueries";

export default function VotingPage() {
  const [activeContestantIdx, setActiveContestantIdx] = useState(0);
  const [votedMap, setVotedMap] = useState<Record<string, boolean>>({});
  const superWowTriggered = useRef<Set<string>>(new Set());

  const { data: contestants = [] } = useGetActiveContestants();
  const { data: rounds = [] } = useGetActiveRounds();
  const activeRound = rounds.find((r) => r.votingOpen) || rounds[0] || null;

  const { data: votes = [] } = useGetVotesForRound(activeRound?.id || null);

  const computeStats = useCallback(
    (contestantId: string) => {
      const cVotes = votes.filter((v) => v.contestantId === contestantId);
      const wowCount = cVotes.filter(
        (v) => v.voteType === (VoteType.wow as any),
      ).length;
      const gharJaoCount = cVotes.filter(
        (v) => v.voteType === (VoteType.gharJao as any),
      ).length;
      const total = cVotes.length;
      const wowPct = total > 0 ? (wowCount / total) * 100 : 0;
      return { wowCount, gharJaoCount, total, wowPct };
    },
    [votes],
  );

  // Load voted state from localStorage
  const activeRoundId = activeRound?.id;
  const contestantIds = contestants.map((c) => c.id).join(",");
  useEffect(() => {
    if (!activeRoundId) return;
    const map: Record<string, boolean> = {};
    for (const id of contestantIds.split(",").filter(Boolean)) {
      const key = `voted_round_${activeRoundId}_${id}`;
      if (localStorage.getItem(key)) map[id] = true;
    }
    setVotedMap(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoundId, contestantIds]);

  const activeContestant = contestants[activeContestantIdx] || null;

  // Trigger SUPER WOW effect when threshold crossed
  useEffect(() => {
    if (!activeContestant) return;
    const stats = computeStats(activeContestant.id);
    const key = `${activeRoundId}_${activeContestant.id}`;
    if (
      stats.wowPct > 80 &&
      stats.total > 0 &&
      !superWowTriggered.current.has(key)
    ) {
      superWowTriggered.current.add(key);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 },
        colors: ["#D7B35A", "#21D07A", "#ffffff", "#E6C777"],
      });
      setTimeout(() => {
        confetti({
          particleCount: 100,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#D7B35A", "#E6C777"],
        });
        confetti({
          particleCount: 100,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#D7B35A", "#E6C777"],
        });
      }, 300);
    }
  }, [activeContestant, computeStats, activeRoundId]);

  const stats = activeContestant
    ? computeStats(activeContestant.id)
    : { wowCount: 0, gharJaoCount: 0, total: 0, wowPct: 0 };
  const isSuperWow = stats.wowPct > 80 && stats.total > 0;

  const hasVotedForActive = activeContestant
    ? !!votedMap[activeContestant.id]
    : false;

  const handleVoted = () => {
    if (activeContestant) {
      setVotedMap((prev) => ({ ...prev, [activeContestant.id]: true }));
    }
  };

  // Demo data fallback
  const displayContestants =
    contestants.length > 0
      ? contestants
      : ([
          {
            id: "demo-1",
            name: "Arjun Sharma",
            bio: "Soulful vocalist from Mumbai",
            isActive: true,
            photo: {
              getDirectURL: () =>
                "/assets/generated/contestant-1.dim_400x500.jpg",
            },
          },
          {
            id: "demo-2",
            name: "Priya Kapoor",
            bio: "Pop singer & performer",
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

  const displayActive =
    displayContestants[activeContestantIdx] || displayContestants[0];

  const prevContestant = () =>
    setActiveContestantIdx(
      (p) => (p - 1 + displayContestants.length) % displayContestants.length,
    );
  const nextContestant = () =>
    setActiveContestantIdx((p) => (p + 1) % displayContestants.length);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0B0B0C" }}
      data-ocid="vote.page"
    >
      <Navbar />

      <main className="flex-1 flex flex-col max-w-lg mx-auto w-full px-4 py-8">
        {/* Round info */}
        {activeRound && (
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wifi className="w-4 h-4" style={{ color: "#21D07A" }} />
              <span
                className="text-sm font-semibold"
                style={{ color: "#B7BCC5" }}
              >
                {activeRound.name}
              </span>
            </div>
            {activeRound.endTimeMs && (
              <CountdownTimer endTimeMs={activeRound.endTimeMs} />
            )}
          </div>
        )}

        {!activeRound && (
          <div
            className="text-center py-8 rounded-2xl mb-6"
            style={{
              background: "rgba(26,27,30,0.8)",
              border: "1px solid rgba(215,179,90,0.2)",
            }}
            data-ocid="vote.empty_state"
          >
            <p style={{ color: "#8D929B" }}>
              No active voting round at this time.
            </p>
          </div>
        )}

        {/* Contestant display */}
        {displayActive && (
          <AnimatePresence mode="wait">
            <motion.div
              key={displayActive.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              {/* Card */}
              <div
                className="relative rounded-2xl overflow-hidden mb-6"
                style={{
                  border: `1px solid ${isSuperWow ? "rgba(215,179,90,0.8)" : "rgba(215,179,90,0.3)"}`,
                  boxShadow: isSuperWow
                    ? "0 0 40px rgba(215,179,90,0.4), 0 0 80px rgba(215,179,90,0.15)"
                    : "none",
                }}
                data-ocid="vote.card"
              >
                <div className="relative" style={{ paddingBottom: "75%" }}>
                  <img
                    src={displayActive.photo.getDirectURL()}
                    alt={displayActive.name}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(displayActive.name)}&background=1A1B1E&color=D7B35A&size=400`;
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(11,11,12,0.9) 0%, transparent 60%)",
                    }}
                  />

                  {isSuperWow && (
                    <div className="absolute inset-0 pointer-events-none">
                      <GoldParticles count={25} />
                    </div>
                  )}

                  {/* Super Wow Banner */}
                  {isSuperWow && (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute top-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full text-sm font-bold uppercase tracking-widest whitespace-nowrap"
                      style={{
                        background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                        color: "#0B0B0C",
                        boxShadow: "0 0 20px rgba(215,179,90,0.6)",
                      }}
                    >
                      ⭐ SUPER WOW! ⭐
                    </motion.div>
                  )}

                  <div className="absolute bottom-4 left-4 right-4">
                    <h2 className="text-2xl font-bold text-white">
                      {displayActive.name}
                    </h2>
                    <p className="text-sm" style={{ color: "#B7BCC5" }}>
                      {displayActive.bio}
                    </p>
                  </div>
                </div>

                {/* Live vote bar */}
                {stats.total > 0 && (
                  <div
                    className="px-4 py-3"
                    style={{ background: "rgba(26,27,30,0.9)" }}
                  >
                    <div
                      className="flex justify-between text-xs mb-1.5"
                      style={{ color: "#8D929B" }}
                    >
                      <span>
                        🔥 Wow {stats.wowCount} ({stats.wowPct.toFixed(0)}%)
                      </span>
                      <span>🚫 Ghar Jao {stats.gharJaoCount}</span>
                    </div>
                    <div
                      className="h-2.5 rounded-full overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.08)" }}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: "linear-gradient(90deg,#D7B35A,#E6C777)",
                        }}
                        animate={{ width: `${stats.wowPct}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <p
                      className="text-center text-xs mt-1"
                      style={{ color: "#8D929B" }}
                    >
                      {stats.total} total votes
                    </p>
                  </div>
                )}
              </div>

              {/* Navigation */}
              {displayContestants.length > 1 && (
                <div className="flex items-center justify-between mb-6">
                  <button
                    type="button"
                    onClick={prevContestant}
                    data-ocid="vote.pagination_prev"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
                    style={{
                      background: "rgba(215,179,90,0.1)",
                      color: "#D7B35A",
                      border: "1px solid rgba(215,179,90,0.3)",
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <div className="flex gap-1.5">
                    {displayContestants.map((c: any, i: number) => (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => setActiveContestantIdx(i)}
                        className="h-2 rounded-full transition-all"
                        aria-label={`Contestant ${i + 1}`}
                        style={{
                          background:
                            i === activeContestantIdx
                              ? "#D7B35A"
                              : "rgba(215,179,90,0.3)",
                          width: i === activeContestantIdx ? "24px" : "8px",
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={nextContestant}
                    data-ocid="vote.pagination_next"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
                    style={{
                      background: "rgba(215,179,90,0.1)",
                      color: "#D7B35A",
                      border: "1px solid rgba(215,179,90,0.3)",
                    }}
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Vote Buttons */}
              {activeRound ? (
                <VoteButtons
                  contestant={activeContestant || displayActive}
                  roundId={activeRound.id}
                  votes={stats}
                  hasVoted={hasVotedForActive}
                  onVoted={handleVoted}
                />
              ) : (
                <div className="text-center py-4" style={{ color: "#8D929B" }}>
                  Voting is not open right now.
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <Footer />
    </div>
  );
}
