/**
 * Turns a Strapi investor "Category" entry into a tree the page can render,
 * without knowing any client content or how many levels deep it goes.
 *
 * The rules are structural, not name based, so a new category, subcategory,
 * document row or level added in Strapi needs no code change:
 *
 * - a node's title is the first non-empty text field of TITLE_KEYS. Strapi
 *   spells it differently per component (text, Text, test, Title ...);
 * - every array field of a node (except `media`) lists its children;
 * - a child that itself has array fields is a GROUP (a subcategory) and is
 *   walked recursively; anything else is a document ROW (title + files);
 * - `media` may be a single file, a list of files, or empty.
 */

/** Text fields a component may use for its heading, in priority order */
const TITLE_KEYS = ["text", "Text", "test", "title", "Title", "name", "Name"];

/** Guard against a malformed (cyclic or absurdly deep) response */
const MAX_DEPTH = 12;

/** Only Strapi component objects take part in the tree */
const isObject = (value) =>
	value !== null && typeof value === "object" && !Array.isArray(value);

/** Display title of a node, trimmed; "" when it has none */
export const getNodeTitle = (node) => {
	for (const key of TITLE_KEYS) {
		const value = node?.[key];
		if (typeof value === "string" && value.trim()) return value.trim();
	}
	return "";
};

/** Downloadable files of a row: single object or list, missing urls dropped, no duplicates */
const getFiles = (media) => {
	const seen = new Set();
	return (Array.isArray(media) ? media : [media]).filter((file) => {
		if (!file?.url) return false;
		const key = file.id ?? file.url;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
};

/** Array fields of a node that can hold children (media is a file list, not children) */
const childLists = (node) =>
	Object.entries(node || {}).filter(
		([key, value]) => key !== "media" && Array.isArray(value)
	);

/** A child is a group when it has child lists of its own, even empty ones */
const isGroup = (item) => childLists(item).length > 0;

/** Does this node, or anything below it, hold something to show? */
export const hasContent = (node) =>
	Boolean(node) &&
	(node.rows.length > 0 || node.groups.some((group) => hasContent(group)));

/**
 * Build { id, title, rows: [{ id, title, files }], groups: [<same shape>] }.
 * Groups with nothing inside them are pruned so they leave no blank space.
 */
export const buildInvestorTree = (node, depth = 0) => {
	if (!isObject(node) || depth > MAX_DEPTH) return null;

	const rows = [];
	const groups = [];

	childLists(node).forEach(([, items]) => {
		items.forEach((item) => {
			if (!isObject(item)) return;

			if (isGroup(item)) {
				const group = buildInvestorTree(item, depth + 1);
				if (hasContent(group)) groups.push(group);
				return;
			}

			const title = getNodeTitle(item);
			const files = getFiles(item.media);
			if (title || files.length > 0) {
				rows.push({ id: item.id, title, files });
			}
		});
	});

	return { id: node.id, title: getNodeTitle(node), rows, groups };
};
