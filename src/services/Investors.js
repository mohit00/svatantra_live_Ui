import { ServerHeaders } from "@/utils/RequestHeaders";

/**
 * Strapi host for the Investor Relations data only. INVESTORS_STRAPI_BASE_URL
 * lets a developer read these pages from another Strapi (e.g. live, GET only)
 * while every other service keeps using STRAPI_DO_BASE_URL. Unset, it is the
 * same host as before. Server-side only: no NEXT_PUBLIC_ prefix on purpose.
 */
const investorsBaseUrl = () =>
	process.env.INVESTORS_STRAPI_BASE_URL || process.env.STRAPI_DO_BASE_URL;

/** Fetch Investors Data */
export const getInvestors = async () => {
	const req = await fetch(
		`${investorsBaseUrl()}/api/investor-categories?populate[0]=thumbnail`,
		ServerHeaders
	);
	const res = await req.json();
	return res;
};

/**
 * Nested subcategory populate paths, one list per Strapi schema we have seen.
 * Strapi needs the component field names in the query, so these are the only
 * schema-specific strings; the frontend itself reads whatever comes back.
 * - live:  Subcategorys -> subcategorierow -> media
 * - local: Subcategorys -> newrows         -> media
 */
const SUBCATEGORY_POPULATE_VARIANTS = [
	[
		"slugRow.Category.Subcategorys",
		"slugRow.Category.Subcategorys.subcategorierow",
		"slugRow.Category.Subcategorys.subcategorierow.media",
	],
	[
		"slugRow.Category.Subcategorys",
		"slugRow.Category.Subcategorys.newrows",
		"slugRow.Category.Subcategorys.newrows.media",
	],
	[], // Strapi without the subcategory component at all
];

/** The variant this Strapi accepted last time, so a 400 is paid for once */
let workingVariant = 0;

/** Populate query for a category's sections plus one subcategory variant */
const slugPopulate = (variant) =>
	[
		"thumbnail",
		"slugRow",
		"slugRow.row",
		"slugRow.row.media",
		"slugRow.Category",
		"slugRow.Category.row",
		"slugRow.Category.row.media",
		...SUBCATEGORY_POPULATE_VARIANTS[variant],
	]
		.map((path, i) => `populate[${i}]=${path}`)
		.join("&");

/** Fetch one populate variant. Resolves to { status, body }; network errors throw. */
const fetchInvestorsSlug = async (slug, variant) => {
	const req = await fetch(
		`${investorsBaseUrl()}/api/investor-categories?${slugPopulate(
			variant
		)}&filters[slug][$eq]=${encodeURIComponent(slug)}`,
		ServerHeaders
	);
	const body = await req.json().catch(() => null);
	return { status: req.status, body };
};

/**
 * Fetch Investors Slug Data. Always resolves with `data` as an array, or throws.
 *
 * Only a 400 (Strapi rejecting a populate path it does not have) moves on to
 * the next variant. Auth (401/403), server (5xx), connectivity and malformed
 * responses are NOT swallowed: they throw so they surface as a real error
 * instead of an empty page.
 */
export const getInvestorsSlug = async (slug) => {
	let variant = workingVariant;
	let result = await fetchInvestorsSlug(slug, variant);

	while (
		result.status === 400 &&
		variant < SUBCATEGORY_POPULATE_VARIANTS.length - 1
	) {
		variant += 1;
		console.warn(
			`[investors] Strapi rejected the subcategory populate (400); trying variant ${variant}.`,
			result.body?.error?.message
		);
		result = await fetchInvestorsSlug(slug, variant);
	}

	if (!Array.isArray(result.body?.data)) {
		throw new Error(
			`[investors] Strapi investor-categories request failed (HTTP ${result.status}): ${
				result.body?.error?.message || "unexpected response"
			}`
		);
	}

	workingVariant = variant;
	return result.body;
};

/** Fetch Investors Slug inside slug Data */
export const getInvestorsSlugInsideSlug = async (slug) => {
	try {
		const req = await fetch(
			`${investorsBaseUrl()}/api/investor-categories?populate[0]=thumbnail&populate[1]=slugRow&populate[2]=slugRow.row&populate[3]=slugRow.row.media&populate[4]=slugRow.Category&populate[5]=slugRow.Category.row&populate[6]=slugRow.Category.row.media&populate[7]=slugRow.Category.Subcategorys&populate[8]=slugRow.Category.Subcategorys.newrows&populate[9]=slugRow.Category.Subcategorys.newrows.media`,
			ServerHeaders
		);

		const res = await req.json();
		console.log("Full API Response:", res); // Debugging ke liye print karo

		// Check karo ki API data sahi aa raha hai
		if (!res?.data || !Array.isArray(res.data)) {
			console.error("Invalid API response:", res);
			return { data: [] };
		}

		// **SlugRow ko filter karo jo URL slug se match kare**
		const filteredData = res.data
			.map((item) => {
				console.log("Checking item:", item); // Debugging ke liye

				// **Directly slugRow access karo**
				const matchedSlugRow = item?.slugRow?.find(
					(row) =>
						row.slug.trim().toLowerCase().replace(/\s+/g, "-") ===
						slug.trim().toLowerCase().replace(/\s+/g, "-")
				);

				console.log("Matched Slug Row:", matchedSlugRow); // Debugging ke liye

				if (matchedSlugRow) {
					return {
						...item,
						slugRow: [matchedSlugRow], // Sirf matched slugRow return karo
					};
				}
				return null;
			})
			.filter(Boolean); // Null values hata do

		console.log("Filtered Data:", filteredData); // Debugging ke liye

		return { data: filteredData };
	} catch (error) {
		console.error("Error fetching data:", error);
		return { data: [] };
	}
};
