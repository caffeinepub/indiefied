import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import {
  Download,
  Edit,
  Loader2,
  Lock,
  Plus,
  Shield,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { Contestant, Round } from "../backend";
import CountdownTimer from "../components/CountdownTimer";
import Footer from "../components/Footer";
import GoldParticles from "../components/GoldParticles";
import Navbar from "../components/Navbar";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllContestants,
  useGetAllRounds,
  useGetJudgeScoresForRound,
  useGetVotesForRound,
} from "../hooks/useQueries";

function buildCSV(
  contestants: Contestant[],
  votes: any[],
  judgeScores: any[],
  round: Round | null,
): string {
  const headers = [
    "Rank",
    "Name",
    "Wow Votes",
    "Ghar Jao Votes",
    "Wow%",
    "Judge Score",
    "Combined Score",
  ];
  const rows = contestants
    .filter((c) => c.isActive)
    .map((c) => {
      const cVotes = votes.filter((v: any) => v.contestantId === c.id);
      const wowCount = cVotes.filter((v: any) => v.voteType === "wow").length;
      const gharJaoCount = cVotes.filter(
        (v: any) => v.voteType === "gharJao",
      ).length;
      const total = cVotes.length;
      const wowPct = total > 0 ? (wowCount / total) * 100 : 0;
      const cJudge = judgeScores.filter((s: any) => s.contestantId === c.id);
      let judgeScore = 0;
      if (cJudge.length > 0) {
        judgeScore =
          cJudge.reduce(
            (acc: number, s: any) =>
              acc + ((s.talent + s.confidence + s.creativity) / 3) * 10,
            0,
          ) / cJudge.length;
      }
      const jw = round ? round.judgeWeightPct / 100 : 0.5;
      const aw = round ? round.audienceWeightPct / 100 : 0.5;
      const combined = judgeScore * jw + wowPct * aw;
      return [
        0,
        c.name,
        wowCount,
        gharJaoCount,
        `${wowPct.toFixed(1)}%`,
        judgeScore.toFixed(1),
        combined.toFixed(1),
      ];
    })
    .sort((a: any[], b: any[]) => (b[6] as number) - (a[6] as number))
    .map((row, i) => {
      row[0] = i + 1;
      return row;
    });

  return [headers, ...rows].map((r) => r.join(",")).join("\n");
}

// ─── Inline Admin Login Form ───────────────────────────────────────────────
function AdminLoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Simulate slight async feel
    setTimeout(() => {
      if (username === "stage.indiefied" && password === "5April2026") {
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
          data-ocid="admin.login.card"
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
                Admin Panel
              </h2>
              <p className="text-sm" style={{ color: "#8D929B" }}>
                Sign in to manage your event
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleLogin}
              className="space-y-5"
              data-ocid="admin.login.modal"
            >
              <div>
                <Label
                  htmlFor="admin-username"
                  className="block mb-1.5 text-sm font-medium"
                  style={{ color: "#B7BCC5" }}
                >
                  Username
                </Label>
                <Input
                  id="admin-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                  data-ocid="admin.login.input"
                  className="h-12 rounded-xl text-white placeholder:text-[#555] focus-visible:ring-1"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(215,179,90,0.2)",
                  }}
                />
              </div>

              <div>
                <Label
                  htmlFor="admin-password"
                  className="block mb-1.5 text-sm font-medium"
                  style={{ color: "#B7BCC5" }}
                >
                  Password
                </Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  data-ocid="admin.login.input"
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
                  data-ocid="admin.login.error_state"
                >
                  {error}
                </motion.p>
              )}

              <Button
                type="submit"
                disabled={loading}
                data-ocid="admin.login.submit_button"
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

// ─── Main Admin Page ────────────────────────────────────────────────────────
export default function AdminPage() {
  // Local login state — bypasses Internet Identity check
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Keep II hooks in place for backend calls
  useInternetIdentity();
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const { data: contestants = [] } = useGetAllContestants();
  const { data: rounds = [] } = useGetAllRounds();

  // For export: pick the first round with votes
  const [selectedRoundId, setSelectedRoundId] = useState<string | null>(null);
  const displayRoundId = selectedRoundId || rounds[0]?.id || null;
  const { data: exportVotes = [] } = useGetVotesForRound(displayRoundId);
  const { data: exportJudgeScores = [] } =
    useGetJudgeScoresForRound(displayRoundId);

  // Contestant form state
  const [contestantName, setContestantName] = useState("");
  const [contestantBio, setContestantBio] = useState("");
  const [contestantPhotoFile, setContestantPhotoFile] = useState<File | null>(
    null,
  );
  const [contestantDialogOpen, setContestantDialogOpen] = useState(false);
  const [savingContestant, setSavingContestant] = useState(false);
  const [editingContestant, setEditingContestant] = useState<Contestant | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Round form state
  const [roundName, setRoundName] = useState("");
  const [judgeWeight, setJudgeWeight] = useState(50);
  const [audienceWeight, setAudienceWeight] = useState(50);
  const [roundDialogOpen, setRoundDialogOpen] = useState(false);
  const [savingRound, setSavingRound] = useState(false);
  const [editingRound, setEditingRound] = useState<Round | null>(null);
  const [roundEndTime, setRoundEndTime] = useState("");

  // ── Show login form if not locally authenticated ──
  if (!isAdminLoggedIn) {
    return <AdminLoginForm onSuccess={() => setIsAdminLoggedIn(true)} />;
  }

  const openNewContestant = () => {
    setEditingContestant(null);
    setContestantName("");
    setContestantBio("");
    setContestantPhotoFile(null);
    setContestantDialogOpen(true);
  };

  const openEditContestant = (c: Contestant) => {
    setEditingContestant(c);
    setContestantName(c.name);
    setContestantBio(c.bio);
    setContestantPhotoFile(null);
    setContestantDialogOpen(true);
  };

  const openNewRound = () => {
    setEditingRound(null);
    setRoundName("");
    setJudgeWeight(50);
    setAudienceWeight(50);
    setRoundEndTime("");
    setRoundDialogOpen(true);
  };

  const openEditRound = (r: Round) => {
    setEditingRound(r);
    setRoundName(r.name);
    setJudgeWeight(r.judgeWeightPct);
    setAudienceWeight(r.audienceWeightPct);
    setRoundEndTime(
      r.endTimeMs
        ? new Date(Number(r.endTimeMs)).toISOString().slice(0, 16)
        : "",
    );
    setRoundDialogOpen(true);
  };

  const saveContestant = async () => {
    if (!actor || !contestantName.trim()) return;
    setSavingContestant(true);
    try {
      let photo: ExternalBlob;
      if (contestantPhotoFile) {
        const bytes = new Uint8Array(await contestantPhotoFile.arrayBuffer());
        photo = ExternalBlob.fromBytes(bytes);
      } else {
        // placeholder
        photo = ExternalBlob.fromURL(
          `https://ui-avatars.com/api/?name=${encodeURIComponent(contestantName)}&background=1A1B1E&color=D7B35A&size=400`,
        );
      }

      if (editingContestant) {
        await actor.updateContestant(
          editingContestant.id,
          contestantName,
          contestantBio,
          photo,
          editingContestant.isActive,
        );
        toast.success("Contestant updated!");
      } else {
        await actor.createContestant(contestantName, contestantBio, photo);
        toast.success("Contestant added!");
      }
      queryClient.invalidateQueries({ queryKey: ["contestants"] });
      setContestantDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save contestant.");
    } finally {
      setSavingContestant(false);
    }
  };

  const deleteContestant = async (id: string) => {
    if (!actor) return;
    try {
      await actor.deleteContestant(id);
      toast.success("Contestant deleted.");
      queryClient.invalidateQueries({ queryKey: ["contestants"] });
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete.");
    }
  };

  const toggleContestantActive = async (c: Contestant) => {
    if (!actor) return;
    try {
      if (c.isActive) {
        await actor.deactivateContestant(c.id);
      } else {
        await actor.reactivateContestant(c.id);
      }
      queryClient.invalidateQueries({ queryKey: ["contestants"] });
      toast.success(
        `Contestant ${c.isActive ? "deactivated" : "reactivated"}.`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed.");
    }
  };

  const saveRound = async () => {
    if (!actor || !roundName.trim()) return;
    setSavingRound(true);
    try {
      if (editingRound) {
        await actor.updateRound(
          editingRound.id,
          roundName,
          editingRound.isActive,
          editingRound.votingOpen,
          judgeWeight,
          audienceWeight,
        );
        // Set end time if provided
        if (roundEndTime) {
          const ms = BigInt(new Date(roundEndTime).getTime());
          await actor.setRoundEndTime(editingRound.id, ms);
        } else {
          await actor.resetRoundEndTime(editingRound.id);
        }
        toast.success("Round updated!");
      } else {
        await actor.createRound(roundName, judgeWeight, audienceWeight);
        toast.success("Round created!");
      }
      queryClient.invalidateQueries({ queryKey: ["rounds"] });
      setRoundDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save round.");
    } finally {
      setSavingRound(false);
    }
  };

  const toggleVoting = async (round: Round) => {
    if (!actor) return;
    try {
      await actor.toggleVoting(round.id, !round.votingOpen);
      queryClient.invalidateQueries({ queryKey: ["rounds"] });
      toast.success(
        `Voting ${!round.votingOpen ? "opened" : "closed"} for ${round.name}.`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed.");
    }
  };

  const deleteRound = async (id: string) => {
    if (!actor) return;
    try {
      await actor.deleteRound(id);
      queryClient.invalidateQueries({ queryKey: ["rounds"] });
      toast.success("Round deleted.");
    } catch (err: any) {
      toast.error(err?.message || "Failed.");
    }
  };

  const exportCSV = () => {
    const round = rounds.find((r) => r.id === displayRoundId) || null;
    const csv = buildCSV(contestants, exportVotes, exportJudgeScores, round);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `indiefied-results-${round?.name || "round"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0B0B0C" }}
      data-ocid="admin.page"
    >
      <Navbar />

      {/* Header */}
      <section
        className="relative py-12 px-6 overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(215,179,90,0.06) 0%, transparent 100%)",
        }}
      >
        <GoldParticles count={15} />
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8" style={{ color: "#D7B35A" }} />
            <h1
              className="text-3xl md:text-4xl font-bold"
              style={{
                background: "linear-gradient(135deg, #ffffff, #E6C777)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Admin Panel
            </h1>
          </div>
          <p className="mt-1" style={{ color: "#8D929B" }}>
            Manage contestants, rounds, and results
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-12">
        <Tabs defaultValue="contestants" data-ocid="admin.tab">
          <TabsList
            className="mb-8 p-1 rounded-full"
            style={{
              background: "rgba(26,27,30,0.8)",
              border: "1px solid rgba(215,179,90,0.2)",
            }}
          >
            {["contestants", "rounds", "settings", "export"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                data-ocid={`admin.${tab}.tab`}
                className="rounded-full capitalize font-semibold data-[state=active]:text-black"
                style={{
                  color: "#8D929B",
                }}
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Contestants Tab */}
          <TabsContent value="contestants" data-ocid="admin.contestants.panel">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                Contestants ({contestants.length})
              </h2>
              <Dialog
                open={contestantDialogOpen}
                onOpenChange={setContestantDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button
                    onClick={openNewContestant}
                    data-ocid="admin.contestants.open_modal_button"
                    className="rounded-full px-5 font-bold"
                    style={{
                      background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                      color: "#0B0B0C",
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Contestant
                  </Button>
                </DialogTrigger>
                <DialogContent
                  style={{
                    background: "#1A1B1E",
                    border: "1px solid rgba(215,179,90,0.3)",
                  }}
                  data-ocid="admin.contestants.dialog"
                >
                  <DialogHeader>
                    <DialogTitle className="text-white">
                      {editingContestant ? "Edit" : "Add"} Contestant
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>Name *</Label>
                      <Input
                        value={contestantName}
                        onChange={(e) => setContestantName(e.target.value)}
                        placeholder="Contestant name"
                        data-ocid="admin.contestants.input"
                        className="mt-1 rounded-xl"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(215,179,90,0.2)",
                          color: "white",
                        }}
                      />
                    </div>
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>Bio</Label>
                      <Textarea
                        value={contestantBio}
                        onChange={(e) => setContestantBio(e.target.value)}
                        placeholder="Short bio"
                        data-ocid="admin.contestants.textarea"
                        className="mt-1 rounded-xl"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(215,179,90,0.2)",
                          color: "white",
                        }}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>Photo</Label>
                      <button
                        type="button"
                        className="mt-1 w-full flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors text-left"
                        style={{
                          border: "1px dashed rgba(215,179,90,0.3)",
                          background: "transparent",
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        data-ocid="admin.contestants.dropzone"
                      >
                        <Upload
                          className="w-5 h-5"
                          style={{ color: "#D7B35A" }}
                        />
                        <span
                          className="text-sm"
                          style={{
                            color: contestantPhotoFile ? "#21D07A" : "#8D929B",
                          }}
                        >
                          {contestantPhotoFile
                            ? contestantPhotoFile.name
                            : "Click to upload photo"}
                        </span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          setContestantPhotoFile(e.target.files?.[0] || null)
                        }
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={saveContestant}
                        disabled={savingContestant || !contestantName.trim()}
                        data-ocid="admin.contestants.submit_button"
                        className="flex-1 rounded-full font-bold"
                        style={{
                          background:
                            "linear-gradient(135deg, #D7B35A, #E6C777)",
                          color: "#0B0B0C",
                        }}
                      >
                        {savingContestant && (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        )}
                        {editingContestant ? "Update" : "Add"} Contestant
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setContestantDialogOpen(false)}
                        data-ocid="admin.contestants.cancel_button"
                        className="rounded-full"
                        style={{
                          border: "1px solid rgba(215,179,90,0.3)",
                          color: "#B7BCC5",
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {contestants.length === 0 ? (
              <div
                className="text-center py-16"
                style={{ color: "#8D929B" }}
                data-ocid="admin.contestants.empty_state"
              >
                <p>No contestants yet. Add your first performer!</p>
              </div>
            ) : (
              <div className="space-y-3" data-ocid="admin.contestants.list">
                {contestants.map((c, i) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-4 p-4 rounded-xl"
                    style={{
                      background: "rgba(26,27,30,0.8)",
                      border: "1px solid rgba(215,179,90,0.15)",
                      opacity: c.isActive ? 1 : 0.5,
                    }}
                    data-ocid={`admin.contestants.item.${i + 1}`}
                  >
                    <img
                      src={c.photo.getDirectURL()}
                      alt={c.name}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1A1B1E&color=D7B35A&size=80`;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white truncate">
                          {c.name}
                        </span>
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            color: c.isActive ? "#21D07A" : "#E04B4B",
                            borderColor: c.isActive
                              ? "rgba(33,208,122,0.4)"
                              : "rgba(224,75,75,0.4)",
                          }}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p
                        className="text-xs truncate"
                        style={{ color: "#8D929B" }}
                      >
                        {c.bio}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Switch
                        checked={c.isActive}
                        onCheckedChange={() => toggleContestantActive(c)}
                        data-ocid={`admin.contestants.switch.${i + 1}`}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditContestant(c)}
                        data-ocid={`admin.contestants.edit_button.${i + 1}`}
                        className="w-8 h-8 p-0 rounded-lg"
                        style={{ color: "#D7B35A" }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteContestant(c.id)}
                        data-ocid={`admin.contestants.delete_button.${i + 1}`}
                        className="w-8 h-8 p-0 rounded-lg"
                        style={{ color: "#E04B4B" }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Rounds Tab */}
          <TabsContent value="rounds" data-ocid="admin.rounds.panel">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                Rounds ({rounds.length})
              </h2>
              <Dialog open={roundDialogOpen} onOpenChange={setRoundDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={openNewRound}
                    data-ocid="admin.rounds.open_modal_button"
                    className="rounded-full px-5 font-bold"
                    style={{
                      background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                      color: "#0B0B0C",
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Round
                  </Button>
                </DialogTrigger>
                <DialogContent
                  style={{
                    background: "#1A1B1E",
                    border: "1px solid rgba(215,179,90,0.3)",
                  }}
                  data-ocid="admin.rounds.dialog"
                >
                  <DialogHeader>
                    <DialogTitle className="text-white">
                      {editingRound ? "Edit" : "Create"} Round
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>Round Name *</Label>
                      <Input
                        value={roundName}
                        onChange={(e) => setRoundName(e.target.value)}
                        placeholder="e.g. Quarter Finals"
                        data-ocid="admin.rounds.input"
                        className="mt-1 rounded-xl"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(215,179,90,0.2)",
                          color: "white",
                        }}
                      />
                    </div>
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>
                        Judge Weight: {judgeWeight}%
                      </Label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={judgeWeight}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setJudgeWeight(v);
                          setAudienceWeight(100 - v);
                        }}
                        className="w-full mt-2"
                      />
                      <div
                        className="flex justify-between text-xs mt-1"
                        style={{ color: "#8D929B" }}
                      >
                        <span>Audience: {audienceWeight}%</span>
                        <span>Judges: {judgeWeight}%</span>
                      </div>
                    </div>
                    <div>
                      <Label style={{ color: "#B7BCC5" }}>
                        End Time (optional)
                      </Label>
                      <Input
                        type="datetime-local"
                        value={roundEndTime}
                        onChange={(e) => setRoundEndTime(e.target.value)}
                        data-ocid="admin.rounds.input"
                        className="mt-1 rounded-xl"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(215,179,90,0.2)",
                          color: "white",
                          colorScheme: "dark",
                        }}
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={saveRound}
                        disabled={savingRound || !roundName.trim()}
                        data-ocid="admin.rounds.submit_button"
                        className="flex-1 rounded-full font-bold"
                        style={{
                          background:
                            "linear-gradient(135deg, #D7B35A, #E6C777)",
                          color: "#0B0B0C",
                        }}
                      >
                        {savingRound && (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        )}
                        {editingRound ? "Update" : "Create"} Round
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setRoundDialogOpen(false)}
                        data-ocid="admin.rounds.cancel_button"
                        className="rounded-full"
                        style={{
                          border: "1px solid rgba(215,179,90,0.3)",
                          color: "#B7BCC5",
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {rounds.length === 0 ? (
              <div
                className="text-center py-16"
                style={{ color: "#8D929B" }}
                data-ocid="admin.rounds.empty_state"
              >
                <p>No rounds yet. Create your first round!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rounds.map((r, i) => (
                  <div
                    key={r.id}
                    className="p-5 rounded-xl"
                    style={{
                      background: "rgba(26,27,30,0.8)",
                      border: `1px solid ${r.votingOpen ? "rgba(33,208,122,0.4)" : "rgba(215,179,90,0.15)"}`,
                      boxShadow: r.votingOpen
                        ? "0 0 20px rgba(33,208,122,0.08)"
                        : "none",
                    }}
                    data-ocid={`admin.rounds.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-white">{r.name}</h3>
                        {r.votingOpen && (
                          <Badge
                            style={{
                              background: "rgba(33,208,122,0.15)",
                              color: "#21D07A",
                              border: "1px solid rgba(33,208,122,0.3)",
                            }}
                          >
                            LIVE
                          </Badge>
                        )}
                        {r.isActive && !r.votingOpen && (
                          <Badge
                            style={{
                              background: "rgba(215,179,90,0.1)",
                              color: "#D7B35A",
                              border: "1px solid rgba(215,179,90,0.3)",
                            }}
                          >
                            Active
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {r.endTimeMs && (
                          <CountdownTimer endTimeMs={r.endTimeMs} />
                        )}
                      </div>
                    </div>
                    <div
                      className="flex flex-wrap items-center gap-3 text-xs"
                      style={{ color: "#8D929B" }}
                    >
                      <span>
                        Judges: {r.judgeWeightPct}% · Audience:{" "}
                        {r.audienceWeightPct}%
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button
                        size="sm"
                        onClick={() => toggleVoting(r)}
                        data-ocid={`admin.rounds.toggle.${i + 1}`}
                        className="rounded-full text-xs font-bold"
                        style={{
                          background: r.votingOpen
                            ? "rgba(224,75,75,0.15)"
                            : "rgba(33,208,122,0.15)",
                          color: r.votingOpen ? "#E04B4B" : "#21D07A",
                          border: `1px solid ${r.votingOpen ? "rgba(224,75,75,0.4)" : "rgba(33,208,122,0.4)"}`,
                        }}
                      >
                        {r.votingOpen ? "Close Voting" : "Open Voting"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditRound(r)}
                        data-ocid={`admin.rounds.edit_button.${i + 1}`}
                        className="rounded-full text-xs"
                        style={{
                          color: "#D7B35A",
                          border: "1px solid rgba(215,179,90,0.2)",
                        }}
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteRound(r.id)}
                        data-ocid={`admin.rounds.delete_button.${i + 1}`}
                        className="rounded-full text-xs"
                        style={{
                          color: "#E04B4B",
                          border: "1px solid rgba(224,75,75,0.2)",
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" data-ocid="admin.settings.panel">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-white mb-6">Settings</h2>
              <div
                className="rounded-2xl p-6 space-y-6"
                style={{
                  background: "rgba(26,27,30,0.8)",
                  border: "1px solid rgba(215,179,90,0.2)",
                }}
              >
                <div>
                  <h3 className="font-semibold text-white mb-4">
                    Voting Weight per Round
                  </h3>
                  <p className="text-sm mb-4" style={{ color: "#8D929B" }}>
                    Edit each round's judge/audience weight from the Rounds tab
                    by clicking Edit on any round.
                  </p>
                  {rounds.map((r) => (
                    <div
                      key={r.id}
                      className="mb-4 p-4 rounded-xl"
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(215,179,90,0.1)",
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-white">
                          {r.name}
                        </span>
                      </div>
                      <div
                        className="space-y-2 text-xs"
                        style={{ color: "#8D929B" }}
                      >
                        <div className="flex justify-between">
                          <span>Judge Weight</span>
                          <span style={{ color: "#D7B35A" }}>
                            {r.judgeWeightPct}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Audience Weight</span>
                          <span style={{ color: "#21D07A" }}>
                            {r.audienceWeightPct}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Export Tab */}
          <TabsContent value="export" data-ocid="admin.export.panel">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-white mb-6">
                Export Results
              </h2>
              <div
                className="rounded-2xl p-6"
                style={{
                  background: "rgba(26,27,30,0.8)",
                  border: "1px solid rgba(215,179,90,0.2)",
                }}
              >
                <div className="mb-6">
                  <Label style={{ color: "#B7BCC5" }}>Select Round</Label>
                  <select
                    value={selectedRoundId || ""}
                    onChange={(e) => setSelectedRoundId(e.target.value || null)}
                    data-ocid="admin.export.select"
                    className="w-full mt-2 px-4 py-2.5 rounded-xl text-white"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(215,179,90,0.2)",
                      outline: "none",
                      colorScheme: "dark",
                    }}
                  >
                    <option value="">All Rounds (first round)</option>
                    {rounds.map((r) => (
                      <option
                        key={r.id}
                        value={r.id}
                        style={{ background: "#1A1B1E" }}
                      >
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stats preview */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { label: "Total Votes", value: exportVotes.length },
                    { label: "Judge Scores", value: exportJudgeScores.length },
                    { label: "Contestants", value: contestants.length },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="text-center p-3 rounded-xl"
                      style={{
                        background: "rgba(215,179,90,0.05)",
                        border: "1px solid rgba(215,179,90,0.15)",
                      }}
                    >
                      <div
                        className="text-2xl font-bold"
                        style={{ color: "#E6C777" }}
                      >
                        {stat.value}
                      </div>
                      <div className="text-xs" style={{ color: "#8D929B" }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={exportCSV}
                  data-ocid="admin.export.primary_button"
                  className="w-full h-12 rounded-full font-bold uppercase tracking-wider"
                  style={{
                    background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                    color: "#0B0B0C",
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as CSV
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}
