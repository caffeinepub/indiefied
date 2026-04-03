import { ExternalLink, Mic } from "lucide-react";
import { SiInstagram, SiX, SiYoutube } from "react-icons/si";
import { Link } from "react-router-dom";

const socialLinks = [
  { Icon: SiX, href: "https://twitter.com", label: "X (Twitter)" },
  { Icon: SiInstagram, href: "https://instagram.com", label: "Instagram" },
  { Icon: SiYoutube, href: "https://youtube.com", label: "YouTube" },
];

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin", label: "Manage Contestants" },
  { href: "/admin", label: "Control Rounds" },
  { href: "/admin", label: "Export Results" },
];

const aboutLinks = [
  "How It Works",
  "Privacy Policy",
  "Terms of Service",
  "Support",
];

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer
      className="mt-auto"
      style={{
        background: "#0B0B0C",
        borderTop: "1px solid rgba(215,179,90,0.15)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                }}
              >
                <Mic className="w-4 h-4 text-black" />
              </div>
              <span
                className="text-xl font-bold tracking-widest"
                style={{
                  background: "linear-gradient(135deg, #D7B35A, #E6C777)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                INDIEFIED
              </span>
            </div>
            <p className="text-sm" style={{ color: "#8D929B" }}>
              The ultimate live event voting platform. Real-time. Immersive.
              Unforgettable.
            </p>
            {/* Social icons */}
            <div className="flex gap-3 mt-4">
              {socialLinks.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{
                    background: "rgba(215,179,90,0.1)",
                    border: "1px solid rgba(215,179,90,0.3)",
                    color: "#D7B35A",
                  }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              className="text-sm font-bold uppercase tracking-widest mb-4"
              style={{ color: "#D7B35A" }}
            >
              Quick Links
            </h4>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Live Events" },
                { href: "/vote", label: "Vote Now" },
                { href: "/leaderboard", label: "Leaderboard" },
                { href: "/judges", label: "Judges Panel" },
              ].map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.href}
                    className="text-sm transition-colors hover:text-primary"
                    style={{ color: "#8D929B" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Admin */}
          <div>
            <h4
              className="text-sm font-bold uppercase tracking-widest mb-4"
              style={{ color: "#D7B35A" }}
            >
              Admin Panel
            </h4>
            <ul className="space-y-2">
              {adminLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.href}
                    className="text-sm transition-colors hover:text-primary"
                    style={{ color: "#8D929B" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4
              className="text-sm font-bold uppercase tracking-widest mb-4"
              style={{ color: "#D7B35A" }}
            >
              About
            </h4>
            <ul className="space-y-2">
              {aboutLinks.map((l) => (
                <li key={l}>
                  <span
                    className="text-sm"
                    style={{ color: "#8D929B", cursor: "default" }}
                  >
                    {l}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{
            borderTop: "1px solid rgba(215,179,90,0.1)",
            color: "#8D929B",
          }}
        >
          <span>© {year}. All rights reserved. INDIEFIED.</span>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            Built with ❤️ using caffeine.ai <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
