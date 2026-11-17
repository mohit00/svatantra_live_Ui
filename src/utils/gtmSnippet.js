/**
 * Google Tag Manager bootstrap snippet (VAPT #142804).
 *
 * Single source of truth for the inline GTM loader, shared by:
 *   - pages/_app.js     -> renders it via next/script
 *   - next.config.js    -> hashes it into the CSP `script-src` allow-list
 *
 * It is plain CommonJS so next.config.js (which cannot import ESM from src/)
 * can require() it. The CSP hash is computed from this exact string, so the
 * rendered script and the allowed hash can never drift apart. Any edit to the
 * text below (including whitespace) changes the hash automatically on the next
 * build/restart -- nothing else needs updating.
 */
const GTM_ID = "GTM-W5Z474C";

const gtmSnippet = `
						(function(w,d,s,l,i){w[l]=w[l]||[];
						w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
						var f=d.getElementsByTagName(s)[0],
						j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
						j.async=true;
						j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
						f.parentNode.insertBefore(j,f);
						})(window,document,'script','dataLayer','${GTM_ID}');
					`;

module.exports = { GTM_ID, gtmSnippet };
