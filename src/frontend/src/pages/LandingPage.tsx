import { ChevronLeft, ChevronRight, QrCode, Radio, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { QRCodeSVG as QRCode } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ContestantCard from "../components/ContestantCard";
import CountdownTimer from "../components/CountdownTimer";
import Footer from "../components/Footer";
import GoldParticles from "../components/GoldParticles";
import Leaderboard from "../components/Leaderboard";
import Navbar from "../components/Navbar";
import {
  useGetActiveContestants,
  useGetActiveRounds,
  useGetJudgeScoresForRound,
  useGetVotesForRound,
} from "../hooks/useQueries";

export default function LandingPage() {
  const [activeSlide, setActiveSlide] = useState(0);

  const { data: contestants = [] } = useGetActiveContestants();
  const { data: rounds = [] } = useGetActiveRounds();
  const activeRound = rounds.find((r) => r.votingOpen) || rounds[0] || null;

  const { data: votes = [] } = useGetVotesForRound(activeRound?.id || null);
  const { data: judgeScores = [] } = useGetJudgeScoresForRound(
    activeRound?.id || null,
  );

  // Auto-rotate carousel
  useEffect(() => {
    if (contestants.length === 0) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % Math.max(contestants.length, 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [contestants.length]);

  const prevSlide = () =>
    setActiveSlide(
      (prev) => (prev - 1 + contestants.length) % contestants.length,
    );
  const nextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % contestants.length);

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
            bio: "Rock guitarist extraordinaire",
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
    >
      <Navbar />

      {/* Hero Section */}
      <section
        className="relative overflow-hidden"
        style={{ minHeight: "80vh" }}
        data-ocid="landing.section"
      >
        {/* Stage background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-stage-bg.dim_1920x600.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
          }}
        />
        {/* Dark overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(11,11,12,0.5) 0%, rgba(11,11,12,0.7) 60%, rgba(11,11,12,1) 100%)",
          }}
        />

        {/* Gold particles */}
        <GoldParticles count={50} />

        {/* Hero content */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-32">
          {/* Live badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
            style={{
              background: "rgba(33,208,122,0.15)",
              color: "#21D07A",
              border: "1px solid rgba(33,208,122,0.4)",
            }}
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Live Event — Season 1
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl sm:text-6xl md:text-8xl font-bold leading-none mb-4"
            style={{
              background:
                "linear-gradient(135deg, #ffffff 0%, #E6C777 40%, #D7B35A 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "none",
            }}
          >
            Welcome to
            <br />
            INDIEFIED!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg md:text-xl max-w-xl mb-10"
            style={{ color: "#B7BCC5" }}
          >
            The ultimate live event voting platform. Discover talent. Cast your
            vote. Witness the magic.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to="/vote"
              data-ocid="landing.primary_button"
              className="px-8 py-4 rounded-full font-bold text-black uppercase tracking-widest transition-all hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                boxShadow: "0 0 30px rgba(215,179,90,0.4)",
              }}
            >
              🔥 Vote Now
            </Link>
            <Link
              to="/leaderboard"
              data-ocid="landing.secondary_button"
              className="px-8 py-4 rounded-full font-bold uppercase tracking-widest transition-all hover:scale-105"
              style={{
                background: "rgba(215,179,90,0.1)",
                color: "#E6C777",
                border: "1px solid rgba(215,179,90,0.4)",
              }}
            >
              🏆 Leaderboard
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Active Round Banner */}
      {activeRound && (
        <section className="px-6 py-8 max-w-7xl mx-auto w-full">
          <div
            className="rounded-2xl px-6 py-5 flex flex-wrap items-center gap-4 justify-between"
            style={{
              background: "rgba(26,27,30,0.8)",
              border: "1px solid rgba(215,179,90,0.3)",
              boxShadow: "0 0 30px rgba(215,179,90,0.1)",
            }}
            data-ocid="landing.card"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full animate-pulse"
                style={{
                  background: activeRound.votingOpen ? "#21D07A" : "#E04B4B",
                }}
              />
              <span className="font-bold text-lg text-white">
                {activeRound.name}
              </span>
              {activeRound.votingOpen && (
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    background: "rgba(33,208,122,0.15)",
                    color: "#21D07A",
                  }}
                >
                  VOTING OPEN
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {activeRound.endTimeMs && (
                <CountdownTimer endTimeMs={activeRound.endTimeMs} />
              )}
              <Link
                to="/vote"
                data-ocid="landing.button"
                className="px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wider"
                style={{
                  background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                  color: "#0B0B0C",
                }}
              >
                Cast Vote
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Contestants Carousel */}
      <section className="px-6 py-12 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Meet the Contestants
            </h2>
            <p className="mt-1 text-sm" style={{ color: "#8D929B" }}>
              Swipe to explore this season's performers
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={prevSlide}
              data-ocid="landing.pagination_prev"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{
                background: "rgba(215,179,90,0.1)",
                border: "1px solid rgba(215,179,90,0.3)",
                color: "#D7B35A",
              }}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              data-ocid="landing.pagination_next"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{
                background: "rgba(215,179,90,0.1)",
                border: "1px solid rgba(215,179,90,0.3)",
                color: "#D7B35A",
              }}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {displayContestants.slice(0, 5).map((contestant, i) => (
            <motion.div
              key={contestant.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              data-ocid={`landing.item.${i + 1}`}
            >
              <ContestantCard
                contestant={contestant}
                rank={i + 1}
                isActive={i === activeSlide}
              />
            </motion.div>
          ))}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {displayContestants.slice(0, 5).map((c: any, i: number) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setActiveSlide(i)}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background:
                  i === activeSlide ? "#D7B35A" : "rgba(215,179,90,0.3)",
                width: i === activeSlide ? "24px" : "8px",
              }}
            />
          ))}
        </div>
      </section>

      {/* Two-column: Leaderboard + QR Code */}
      <section className="px-6 py-12 max-w-7xl mx-auto w-full">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Leaderboard Preview */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="w-5 h-5" style={{ color: "#D7B35A" }} />
              <h2 className="text-2xl font-bold text-white">
                Live Leaderboard
              </h2>
              <Link
                to="/leaderboard"
                className="ml-auto text-sm"
                style={{ color: "#D7B35A" }}
              >
                View Full →
              </Link>
            </div>
            <Leaderboard
              contestants={displayContestants}
              votes={votes}
              judgeScores={judgeScores}
              round={activeRound}
            />
          </div>

          {/* QR Code */}
          <div
            className="rounded-2xl p-6 flex flex-col items-center justify-center text-center"
            style={{
              background: "rgba(26,27,30,0.8)",
              border: "1px solid rgba(215,179,90,0.25)",
            }}
            data-ocid="landing.card"
          >
            <QrCode className="w-8 h-8 mb-4" style={{ color: "#D7B35A" }} />
            <h3 className="text-lg font-bold text-white mb-2">Scan to Vote</h3>
            <p className="text-sm mb-6" style={{ color: "#8D929B" }}>
              Point your phone camera at the QR code to vote instantly
            </p>
            <div
              className="p-4 rounded-xl"
              style={{
                background: "#1A1B1E",
                border: "1px solid rgba(215,179,90,0.3)",
              }}
            >
              <QRCode
                value={
                  typeof window !== "undefined"
                    ? `${window.location.origin}/vote`
                    : "https://indiefied.app/vote"
                }
                size={160}
                bgColor="#1A1B1E"
                fgColor="#D7B35A"
              />
            </div>
            <p className="text-xs mt-4" style={{ color: "#8D929B" }}>
              One vote per device per round
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
