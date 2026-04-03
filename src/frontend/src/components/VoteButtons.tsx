import confetti from "canvas-confetti";
import { Check, Sparkles, ThumbsDown } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { type Contestant, VoteType } from "../backend";
import { useActor } from "../hooks/useActor";

interface VoteButtonsProps {
  contestant: Contestant;
  roundId: string;
  votes: { wowCount: number; gharJaoCount: number; wowPct: number };
  hasVoted: boolean;
  onVoted: () => void;
}

function getOrCreateVoterToken(): string {
  let token = localStorage.getItem("voter_token");
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem("voter_token", token);
  }
  return token;
}

export default function VoteButtons({
  contestant,
  roundId,
  votes,
  hasVoted,
  onVoted,
}: VoteButtonsProps) {
  const { actor } = useActor();
  const [isVoting, setIsVoting] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);

  const isSuperWow =
    votes.wowPct > 80 && votes.wowCount + votes.gharJaoCount > 0;

  const triggerSuperWow = () => {
    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#D7B35A", "#21D07A", "#ffffff", "#E6C777"],
    });
    // Second burst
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
  };

  const castVote = async (voteType: VoteType) => {
    if (!actor || isVoting || hasVoted) return;
    setIsVoting(true);
    setVoteError(null);
    try {
      const voterToken = getOrCreateVoterToken();
      await actor.castVote(roundId, contestant.id, voterToken, voteType);
      localStorage.setItem(`voted_round_${roundId}_${contestant.id}`, "true");
      onVoted();
      if (voteType === VoteType.wow && isSuperWow) {
        triggerSuperWow();
      } else if (voteType === VoteType.wow) {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#21D07A", "#D7B35A", "#ffffff"],
        });
      }
    } catch (err: any) {
      setVoteError(err?.message || "Vote failed. Please try again.");
    } finally {
      setIsVoting(false);
    }
  };

  if (hasVoted) {
    return (
      <div className="text-center py-6" data-ocid="vote.success_state">
        <div
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold"
          style={{
            background: "rgba(33,208,122,0.15)",
            color: "#21D07A",
            border: "1px solid rgba(33,208,122,0.3)",
          }}
        >
          <Check className="w-4 h-4" />
          You voted! Results updating live...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3" data-ocid="vote.panel">
      {/* WOW / SUPER WOW Button */}
      <motion.button
        onClick={() => castVote(VoteType.wow)}
        disabled={isVoting || !actor}
        whileTap={{ scale: 0.96 }}
        className={`w-full h-16 rounded-full font-bold text-lg uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${isSuperWow ? "animate-super-wow" : ""}`}
        style={{
          background: isSuperWow
            ? "linear-gradient(135deg, #D7B35A, #E6C777)"
            : "rgba(33,208,122,0.12)",
          color: isSuperWow ? "#0B0B0C" : "#21D07A",
          border: `2px solid ${isSuperWow ? "#E6C777" : "rgba(33,208,122,0.6)"}`,
          boxShadow: isSuperWow
            ? "0 0 30px rgba(215,179,90,0.5), 0 0 60px rgba(215,179,90,0.25)"
            : "0 0 15px rgba(33,208,122,0.3)",
          cursor: isVoting || !actor ? "not-allowed" : "pointer",
          opacity: isVoting ? 0.7 : 1,
        }}
        data-ocid="vote.primary_button"
      >
        {isSuperWow ? (
          <>
            <Sparkles className="w-5 h-5" />
            SUPER WOW ⭐
            <Sparkles className="w-5 h-5" />
          </>
        ) : (
          <>🔥 WOW</>
        )}
      </motion.button>

      {/* GHAR JAO Button */}
      <motion.button
        onClick={() => castVote(VoteType.gharJao)}
        disabled={isVoting || !actor}
        whileTap={{ scale: 0.96 }}
        className="w-full h-16 rounded-full font-bold text-lg uppercase tracking-widest transition-all flex items-center justify-center gap-3"
        style={{
          background: "rgba(224,75,75,0.1)",
          color: "#E04B4B",
          border: "2px solid rgba(224,75,75,0.5)",
          boxShadow: "0 0 15px rgba(224,75,75,0.25)",
          cursor: isVoting || !actor ? "not-allowed" : "pointer",
          opacity: isVoting ? 0.7 : 1,
        }}
        data-ocid="vote.secondary_button"
      >
        <ThumbsDown className="w-5 h-5" />🚫 GHAR JAO
      </motion.button>

      {voteError && (
        <p
          className="text-center text-sm"
          style={{ color: "#E04B4B" }}
          data-ocid="vote.error_state"
        >
          {voteError}
        </p>
      )}

      {!actor && (
        <p className="text-center text-xs" style={{ color: "#8D929B" }}>
          Connecting to the network...
        </p>
      )}
    </div>
  );
}
