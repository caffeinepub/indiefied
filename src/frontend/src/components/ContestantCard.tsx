import type { Contestant } from "../backend";

interface ContestantCardProps {
  contestant: Contestant;
  rank?: number;
  isActive?: boolean;
  onClick?: () => void;
}

export default function ContestantCard({
  contestant,
  rank,
  isActive,
  onClick,
}: ContestantCardProps) {
  const borderColor = isActive
    ? "rgba(215, 179, 90, 0.8)"
    : "rgba(215, 179, 90, 0.25)";

  const glowStyle = isActive
    ? {
        boxShadow:
          "0 0 30px rgba(215,179,90,0.4), 0 0 60px rgba(215,179,90,0.15)",
      }
    : {};

  return (
    <div
      className="relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02]"
      style={{
        border: `1px solid ${borderColor}`,
        aspectRatio: "4/5",
        ...glowStyle,
      }}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick?.();
      }}
      tabIndex={onClick ? 0 : undefined}
      aria-label={contestant.name}
      data-ocid="contestant.card"
    >
      {/* Photo */}
      <img
        src={contestant.photo.getDirectURL()}
        alt={contestant.name}
        className="absolute inset-0 w-full h-full object-cover"
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            `https://ui-avatars.com/api/?name=${encodeURIComponent(contestant.name)}&background=1A1B1E&color=D7B35A&size=400`;
        }}
      />

      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(11,11,12,0.95) 0%, rgba(11,11,12,0.3) 50%, transparent 100%)",
        }}
      />

      {/* Rank badge */}
      {rank !== undefined && (
        <div
          className="absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
          style={{
            background: "linear-gradient(135deg, #D7B35A, #E6C777)",
            color: "#0B0B0C",
          }}
        >
          #{rank}
        </div>
      )}

      {/* Active badge */}
      {isActive && (
        <div
          className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1"
          style={{
            background: "rgba(33,208,122,0.2)",
            color: "#21D07A",
            border: "1px solid rgba(33,208,122,0.4)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-wow animate-pulse" />
          Performing
        </div>
      )}

      {/* Name & info */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-white font-bold text-lg leading-tight truncate">
          {contestant.name}
        </h3>
        {contestant.bio && (
          <p
            className="text-sm mt-0.5 line-clamp-2"
            style={{ color: "#B7BCC5" }}
          >
            {contestant.bio}
          </p>
        )}
      </div>
    </div>
  );
}
