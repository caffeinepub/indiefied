import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface CountdownTimerProps {
  endTimeMs: bigint;
  onExpired?: () => void;
}

export default function CountdownTimer({
  endTimeMs,
  onExpired,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const calc = () => {
      const now = Date.now();
      const end = Number(endTimeMs);
      const diff = Math.max(0, end - now);
      setTimeLeft(diff);
      if (diff === 0 && onExpired) onExpired();
    };

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [endTimeMs, onExpired]);

  const totalSeconds = Math.floor(timeLeft / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const isUrgent = timeLeft > 0 && timeLeft < 60000;

  if (timeLeft === 0) {
    return (
      <span
        className="text-xs px-2 py-0.5 rounded-full"
        style={{ background: "rgba(224,75,75,0.15)", color: "#E04B4B" }}
      >
        Ended
      </span>
    );
  }

  return (
    <span
      className="flex items-center gap-1 text-xs font-mono font-bold px-2 py-1 rounded-full"
      style={{
        background: isUrgent ? "rgba(224,75,75,0.15)" : "rgba(215,179,90,0.1)",
        color: isUrgent ? "#E04B4B" : "#D7B35A",
        border: `1px solid ${isUrgent ? "rgba(224,75,75,0.3)" : "rgba(215,179,90,0.3)"}`,
      }}
    >
      <Clock className="w-3 h-3" />
      {hours > 0 && `${String(hours).padStart(2, "0")}:`}
      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </span>
  );
}
