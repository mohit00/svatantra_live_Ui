const crypto = require("crypto");
const { gtmSnippet } = require("./src/utils/gtmSnippet");

/** @type {import('next').NextConfig} */
// VAPT #142804: only `next dev` may ever get 'unsafe-eval'. Matching
// "=== development" (rather than "!== production") means an unset or custom
// NODE_ENV on a server can no longer leak it into a production CSP.
const isDev = process.env.NODE_ENV === "development";

// SHA-256 of the inline GTM loader rendered by pages/_app.js. Lets script-src
// drop 'unsafe-inline'. Derived from the same string that is rendered.
const gtmSnippetHash = `'sha256-${crypto
	.createHash("sha256")
	.update(gtmSnippet, "utf8")
	.digest("base64")}'`;

const nextConfig = {
	reactStrictMode: false,

	// VAPT #8: stop sending the "X-Powered-By: Next.js" response header.
	poweredByHeader: false,

	images: {
		domains: ["img.youtube.com"],
		unoptimized: true,
	},
	eslint: {
		ignoreDuringBuilds: true,
	},

	async redirects() {
		return [
			/**
			 * The IPO content has a single canonical URL:
			 * /investor-relations/initial-public-offerings
			 *
			 * These two legacy paths rendered the same Strapi category. The
			 * section-level one was a second implementation
			 * (pages/investors/[slug]/[according_slug]/index.js) that also
			 * bypassed the DRHP / Draft Abridged Prospectus disclaimer, so it
			 * is collapsed here at the routing layer rather than gated twice.
			 *
			 * Scoped to the initial-public-offerings slug on purpose: the same
			 * [according_slug] route still serves 22 URLs for the other six
			 * investor categories, and none of them are affected.
			 *
			 * :section* also covers any future section added under the IPO
			 * category in Strapi, so a new one cannot reopen the bypass.
			 */
			{
				source: "/investors/initial-public-offerings/:section*",
				destination: "/investor-relations/initial-public-offerings",
				permanent: true,
			},
			{
				source: "/investors/initial-public-offerings",
				destination: "/investor-relations/initial-public-offerings",
				permanent: true,
			},

			/**
			 * Legacy / mistyped paths that were returning 404s.
			 *
			 * The first four are singular-plural and hyphenation slips against
			 * pages that do exist under a slightly different slug, so each one
			 * points at its real page. The last two have no equivalent page on
			 * the site any more and fall back to the homepage.
			 *
			 * Every source is an exact path with no :param, so none of them can
			 * shadow a working route. /investor-relations in particular has no
			 * index page (only pages/investor-relations/[slug].js), and matching
			 * it exactly leaves all seven category URLs under it untouched --
			 * including /investor-relations/initial-public-offerings, which the
			 * two redirects above target.
			 *
			 * statusCode: 301 rather than permanent: true, which Next emits as
			 * a 308. Both are permanent and Google treats them alike, but the
			 * 404s these replace were reported against a 301 expectation, so
			 * the literal status is pinned here. Same redirects() mechanism
			 * either way -- `statusCode` and `permanent` are mutually
			 * exclusive on a single rule, so these do not set both.
			 */
			{
				source: "/our-products/individual-loans",
				destination: "/our-products/individual-loan",
				statusCode: 301,
			},
			{
				source: "/our-products/microfinance-loans",
				destination: "/our-products/microfinance-loan",
				statusCode: 301,
			},
			{
				source: "/connect-with-us/contact",
				destination: "/contact",
				statusCode: 301,
			},
			{
				source: "/amalgamated-company/schemeofamalgamation",
				destination: "/amalgamated-company",
				statusCode: 301,
			},
			{
				source: "/media/media-mention",
				destination: "/",
				statusCode: 301,
			},
			{
				source: "/investor-relations",
				destination: "/",
				statusCode: 301,
			},
			/**
			 * Temporarily disable Career pages.
			 * All three URLs redirect to the homepage using HTTP 307.
			 * These rules can be removed when the Career section is re-enabled.
			 */
			{
				source: "/careers",
				destination: "/",
				statusCode: 307,
			},
			{
				source: "/careers/job-opening",
				destination: "/",
				statusCode: 307,
			},
			{
				source: "/careers/career-contact-form",
				destination: "/",
				statusCode: 307,
			},
		];
	},

	async headers() {
		return [
			{
				source: "/(.*)", // applies to all routes
				headers: [
					{
						// Notes on the CSP (VAPT #5, #142804):
						// - script-src has no 'unsafe-inline'. The only executable inline
						//   script is the GTM loader injected by next/script in
						//   pages/_app.js; it is allowed by SHA-256 hash (see
						//   src/utils/gtmSnippet.js). JSON-LD and __NEXT_DATA__ are
						//   non-executable data blocks and are not governed by script-src.
						//   Scripts GTM itself loads by URL still need their host listed
						//   below. GTM Custom HTML tags that carry INLINE code are blocked
						//   by this policy; check the GTM container before deploying.
						// - script-src has no 'unsafe-eval' in production; it is added for
						//   `next dev` only (React Refresh needs it).
						// - 'wasm-unsafe-eval' permits WebAssembly compilation only, not
						//   eval()/Function().
						// - style-src-elem gets 'unsafe-inline' in `next dev` ONLY: the dev server
						//   injects all compiled CSS as inline <style> tags (and a
						//   data-next-hide-fouc one). Production builds emit <link
						//   rel=stylesheet> and no <style> tags, so production stays strict.
						// - style-src is split: <style> elements (style-src-elem) no longer
						//   allow 'unsafe-inline'. Only style="" attributes
						//   (style-src-attr) do, because React style={{}}, GSAP, Swiper,
						//   Lenis and lightGallery write style attributes that hashes and
						//   nonces cannot cover. Attributes cannot execute script.
						// - The Strapi origin is intentionally not in default-src: the
						//   browser only loads Strapi media from the public CMS host
						//   (already in img-src/media-src), while server-side fetches via
						//   STRAPI_DO_BASE_URL are never subject to CSP.
						key: "Content-Security-Policy",
						value: `
							default-src 'self';
							media-src 'self' https://svatantracms.tinglabs.in;
							script-src 'self' ${gtmSnippetHash} 'wasm-unsafe-eval' ${isDev ? "'unsafe-eval' 'unsafe-inline'" : ""} https://www.clarity.ms/ https://googleads.g.doubleclick.net/ https://connect.facebook.net/ https://www.googletagmanager.com/ https://www.youtube.com https://s.ytimg.com https://maps.googleapis.com https://maps.gstatic.com;
							style-src 'self' https://fonts.googleapis.com https://maps.googleapis.com https://maps.gstatic.com;
							style-src-elem 'self' ${isDev ? "'unsafe-inline'" : ""} https://fonts.googleapis.com https://maps.googleapis.com https://maps.gstatic.com;
							style-src-attr 'unsafe-inline';
							img-src 'self' data: https://www.google.co.in/ https://www.googletagmanager.com/ https://svatantracms.tinglabs.in https://img.youtube.com https://i.ytimg.com https://maps.googleapis.com https://maps.gstatic.com https://*.google.com https://*.ggpht.com https://www.svatantramicrofin.com http://svatantramicrofin.com;
							font-src 'self' data: https://fonts.gstatic.com https://maps.gstatic.com;
							connect-src 'self' https://cdn.jsdelivr.net/ https://f.clarity.ms/ https://svatantracms.tinglabs.in https://analytics.google.com/ https://www.youtube.com https://maps.googleapis.com https://www.google.com/ https://unpkg.com;
							frame-src https://www.googletagmanager.com/ https://www.youtube.com https://www.youtube-nocookie.com/ https://www.google.com https://maps.google.com https://www.google.com/maps;
							object-src 'none';
							base-uri 'self';
							form-action 'self';
							upgrade-insecure-requests;
						`
							.replace(/\s{2,}/g, " ")
							.trim(),
					},
					{
						key: "X-Frame-Options",
						value: "DENY",
					},
					{
						key: "X-Content-Type-Options",
						value: "nosniff",
					},
					{
						key: "X-Permitted-Cross-Domain-Policies",
						value: "none",
					},
					{
						key: "Referrer-Policy",
						value: "strict-origin-when-cross-origin",
					},
					{
						key: "Permissions-Policy",
						value: "geolocation=(), camera=(), microphone=()",
					},
				],
			},
		];
	},
};

module.exports = nextConfig;
