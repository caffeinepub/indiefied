import { Minus, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { AudienceVote, Contestant, JudgeScore, Round } from "../backend";

interface ContestantScore {
  contestant: Contestant;
  audienceScore: number;
  judgeScore: number;
  combinedScore: number;
  wowCount: number;
  totalVotes: number;
  wowPct: number;
}

interface LeaderboardProps {
  contestants: Contestant[];
  votes: AudienceVote[];
  judgeScores: JudgeScore[];
  round: Round | null;
  previousRanks?: Record<string, number>;
}

function computeScores(
  contestants: Contestant[],
  votes: AudienceVote[],
  judgeScores: JudgeScore[],
  round: Round | null,
): ContestantScore[] {
  return contestants
    .filter((c) => c.isActive)
    .map((c) => {
      const cVotes = votes.filter((v) => v.contestantId === c.id);
      const wowCount = cVotes.filter(
        (v) => v.voteType === ("wow" as any),
      ).length;
      const totalVotes = cVotes.length;
      const wowPct = totalVotes > 0 ? (wowCount / totalVotes) * 100 : 0;
      const audienceScore = wowPct;

      const cJudgeScores = judgeScores.filter((s) => s.contestantId === c.id);
      let judgeScore = 0;
      if (cJudgeScores.length > 0) {
        const totalJudge = cJudgeScores.reduce(
          (acc, s) => acc + ((s.talent + s.confidence + s.creativity) / 3) * 10,
          0,
        );
        judgeScore = totalJudge / cJudgeScores.length;
      }

      const jw = round ? round.judgeWeightPct / 100 : 0.5;
      const aw = round ? round.audienceWeightPct / 100 : 0.5;
      const combinedScore = judgeScore * jw + audienceScore * aw;

      return {
        contestant: c,
        audienceScore,
        judgeScore,
        combinedScore,
        wowCount,
        totalVotes,
        wowPct,
      };
    })
    .sort((a, b) => b.combinedScore - a.combinedScore);
}

export default function Leaderboard({
  contestants,
  votes,
  judgeScores,
  round,
  previousRanks,
}: LeaderboardProps) {
  const scores = computeScores(contestants, votes, judgeScores, round);

  if (scores.length === 0) {
    return (
      <div className="text-center py-16" data-ocid="leaderboard.empty_state">
        <Trophy
          className="w-12 h-12 mx-auto mb-3"
          style={{ color: "#D7B35A" }}
        />
        <p style={{ color: "#8D929B" }}>No contestants yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-ocid="leaderboard.table">
      <AnimatePresence mode="popLayout">
        {scores.map((item, index) => {
          const rank = index + 1;
          const prevRank = previousRanks?.[item.contestant.id];
          const trend =
            prevRank === undefined
              ? null
              : prevRank > rank
                ? "up"
                : prevRank < rank
                  ? "down"
                  : "same";

          return (
            <motion.div
              key={item.contestant.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-4 px-4 py-3 rounded-xl"
              style={{
                background:
                  rank === 1 ? "rgba(215,179,90,0.08)" : "rgba(26,27,30,0.8)",
                border: `1px solid ${rank === 1 ? "rgba(215,179,90,0.4)" : "rgba(215,179,90,0.1)"}`,
              }}
              data-ocid={`leaderboard.item.${rank}`}
            >
              {/* Rank */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{
                  background:
                    rank === 1
                      ? "linear-gradient(135deg,#D7B35A,#E6C777)"
                      : rank === 2
                        ? "rgba(192,192,192,0.2)"
                        : rank === 3
                          ? "rgba(205,127,50,0.2)"
                          : "rgba(255,255,255,0.05)",
                  color:
                    rank <= 3
                      ? rank === 1
                        ? "#0B0B0C"
                        : rank === 2
                          ? "#C0C0C0"
                          : "#CD7F32"
                      : "#8D929B",
                }}
              >
                {rank}
              </div>

              {/* Avatar */}
              <img
                src={item.contestant.photo.getDirectURL()}
                alt={item.contestant.name}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(item.contestant.name)}&background=1A1B1E&color=D7B35A&size=80`;
                }}
              />

              {/* Name & score bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-white truncate">
                    {item.contestant.name}
                  </span>
                  {trend === "up" && (
                    <TrendingUp
                      className="w-3.5 h-3.5 flex-shrink-0"
                      style={{ color: "#21D07A" }}
                    />
                  )}
                  {trend === "down" && (
                    <TrendingDown
                      className="w-3.5 h-3.5 flex-shrink-0"
                      style={{ color: "#E04B4B" }}
                    />
                  )}
                  {trend === "same" && (
                    <Minus
                      className="w-3.5 h-3.5 flex-shrink-0"
                      style={{ color: "#8D929B" }}
                    />
                  )}
                </div>
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.05)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: "linear-gradient(90deg,#D7B35A,#E6C777)",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(item.combinedScore, 100)}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Scores */}
              <div className="text-right flex-shrink-0">
                <div className="text-lg font-bold" style={{ color: "#E6C777" }}>
                  {item.combinedScore.toFixed(1)}
                </div>
                <div className="text-xs" style={{ color: "#8D929B" }}>
                  {item.wowCount} wow
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
