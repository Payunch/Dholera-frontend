import crypto from "crypto";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

const CORE_REVALIDATE_PATHS = [
  "/",
  "/blogs",
  "/hi/blogs",
  "/gu/blogs",
  "/tp-maps",
  "/projects",
  "/navagam_project",
  "/infrastructure",
  "/sitemap.xml",
];

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const TAG_PATTERN = /^[a-z0-9_-]+$/i;
const MAX_CUSTOM_PATHS = 20;

function timingSafeSecretMatch(provided, expected) {
  if (!provided || !expected) return false;
  const providedDigest = crypto
    .createHash("sha256")
    .update(String(provided), "utf8")
    .digest();
  const expectedDigest = crypto
    .createHash("sha256")
    .update(String(expected), "utf8")
    .digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

function extractSecretFromRequest(request) {
  const headerSecret = request.headers.get("x-revalidate-secret");
  if (headerSecret) return headerSecret.trim();

  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match && match[1]) return match[1].trim();
  }

  return "";
}

function hasUnsafePathChars(str) {
  if (!str.startsWith("/")) return true;
  if (str.startsWith("//")) return true;
  if (str.includes("//")) return true;
  if (str.includes("..")) return true;
  if (str.includes("\\")) return true;
  if (/[\x00-\x1f\x7f]/.test(str)) return true;
  return false;
}

function isSafeRelativePath(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 300) return false;
  if (hasUnsafePathChars(trimmed)) return false;

  let current = trimmed;
  for (let pass = 0; pass < 3; pass += 1) {
    let decoded;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return false;
    }
    if (hasUnsafePathChars(decoded)) return false;
    if (decoded === current) break;
    current = decoded;
  }

  return true;
}

export async function POST(request) {
  const expectedSecret = (process.env.REVALIDATE_SECRET || "").trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured" },
      { status: 503 }
    );
  }

  const providedSecret = extractSecretFromRequest(request);
  if (!timingSafeSecretMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  let body = {};
  const rawBody = await request.text();
  if (rawBody && rawBody.trim().length > 0) {
    try {
      const parsed = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { ok: false, error: "Invalid JSON payload" },
          { status: 400 }
        );
      }
      body = parsed;
    } catch {
      return NextResponse.json(
        { ok: false, error: "Malformed JSON payload" },
        { status: 400 }
      );
    }
  }

  if (body.paths !== undefined) {
    if (!Array.isArray(body.paths) || body.paths.length > MAX_CUSTOM_PATHS) {
      return NextResponse.json(
        {
          ok: false,
          error: `paths must be an array of at most ${MAX_CUSTOM_PATHS} relative paths`,
        },
        { status: 400 }
      );
    }
    for (const candidate of body.paths) {
      if (!isSafeRelativePath(candidate)) {
        return NextResponse.json(
          { ok: false, error: "Invalid path in paths array" },
          { status: 400 }
        );
      }
    }
  }

  const tagsSet = new Set(["updates"]);
  if (Array.isArray(body.tags)) {
    for (const tag of body.tags.slice(0, 10)) {
      if (typeof tag === "string" && TAG_PATTERN.test(tag.trim())) {
        tagsSet.add(tag.trim());
      }
    }
  }

  const pathsSet = new Set(CORE_REVALIDATE_PATHS);

  if (typeof body.slug === "string") {
    const cleanSlug = body.slug.trim();
    if (SLUG_PATTERN.test(cleanSlug)) {
      pathsSet.add(`/blogs/${cleanSlug}`);
      pathsSet.add(`/hi/blogs/${cleanSlug}`);
      pathsSet.add(`/gu/blogs/${cleanSlug}`);
    }
  }

  if (Array.isArray(body.paths)) {
    for (const p of body.paths) {
      pathsSet.add(p.trim());
    }
  }

  const revalidatedTags = Array.from(tagsSet);
  const revalidatedPaths = Array.from(pathsSet);

  for (const tag of revalidatedTags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const p of revalidatedPaths) {
    revalidatePath(p);
  }

  return NextResponse.json(
    {
      ok: true,
      revalidated: {
        tags: revalidatedTags,
        paths: revalidatedPaths,
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}

function methodNotAllowed() {
  return NextResponse.json(
    { ok: false, error: "Method Not Allowed" },
    { status: 405, headers: { Allow: "POST" } }
  );
}

export async function GET() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

export async function PATCH() {
  return methodNotAllowed();
}
