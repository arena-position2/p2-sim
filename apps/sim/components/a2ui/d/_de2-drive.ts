import { text } from "../shared";

export interface DriveFileType {
  label: string;
  color: string;
  isFolder: boolean;
}

const MIME_MAP: Record<string, DriveFileType> = {
  "application/vnd.google-apps.folder": { label: "DIR", color: "#f59e0b", isFolder: true },
  "application/vnd.google-apps.document": { label: "DOC", color: "#4285f4", isFolder: false },
  "application/vnd.google-apps.spreadsheet": { label: "XLS", color: "#34a853", isFolder: false },
  "application/vnd.google-apps.presentation": { label: "PPT", color: "#fbbc04", isFolder: false },
  "application/vnd.google-apps.form": { label: "FORM", color: "#7b1fa2", isFolder: false },
  "application/vnd.google-apps.drawing": { label: "DRW", color: "#00bcd4", isFolder: false },
  "application/pdf": { label: "PDF", color: "#ef4444", isFolder: false },
  "image/png": { label: "IMG", color: "#00897b", isFolder: false },
  "image/jpeg": { label: "IMG", color: "#00897b", isFolder: false },
  "image/webp": { label: "IMG", color: "#00897b", isFolder: false },
  "video/mp4": { label: "VID", color: "#6366f1", isFolder: false },
};

const SHORT_MAP: Record<string, DriveFileType> = {
  folder: { label: "DIR", color: "#f59e0b", isFolder: true },
  dir: { label: "DIR", color: "#f59e0b", isFolder: true },
  doc: { label: "DOC", color: "#4285f4", isFolder: false },
  docx: { label: "DOC", color: "#4285f4", isFolder: false },
  document: { label: "DOC", color: "#4285f4", isFolder: false },
  sheet: { label: "XLS", color: "#34a853", isFolder: false },
  xlsx: { label: "XLS", color: "#34a853", isFolder: false },
  csv: { label: "CSV", color: "#34a853", isFolder: false },
  spreadsheet: { label: "XLS", color: "#34a853", isFolder: false },
  slide: { label: "PPT", color: "#fbbc04", isFolder: false },
  slides: { label: "PPT", color: "#fbbc04", isFolder: false },
  pptx: { label: "PPT", color: "#fbbc04", isFolder: false },
  gslides: { label: "PPT", color: "#fbbc04", isFolder: false },
  presentation: { label: "PPT", color: "#fbbc04", isFolder: false },
  form: { label: "FORM", color: "#7b1fa2", isFolder: false },
  pdf: { label: "PDF", color: "#ef4444", isFolder: false },
  image: { label: "IMG", color: "#00897b", isFolder: false },
  img: { label: "IMG", color: "#00897b", isFolder: false },
  png: { label: "IMG", color: "#00897b", isFolder: false },
  jpg: { label: "IMG", color: "#00897b", isFolder: false },
  video: { label: "VID", color: "#6366f1", isFolder: false },
  mp4: { label: "VID", color: "#6366f1", isFolder: false },
};

const DEFAULT_TYPE: DriveFileType = { label: "FILE", color: "#64748b", isFolder: false };

export function resolveDriveFileType(mimeOrType: unknown, fileName?: string): DriveFileType {
  const raw = text(mimeOrType).trim().toLowerCase();
  if (raw) {
    if (MIME_MAP[raw]) return MIME_MAP[raw];
    if (SHORT_MAP[raw]) return SHORT_MAP[raw];
    if (raw.includes("folder")) return SHORT_MAP.folder;
    if (raw.includes("pdf")) return SHORT_MAP.pdf;
    if (raw.includes("spreadsheet") || raw.includes("sheet")) return SHORT_MAP.sheet;
    if (raw.includes("presentation") || raw.includes("slide")) return SHORT_MAP.slide;
    if (raw.includes("document") || raw.includes("word")) return SHORT_MAP.doc;
    if (raw.includes("image")) return SHORT_MAP.image;
    if (raw.includes("video")) return SHORT_MAP.video;
  }
  if (fileName) {
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    if (SHORT_MAP[ext]) return SHORT_MAP[ext];
  }
  return DEFAULT_TYPE;
}

export function formatDriveTime(value: unknown): string {
  const raw = text(value).trim();
  if (!raw) return "";
  if (/ago|yesterday|today|just now/i.test(raw)) return raw;
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  const diffMs = Date.now() - parsed;
  if (diffMs < 0) return raw;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(parsed).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
