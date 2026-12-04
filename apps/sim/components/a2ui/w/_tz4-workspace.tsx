"use client";

import { useState } from "react";
import { initials, safeMediaUrl, text } from "../shared";

const WORKSPACE_LOGO_BASE = "https://workspacelogos.com/logos/google-workspace-logos/";

const WORKSPACE_LOGOS: Record<string, string> = {
  gmail: "Gmail/logo_gmail_2026q2_color_2x_web_96dp.png",
  drive: "Drive/logo_drive_2026q2_color_2x_web_96dp.png",
  docs: "Docs/logo_docs_2026q2_color_2x_web_96dp.png",
  sheets: "Sheets/logo_sheets_2026q2_color_2x_web_96dp.png",
  slides: "Slides/logo_slides_2026q2_color_2x_web_96dp.png",
  calendar: "Calendar/logo_calendar_2026q2_color_2x_web_96dp.png",
  meet: "Meet/logo_meet_2026q2_color_2x_web_96dp.png",
  forms: "Forms/logo_forms_2026q2_color_2x_web_96dp.png",
  chat: "Chat/logo_chat_2026q2_color_2x_web_96dp.png",
  keep: "Keep/logo_keep_2026q2_color_2x_web_96dp.png",
  sites: "Sites/logo_sites_2026q2_color_2x_web_96dp.png",
  voice: "Voice/logo_voice_2026q2_color_2x_web_96dp.png",
  gemini: "Gemini/logo_gemini_2026q2_color_1x_web_560dp.png",
  gemini_enterprise:
    "https://www.gstatic.com/bricks/image/www_gstatic_com_images_branding_productlogos_gemini_2025_v1_192px_svg.svg",
};

const WORKSPACE_COLORS: Record<string, string> = {
  gmail: "#D93025",
  drive: "#1A73E8",
  docs: "#1A73E8",
  sheets: "#188038",
  slides: "#F59E0B",
  calendar: "#1A73E8",
  meet: "#00832D",
  forms: "#7248B9",
  chat: "#00832D",
  classroom: "#0B8043",
  keep: "#F59E0B",
  sites: "#1A73E8",
  vault: "#1A73E8",
  groups: "#D93025",
  tasks: "#1A73E8",
  contacts: "#188038",
  jamboard: "#C93D0A",
  admin: "#1A73E8",
  appsheet: "#1A73E8",
  currents: "#1A73E8",
  voice: "#00832D",
  gemini: "#4F46E5",
  gemini_enterprise: "#4F46E5",
};

export const ALL_WORKSPACE_APPS = [
  "gmail",
  "drive",
  "docs",
  "sheets",
  "slides",
  "calendar",
  "meet",
  "forms",
  "chat",
  "classroom",
  "keep",
  "sites",
  "vault",
  "groups",
  "tasks",
  "contacts",
  "jamboard",
  "admin",
  "appsheet",
  "currents",
] as const;

export const STRIP_DEFAULT_APPS = ["gmail", "drive", "docs", "sheets", "slides", "meet"] as const;

export function formatWorkspaceLabel(app: string): string {
  const cleaned = app.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return "";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveLogoUrl(appKey: string): string | undefined {
  const entry = WORKSPACE_LOGOS[appKey];
  if (!entry) return undefined;
  const candidate = entry.startsWith("https://") ? entry : `${WORKSPACE_LOGO_BASE}${entry}`;
  return safeMediaUrl(candidate);
}

export function WorkspaceLogoBadge({
  app,
  size = 48,
  greyscale = false,
  className = "",
}: {
  app: unknown;
  size?: number;
  greyscale?: boolean;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const rawName = text(app, "drive").trim();
  const key = rawName.toLowerCase().replace(/[\s-]+/g, "_");
  const src = resolveLogoUrl(key);
  const bg = WORKSPACE_COLORS[key] ?? "#4285F4";
  const label = formatWorkspaceLabel(rawName) || "Workspace";
  const badgeText = initials(label) || "G";

  const greyClass = greyscale
    ? "grayscale opacity-60 transition-all duration-200 group-hover:grayscale-0 group-hover:opacity-100 hover:grayscale-0 hover:opacity-100"
    : "transition-transform duration-200";

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={label}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setImgError(true)}
        className={`block shrink-0 object-contain ${greyClass} ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-xs ${greyClass} ${className}`}
      style={{
        width: size,
        height: size,
        background: bg,
        fontSize: Math.max(12, Math.round(size * 0.42)),
      }}
    >
      {badgeText}
    </span>
  );
}
