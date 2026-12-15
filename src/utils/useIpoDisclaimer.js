// MODULES //
import { useState, useCallback } from "react";

/** Canonical IPO page. Reached only after "I Confirm" on the disclaimer. */
export const IPO_PAGE_URL = "/investor-relations/initial-public-offerings";

/**
 * Shared state + handlers for IpoDisclaimerPopup, used by every entry point
 * (header Investors menu, /investors card) so they behave identically.
 *
 * - open()      : show the popup, stay on the current page
 * - onConfirm   : close and go to the IPO page
 * - onClose     : X, backdrop, Escape and "I Do Not Confirm" - close, stay put
 */
export default function useIpoDisclaimer() {
	const [isOpen, setIsOpen] = useState(false);

	const open = useCallback(() => setIsOpen(true), []);
	const onClose = useCallback(() => setIsOpen(false), []);
	const onConfirm = useCallback(() => {
		setIsOpen(false);
		window.location.href = IPO_PAGE_URL;
	}, []);

	return { isOpen, open, onClose, onConfirm };
}

/** True for the header menu entry that points at the IPO page */
export const isIpoMenuItem = (page) => {
	const url = (page?.pageUrl || "").toLowerCase();
	const name = (page?.pageName || "").trim().toLowerCase();
	return (
		url.includes("initial-public-offering") ||
		name === "initial public offering" ||
		name === "initial public offerings"
	);
};
