// MODULES //
import { useId, useRef, useState } from "react";
import Head from "next/head";

// COMPONENTS //
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MetaTags from "@/components/MetaTags";
import Breadcrumb from "@/components/Breadcrumb";

// STYLES //
import styles from "@/styles/pages/MediaKit.module.scss";

// IMAGES //
import plusIcon from "../public/img/icons/plus_arrow.svg";
import minusIcon from "../public/img/icons/minus_icon.svg";

// DATA //
import { hero, overview, stats, faqs, FAQ_INITIAL_COUNT, leadership, logos, spokesperson, contact } from "@/data/mediaKit";

/** fileName - the download name for a public file path */
const fileName = (path) => path.split("/").pop();

/** FaqItem - one accessible accordion row (native button, aria-expanded/controls) */
function FaqItem({ item, index, open, onToggle, baseId }) {
	const panelId = `${baseId}-panel`;
	const buttonId = `${baseId}-button`;
	const answer = Array.isArray(item.answer) ? item.answer : [item.answer];
	return (
		<div className={`${styles.faqItem} ${open ? styles.faqOpen : ""}`}>
			<h3 className={styles.faqHeading}>
				<button
					type="button"
					id={buttonId}
					className={`${styles.faqButton} font_primary color_light_black`}
					aria-expanded={open}
					aria-controls={panelId}
					onClick={onToggle}
				>
					<span className={styles.faqNumber} aria-hidden="true">
						{String(index + 1).padStart(2, "0")}
					</span>
					<span className={styles.faqQuestion}>{item.question}</span>
					<img src={open ? minusIcon.src : plusIcon.src} alt="" aria-hidden="true" className={styles.faqIcon} />
				</button>
			</h3>
			{/* collapsed answers are visibility:hidden (see .faqPanel), so they are not focusable or read out */}
			<div id={panelId} role="region" aria-labelledby={buttonId} className={styles.faqPanel}>
				<div className={styles.faqPanelInner}>
					{answer.map((block, i) =>
						block?.list ? (
							<ul className="text_xs color_light_black" key={i}>
								{block.list.map((li, j) => (
									<li key={j}>{li}</li>
								))}
							</ul>
						) : (
							<p className="text_xs color_light_black" key={i}>
								{block}
							</p>
						)
					)}
				</div>
			</div>
		</div>
	);
}

/** Media Kit Page */
export default function MediaKitPage() {
	const [openFaq, setOpenFaq] = useState(null);
	const [showAllFaqs, setShowAllFaqs] = useState(false);
	const faqToggleRef = useRef(null);
	const faqBaseId = useId();
	const faqMoreId = `${faqBaseId}-more`;

	/** toggleAllFaqs - Read More / Read Less */
	const toggleAllFaqs = () => {
		if (showAllFaqs) {
			// collapsing: close any answer that is about to be hidden, and keep the toggle
			// (which moves up with the list) in view so keyboard users don't lose their place
			if (openFaq !== null && openFaq >= FAQ_INITIAL_COUNT) setOpenFaq(null);
			setShowAllFaqs(false);
			// after the collapse animation; "center" keeps it clear of the fixed site header
			setTimeout(() => faqToggleRef.current?.scrollIntoView({ block: "center" }), 380);
		} else {
			setShowAllFaqs(true);
		}
	};

	/** renderFaq - one accordion row */
	const renderFaq = (item, i) => (
		<FaqItem
			key={i}
			index={i}
			item={item}
			baseId={`${faqBaseId}-faq-${i}`}
			open={openFaq === i}
			onToggle={() => setOpenFaq(openFaq === i ? null : i)}
		/>
	);

	return (
		<div>
			{/* Metatags */}
			<MetaTags Title={hero.title} Desc={hero.metaDescription} OgImg={""} Url={"/media-kit"} />
			{/* Unlisted page: reachable by direct URL / QR code, kept out of search results */}
			<Head>
				<meta name="robots" content="noindex, follow" key="robots" />
			</Head>

			{/* Header */}
			<Header />

			{/* Page Content starts here */}
			<main className={styles.MediaKitPage}>
				<Breadcrumb link5="media-kit" linkTitle="Media Kit" />

				{/* 1. Page heading */}
				<div className="container">
					<h1 className="section_title">{hero.title}</h1>
				</div>

				{/* 2. Company Overview */}
				<section id="company-overview" className={`${styles.section} ${styles.firstSection}`}>
					<div className="container">
						<h2 className={`${styles.sectionTitle} section_title`}>{overview.title}</h2>
						<div className={styles.overview}>
							{overview.paragraphs.map((para, i) => (
								<p className="text_sm color_light_black" key={i}>
									{para}
								</p>
							))}
						</div>
					</div>
				</section>

				{/* 3. Svatantra at a Glance */}
				<section id="at-a-glance" className={styles.section}>
					<div className="container">
						<div className={styles.sectionHead}>
							<h2 className="section_title">{stats.title}</h2>
							<p className="text_xs color_light_black opacity_80">As of {stats.asOf}</p>
						</div>
						<div className={styles.statsPanel}>
							<ul className={styles.stats}>
								{stats.items.map((stat) => (
									<li className={styles.statBox} key={stat.label}>
										<p className={`${styles.statValue} color_white`}>{stat.value}</p>
										<p className={`${styles.statLabel} text_xs color_white`}>{stat.label}</p>
									</li>
								))}
							</ul>
							<p className={`${styles.statNote} text_xs color_light_black`}>
								<strong>Rating:</strong> {stats.ratingNote}
							</p>
							<p className={styles.overviewNote}>
								{stats.overviewNote}
							</p>
						</div>
					</div>
				</section>

				{/* 4. FAQs */}
				<section id="faqs" className={styles.section}>
					<div className="container">
						<h2 className={`${styles.sectionTitle} section_title`}>{faqs.title}</h2>
						<div className={styles.faqList}>
							{faqs.items.slice(0, FAQ_INITIAL_COUNT).map((item, i) => renderFaq(item, i))}
						</div>
						{faqs.items.length > FAQ_INITIAL_COUNT && (
							<>
								{/* remaining FAQs: visibility:hidden while collapsed, so not focusable or read out */}
								<div id={faqMoreId} className={`${styles.faqMore} ${showAllFaqs ? styles.faqMoreOpen : ""}`}>
									<div className={styles.faqMoreInner}>
										<div className={styles.faqList}>
											{faqs.items.slice(FAQ_INITIAL_COUNT).map((item, j) => renderFaq(item, j + FAQ_INITIAL_COUNT))}
										</div>
									</div>
								</div>
								<div className={styles.faqToggleRow}>
									<button
										type="button"
										ref={faqToggleRef}
										className={`${styles.faqToggle} ${showAllFaqs ? styles.faqToggleOpen : ""}`}
										aria-expanded={showAllFaqs}
										aria-controls={faqMoreId}
										onClick={toggleAllFaqs}
									>
										{showAllFaqs ? "Read Less" : "Read More"}
										<span className={styles.faqToggleIcon} aria-hidden="true" />
									</button>
								</div>
							</>
						)}
					</div>
				</section>

				{/* 5. Leadership */}
				<section id="leadership" className={styles.section}>
					<div className="container">
						<h2 className={`${styles.sectionTitle} section_title`}>{leadership.title}</h2>
						<ul className={styles.leaders}>
							{leadership.people.map((person) => (
								<li className={styles.leaderCard} key={person.name}>
									<div className={styles.leaderImg}>
										<img src={person.photo} alt={person.name} width="450" height="505" loading="lazy" />
									</div>
									<div className={styles.leaderBody}>
										<p className={`${styles.leaderName} font_primary`}>{person.name}</p>
										<p className={`${styles.leaderRole} text_xs`}>{person.designation}</p>
									</div>
									<p className={`${styles.leaderProfile} color_light_black`}>{person.profile || ""}</p>
								</li>
							))}
						</ul>
					</div>
				</section>

				{/* 6. Media Gallery: A. official logos, B. approved spokesperson photographs */}
				<section id="media-resources" className={styles.section}>
					<div className="container">
						<div className={styles.sectionHead}>
							<h2 className="section_title">Media Gallery</h2>
							<p className="text_xs color_light_black opacity_80">Official resources for editorial use</p>
						</div>

						<div className={styles.galleryGroup}>
							<h3 className={`${styles.groupTitle} font_primary text_lg`}>Official Company Logos</h3>
							<ul className={styles.logoGrid}>
								{logos.map((logo) => (
									<li className={styles.logoCard} key={logo.name}>
										<div className={`${styles.logoPreview} ${logo.theme === "dark" ? styles.logoPreviewDark : ""}`}>
											<img src={logo.preview} alt={`Svatantra ${logo.name}`} loading="lazy" />
										</div>
										<div className={styles.logoInfo}>
											<div>
												<p className="text_sm f_w_m">{logo.name}</p>
												<p className={`${styles.muted} text_xs`}>{logo.usage}</p>
											</div>
											<div className={styles.downloadRow}>
												{logo.files.map((f) => (
													<a
														key={f.file}
														className={styles.downloadBtn}
														href={f.file}
														download={fileName(f.file)}
														aria-label={`Download ${logo.name}, ${f.label}, ${f.detail}`}
													>
														<span className={styles.downloadFormat}>{f.label}</span>
														<span className={styles.downloadDetail}>{f.detail}</span>
													</a>
												))}
											</div>
										</div>
									</li>
								))}
							</ul>
						</div>

						<div className={styles.galleryGroup}>
							<h3 className={`${styles.groupTitle} font_primary text_lg`}>Approved Spokesperson Photographs</h3>
							{spokesperson.photos.length ? (
								<ul className={styles.photoGrid}>
									{spokesperson.photos.map((photo) => (
										<li className={styles.photoCard} key={photo.file}>
											<div className={styles.photoPreview}>
												<img src={photo.file} alt={photo.name} loading="lazy" />
											</div>
											<div className={styles.photoInfo}>
												<p className="text_xs f_w_m">{photo.name}</p>
												{photo.designation && <p className={`${styles.muted} text_xs`}>{photo.designation}</p>}
												<p className={`${styles.muted} text_xs`}>
													{photo.format} · {photo.resolution}
												</p>
												<a
													className={styles.downloadBtn}
													href={photo.file}
													download={fileName(photo.file)}
													aria-label={`Download photograph of ${photo.name}, ${photo.format}, ${photo.resolution}`}
												>
													<span className={styles.downloadFormat}>Download</span>
												</a>
											</div>
										</li>
									))}
								</ul>
							) : (
								<p className={`${styles.availability} text_xs color_light_black`}>
									Approved spokesperson photographs are not yet available for download. For photograph requests, please
									write to <a href={`mailto:${contact.email}`}>{contact.email}</a>.
								</p>
							)}
						</div>
					</div>
				</section>

				{/* 7. Media Contact */}
				<section id="media-contact" className={`${styles.section} ${styles.lastSection}`}>
					<div className="container">
						<h2 className={`${styles.sectionTitle} section_title`}>{contact.title}</h2>
						<dl className={styles.contactList}>
							<div className={styles.contactItem}>
								<dt className="text_xs">Contact person</dt>
								<dd className="text_sm">{contact.name || <span className={styles.tbc}>To be confirmed</span>}</dd>
							</div>
							<div className={styles.contactItem}>
								<dt className="text_xs">Email</dt>
								<dd className="text_sm">
									<a href={`mailto:${contact.email}`}>{contact.email}</a>
								</dd>
							</div>
							<div className={styles.contactItem}>
								<dt className="text_xs">Phone</dt>
								<dd className="text_sm">
									{contact.phone ? (
										<a href={`tel:${contact.phone.replace(/\s+/g, "")}`}>{contact.phone}</a>
									) : (
										<span className={styles.tbc}>To be confirmed</span>
									)}
								</dd>
							</div>
						</dl>
					</div>
				</section>
			</main>
			{/* Page Content ends here */}

			{/* Footer */}
			<Footer />
		</div>
	);
}
