import { NextResponse } from "next/server";

/**
 * VAPT #142928: candidate CVs must not be downloadable from /uploads/<file>.
 *
 * Next.js serves public/uploads straight from disk, so Strapi never sees those requests. This
 * middleware runs before the static file handler, asks Strapi whether the requested file is
 * attached to a jobs-lead `cv` field (GET /api/jobs-leads/cv-check, existing AUTH_TOKEN) and
 * answers 404 for a CV. Every other file, including images, derived thumbnails and unknown
 * names, continues to the normal static handler unchanged.
 *
 * Fail closed: if the check cannot be completed and nothing usable is cached, /uploads/<file>
 * answers 503 rather than risk serving a CV. Requests outside /uploads (pages, APIs,
 * /amalgamated-company, ...) return immediately and are never affected.
 *
 * Runs on the Node.js runtime (stable in Next 15.5) so the cache below lives for the life of the
 * server process. Needs `next start`; it does not exist in a static export.
 */

// Set to true to also deny uploads that have no admin creator and no relation at all
// (abandoned public uploads). Reported by Strapi as `orphan`; not enforced until approved.
const DENY_ORPHANS = false;

const CHECK_TIMEOUT_MS = 2000;
const DENY_TTL_MS = 24 * 60 * 60 * 1000; // a CV never stops being a CV
const ALLOW_TTL_MS = 60 * 1000; // a file can later be attached to a lead, so re-check soon
const STALE_ALLOW_MS = 15 * 60 * 1000; // longest an expired "allow" is trusted while Strapi is failing
const MAX_ENTRIES = 5000;

// names Strapi generates ("<name>_<hash>.<ext>"); anything else cannot be a stored upload
const STORED_NAME = /^[A-Za-z0-9._-]{1,255}$/;

const cache = new Map(); // name -> { deny: boolean, at: number }
const inFlight = new Map(); // name -> Promise<boolean | null>
let lastLogAt = 0;

/** logFailure - at most one line a minute, never the file name (it carries a candidate's name) */
function logFailure(message) {
	const now = Date.now();
	if (now - lastLogAt < 60 * 1000) return;
	lastLogAt = now;
	console.error(`[cv-guard] ${message}`);
}

/**
 * uploadName - the file name this request would be served from public/uploads, or null when the
 * request is not for /uploads. Mirrors the static handler (decode once, \ is /, merge slashes,
 * resolve . and ..), and matches /uploads case-insensitively, so no encoding trick can reach a
 * file without being looked at here. { name: "" } means "malformed upload request".
 */
function uploadName(rawPath) {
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
	if (parts[0]?.toLowerCase() !== "uploads") return null;

	// flat folder: /uploads/<name>; deeper paths are not Strapi-stored files
	return parts.length === 2 ? { name: parts[1] } : parts.length === 1 ? null : { name: "", nested: true };
}

/** lookup - true = deny (CV), false = allow, null = could not be verified */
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
		return data.cv || (DENY_ORPHANS && data.orphan === true);
	} catch (err) {
		logFailure(`Strapi cv-check failed: ${err.name}`);
		return null;
	}
}

/** remember - store a verdict, dropping the oldest entries when the cache is full */
function remember(name, deny) {
	cache.delete(name);
	cache.set(name, { deny, at: Date.now() });
	while (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value);
}

/** shouldDeny - true = deny, false = allow, null = unverifiable (fail closed) */
async function shouldDeny(name) {
	const hit = cache.get(name);
	const age = hit ? Date.now() - hit.at : Infinity;
	if (hit && age < (hit.deny ? DENY_TTL_MS : ALLOW_TTL_MS)) return hit.deny;

	// one Strapi call per file at a time
	let pending = inFlight.get(name);
	if (!pending) {
		pending = lookup(name)
			.then((deny) => {
				if (deny !== null) remember(name, deny);
				return deny;
			})
			.finally(() => inFlight.delete(name));
		inFlight.set(name, pending);
	}
	const deny = await pending;
	if (deny !== null) return deny;

	// Strapi failed: a remembered CV stays denied, a recently allowed file may stay allowed
	if (hit && (hit.deny || age < STALE_ALLOW_MS)) return hit.deny;
	return null;
}

/** middleware */
export async function middleware(request) {
	const target = uploadName(request.nextUrl.pathname);
	if (!target) return NextResponse.next();

	// malformed or nested upload paths can only be 404s; never reach a stored file
	if (!target.name) return new NextResponse("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
	if (!STORED_NAME.test(target.name)) return NextResponse.next();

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

// Everything except Next's own static assets: the decision is made on the decoded path inside, so an
// encoded form such as /uploads%2F<file> (which a "/uploads/:path*" matcher would miss) is still caught.
export const config = {
	runtime: "nodejs",
	matcher: ["/((?!_next/static|_next/image).*)"],
};
