import { NextResponse } from "next/server";

/**
 * VAPT #142928: candidate CVs must not be downloadable from /uploads/<file>.
 *
 * Next.js serves public/uploads straight from disk, so Strapi never sees those requests. This
 * middleware runs before the static file handler and asks Strapi (GET /api/jobs-leads/cv-check,
 * existing AUTH_TOKEN) about the requested file. A file is DENIED (404) when it is
 *   - attached to a jobs-lead `cv` field (a candidate CV), or
 *   - an orphan: uploaded through the public API (no admin creator) and attached to nothing.
 *     Every CV starts life as exactly this (upload first, lead second), and goes back to it when
 *     its lead is deleted or its CV relation is removed. Duplicate uploads of the same resume that
 *     were never saved into a lead are orphans too.
 * Everything else (admin-created media, files attached to other content, derived thumbnails and
 * names Strapi has no record of) continues to the normal static handler unchanged.
 *
 * Fail closed:
 *   - a name that Strapi could never have generated, a path that only looks like /uploads
 *     ("uploads.", "uploads::$INDEX_ALLOCATION", ...), a nested path or a malformed encoding
 *     answers 404 without a lookup;
 *   - if Strapi cannot answer, a remembered deny stays denied, but an expired allow is NOT trusted
 *     (the file may have just become a CV) and anything unverified answers 503.
 * Requests outside /uploads (pages, APIs, /amalgamated-company, ...) return immediately.
 *
 * The matcher covers every path. The decision is made on the decoded, normalised path, so a request
 * that reaches /uploads through another prefix (e.g. /_next/static/..%2F..%2Fuploads%2F<file>, which
 * a matcher exclusion would have skipped) is judged like a direct one.
 *
 * Runs on the Node.js runtime (stable in Next 15.5) so the cache below lives for the life of the
 * server process. Needs `next start`; it does not exist in a static export.
 */

// Deny uploads that have no admin creator and no relation at all (see above). Reported by Strapi as `orphan`.
const DENY_ORPHANS = true;

// Strapi (dev mode especially) occasionally stalls for ~2 s under load; an unanswered lookup is a 503, so
// waiting a little longer avoids refusing legitimate files without making anything less safe.
const CHECK_TIMEOUT_MS = 5000;
const CV_DENY_TTL_MS = 24 * 60 * 60 * 1000; // attached to a lead: stays denied (and an orphan verdict follows if that changes)
const ORPHAN_DENY_TTL_MS = 60 * 1000; // an admin may attach an orphan to public content, so re-check soon
const ALLOW_TTL_MS = 60 * 1000; // an allow is never trusted past this, not even while Strapi is down
const MAX_ENTRIES = 5000;

// What a stored upload name looks like ("<name>_<hash>.<ext>"). Anything else cannot be a file Strapi
// stored, and is refused: that also removes names that are aliases on some file systems (trailing
// dot, "::$DATA", "~1" short names, ...).
const STORED_NAME = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,253}[A-Za-z0-9_-]$/;

const cache = new Map(); // name -> { deny: boolean, ttl: number, at: number }
const inFlight = new Map(); // name -> Promise<{ deny, ttl } | null>
let lastLogAt = 0;

/** logFailure - at most one line a minute, never the file name (it carries a candidate's name) */
function logFailure(message) {
	const now = Date.now();
	if (now - lastLogAt < 60 * 1000) return;
	lastLogAt = now;
	console.error(`[cv-guard] ${message}`);
}

/**
 * uploadTarget - what this request would be served from, or null when it is not about /uploads.
 * Mirrors the static handler (decode once, \ is /, merge slashes, resolve . and ..) and matches
 * case-insensitively, so no encoding trick can reach a file without being looked at here.
 * { name: "" } means "an /uploads request that must be refused" (malformed, nested, or a look-alike
 * of the folder name).
 */
function uploadTarget(rawPath) {
	let decoded;
	try {
		decoded = decodeURIComponent(rawPath);
	} catch {
		return /upload/i.test(rawPath) ? { name: "" } : null;
	}
	if (decoded.includes("\0")) return { name: "" };

	const parts = [];
	for (const segment of decoded.split("\\").join("/").split("/")) {
		if (segment === "..") parts.pop();
		else if (segment !== "." && segment !== "") parts.push(segment);
	}

	const first = (parts[0] || "").toLowerCase();
	if (!first.startsWith("uploads")) return null;
	// "uploads." / "uploads " / "uploads::$INDEX_ALLOCATION" resolve to the folder on some file systems
	if (first !== "uploads") return { name: "" };

	// flat folder: /uploads/<name>; anything deeper is not a file Strapi stored
	if (parts.length === 1) return null;
	return parts.length === 2 ? { name: parts[1] } : { name: "" };
}

/** lookup - { deny, ttl } from Strapi's answer, or null when it could not be verified */
async function lookup(name) {
	const base = process.env.STRAPI_DO_BASE_URL;
	const token = process.env.AUTH_TOKEN;
	if (!base || !token) {
		logFailure("STRAPI_DO_BASE_URL / AUTH_TOKEN not set; refusing /uploads requests");
		return null;
	}
	try {
		const res = await fetch(`${base}/api/jobs-leads/cv-check?name=${encodeURIComponent(name)}`, {
			headers: { Authorization: `Bearer ${token}` },
			signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
			cache: "no-store",
		});
		if (!res.ok) {
			logFailure(`Strapi cv-check answered HTTP ${res.status}`);
			return null;
		}
		const { data } = await res.json();
		if (typeof data?.cv !== "boolean") {
			logFailure("Strapi cv-check returned an unexpected body");
			return null;
		}
		if (data.cv) return { deny: true, ttl: CV_DENY_TTL_MS };
		if (DENY_ORPHANS && data.orphan === true) return { deny: true, ttl: ORPHAN_DENY_TTL_MS };
		return { deny: false, ttl: ALLOW_TTL_MS };
	} catch (err) {
		logFailure(`Strapi cv-check failed: ${err.name}`);
		return null;
	}
}

/** remember - store a verdict, dropping the oldest entries when the cache is full */
function remember(name, verdict) {
	cache.delete(name);
	cache.set(name, { ...verdict, at: Date.now() });
	while (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value);
}

/** shouldDeny - true = deny, false = allow, null = unverifiable (fail closed) */
async function shouldDeny(name) {
	const hit = cache.get(name);
	if (hit && Date.now() - hit.at < hit.ttl) return hit.deny;

	// one Strapi call per file at a time
	let pending = inFlight.get(name);
	if (!pending) {
		pending = lookup(name)
			.then((verdict) => {
				if (verdict) remember(name, verdict);
				return verdict;
			})
			.finally(() => inFlight.delete(name));
		inFlight.set(name, pending);
	}
	const verdict = await pending;
	if (verdict) return verdict.deny;

	// Strapi could not answer: a remembered deny stays denied; an expired allow is not trusted
	return hit && hit.deny ? true : null;
}

/** middleware */
export async function middleware(request) {
	const target = uploadTarget(request.nextUrl.pathname);
	if (!target) return NextResponse.next();

	// malformed, nested or look-alike /uploads paths, and names Strapi could never have stored: refused
	if (!target.name || !STORED_NAME.test(target.name)) {
		return new NextResponse("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
	}

	const deny = await shouldDeny(target.name);
	if (deny === false) return NextResponse.next();

	if (deny === true) {
		// same answer as a file that does not exist, so a CV URL reveals nothing
		return new NextResponse("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
	}
	return new NextResponse("Service Unavailable", {
		status: 503,
		headers: { "Cache-Control": "no-store", "Retry-After": "30" },
	});
}

// Every path: the decision is made on the decoded, normalised path inside, so no prefix can be used
// to skip it (a "/_next/static|_next/image" exclusion was reachable via /_next/static/../../uploads/...).
export const config = {
	runtime: "nodejs",
	matcher: ["/:path*"],
};
