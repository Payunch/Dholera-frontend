import { API_BASE_URL } from "@/lib/api";
import { projects as staticProjects } from "@/data/projects";

const VALID_SLUG_REGEX = /^[a-z0-9-]{2,120}$/i;

export function safeJsonParse(value, fallback = null) {
  if (!value) return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function normalizeProjectRecord(raw, staticFallback = null) {
  if (!raw && !staticFallback) return null;
  const merged = {
    ...(staticFallback || {}),
    ...(raw || {}),
  };

  return {
    ...merged,
    plotSizeCategories: safeJsonParse(merged.plotSizeCategories, []),
    naPermissions: safeJsonParse(merged.naPermissions, []),
    verificationEvidence: safeJsonParse(merged.verificationEvidence, []),
    verificationStatus: merged.verificationStatus || (staticFallback ? "unverified" : "unverified"),
    reraStatus:
      merged.reraStatus ||
      (merged.reraApproved ? "RERA Approved" : "Pending Verification"),
  };
}

export async function getProjectBySlug(slug) {
  const cleanSlug = String(slug || "").trim();
  if (!VALID_SLUG_REGEX.test(cleanSlug)) {
    return null;
  }

  const staticFallback = staticProjects.find((p) => p.slug === cleanSlug) || null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(
      `${API_BASE_URL}/content/projects/${encodeURIComponent(cleanSlug)}`,
      {
        cache: "no-store",
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && data.slug) {
        return normalizeProjectRecord(data, staticFallback);
      }
    }

    if (res.status === 404 && !staticFallback) {
      return null;
    }
  } catch {
    // Fallback to static catalog only if the slug is one of the static projects
  }

  return staticFallback ? normalizeProjectRecord(null, staticFallback) : null;
}
