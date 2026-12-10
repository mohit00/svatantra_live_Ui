import { ServerHeaders } from "@/utils/RequestHeaders";

/** Fetch Investors Data */
export const getInvestors = async () => {
	const req = await fetch(
		`${process.env.STRAPI_DO_BASE_URL}/api/investor-categories?populate[0]=thumbnail`,
		ServerHeaders
	);
	const res = await req.json();
	return res;
};

/**
 * Populate query for a category's sections. The Category -> Subcategorys ->
 * newrows branch is optional: if the connected Strapi does not expose it
 * (older schema, or the component is renamed) Strapi rejects the whole query
 * with an error body and `data: null`, so we retry without that branch.
 */
const slugPopulate = (withSubcategories) =>
	[
		"thumbnail",
		"slugRow",
		"slugRow.row",
		"slugRow.row.media",
		"slugRow.Category",
		"slugRow.Category.row",
		"slugRow.Category.row.media",
		...(withSubcategories
			? [
					"slugRow.Category.Subcategorys",
					"slugRow.Category.Subcategorys.newrows",
					"slugRow.Category.Subcategorys.newrows.media",
			  ]
			: []),
	]
		.map((path, i) => `populate[${i}]=${path}`)
		.join("&");

/** Fetch one populate variant. Resolves to { status, body }; network errors throw. */
const fetchInvestorsSlug = async (slug, withSubcategories) => {
	const req = await fetch(
		`${process.env.STRAPI_DO_BASE_URL}/api/investor-categories?${slugPopulate(
			withSubcategories
		)}&filters[slug][$eq]=${encodeURIComponent(slug)}`,
		ServerHeaders
	);
	const body = await req.json().catch(() => null);
	return { status: req.status, body };
};

/**
 * Fetch Investors Slug Data. Always resolves with `data` as an array, or throws.
 *
 * Only a 400 (Strapi rejecting the Subcategorys populate) triggers the
 * fallback. Auth (401/403), server (5xx), connectivity and malformed-response
 * errors are NOT swallowed: they throw so they surface as a real error instead
 * of an empty page.
 */
export const getInvestorsSlug = async (slug) => {
	let result = await fetchInvestorsSlug(slug, true);

	if (result.status === 400) {
		console.warn(
			"[investors] Strapi rejected the Subcategorys populate (400); retrying without it.",
			result.body?.error?.message
		);
		result = await fetchInvestorsSlug(slug, false);
	}

	if (!Array.isArray(result.body?.data)) {
		throw new Error(
			`[investors] Strapi investor-categories request failed (HTTP ${result.status}): ${
				result.body?.error?.message || "unexpected response"
			}`
		);
	}

	return result.body;
};

/** Fetch Investors Slug inside slug Data */
export const getInvestorsSlugInsideSlug = async (slug) => {
	try {
		const req = await fetch(
			`${process.env.STRAPI_DO_BASE_URL}/api/investor-categories?populate[0]=thumbnail&populate[1]=slugRow&populate[2]=slugRow.row&populate[3]=slugRow.row.media&populate[4]=slugRow.Category&populate[5]=slugRow.Category.row&populate[6]=slugRow.Category.row.media&populate[7]=slugRow.Category.Subcategorys&populate[8]=slugRow.Category.Subcategorys.newrows&populate[9]=slugRow.Category.Subcategorys.newrows.media`,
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
