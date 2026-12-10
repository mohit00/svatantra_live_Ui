// MODULES //
import { useEffect, useState, useRef } from "react";

// COMPONENTS //
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MetaTags from "@/components/MetaTags";
import Popup from "@/components/Popup";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Buttons/Button";
import Footer2 from "@/components/Footer2";
import AccordianCommon from "@/components/AccordianCommon";
// SECTIONS //

// PLUGINS //
import parse from "html-react-parser";
// UTILS //
import StrapiImage from "@/utils/StrapiImage";
// STYLES //
import styles from "@/styles/pages/Leadership.module.scss";

// IMAGES //
import Leader1 from "../../public/img/leadership/Leader1.jpg";
import PlusIcon from "../../public/img/leadership/PlusIcon.svg";
import Ananya from "../../public/img/leadership/Ananya.png";
import design from "../../public/img/leadership/design.png";
import arrow_btn from "../../public/img/arrow_btn.svg";

// DATA //
import { getOurLeaderships } from "@/services/whoWeAreService";

/** getOurLeaderships */
export const getStaticProps = async (context) => {
	const leadershipsData = await getOurLeaderships();
	return { props: { leadershipsData }, revalidate: 60 };
};
/** Leadership Page */
export default function LeadershipPage({ leadershipsData }) {
	/* A missing/non-numeric orders value (e.g. the founder record) must not
	   produce NaN: any NaN comparator result breaks Array.sort's ordering
	   guarantee for the whole array, not just the pair involved. Sentinel
	   such values to the end instead. */
	const sortedLeadershipData = leadershipsData?.data.sort((a, b) => {
		const orderA = parseInt(a.orders);
		const orderB = parseInt(b.orders);
		return (isNaN(orderA) ? Infinity : orderA) - (isNaN(orderB) ? Infinity : orderB);
	});

	/* Pairs every item with its index in sortedLeadershipData so the Board/
	   Management grids can reuse the existing Popup, which matches slides by
	   index into the full (unfiltered) sortedLeadershipData array. */
	const indexedLeadershipData =
		sortedLeadershipData?.map((item, idx) => ({ item, idx })) || [];

	const boardMembers = indexedLeadershipData.filter(
		({ item }) => !item.isFounder && item.isBoardMember === true
	);
	const managementTeam = indexedLeadershipData.filter(
		({ item }) => !item.isFounder && item.isManagementTeam === true
	);

	const [isVisible, setIsVisible] = useState(false);
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const [slideNo, setSlideNo] = useState(0);

	const [openPop1, setOpenPop1] = useState(false);

	/* Hero only: the collapsed biography height is derived from the image
	   column, which is the one element whose height the text cannot affect. */
	const heroImgRef = useRef(null);
	const heroBioRef = useRef(null);
	const [bioMaxHeight, setBioMaxHeight] = useState(null);
	const [bioOverflows, setBioOverflows] = useState(false);

	useEffect(() => {
		/** measureHeroBio - fill the height the image column makes available */
		const measureHeroBio = () => {
			const imgCol = heroImgRef.current;
			const bio = heroBioRef.current;
			if (!imgCol || !bio) return;

			const lineHeight =
				parseFloat(window.getComputedStyle(bio).lineHeight) || 25;

			// Everything already occupying the left column (heading, button)
			let used = 0;
			Array.from(bio.parentElement.children).forEach((child) => {
				if (child !== bio) used += child.offsetHeight;
			});

			let collapsed;
			if (window.innerWidth <= 992) {
				// Stacked: no column beside the text, so keep the previous first-paragraph
				// height and leave the responsive layout exactly as it was
				const firstPara = bio.querySelector("p");
				collapsed = firstPara ? firstPara.offsetHeight : lineHeight * 6;
			} else {
				// Row layout: fill the height the image column leaves free,
				// rounded down to whole lines so the last one is never sliced
				const available = imgCol.offsetHeight - used;
				collapsed = Math.max(3, Math.floor(available / lineHeight)) * lineHeight;
			}

			setBioMaxHeight(collapsed);
			setBioOverflows(bio.scrollHeight > collapsed + 1);
		};

		measureHeroBio();
		const observer = new ResizeObserver(measureHeroBio);
		if (heroImgRef.current) observer.observe(heroImgRef.current);
		window.addEventListener("resize", measureHeroBio);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", measureHeroBio);
		};
	}, [leadershipsData]);

	/** handleSlideClick Function */
	const handleSlideClick = (e, index) => {
		e.preventDefault();
		setSlideNo(index);
		setIsPopupOpen(true);
		setOpenPop1(true);
	};

	/** handleClosePopup Function */
	const handleClosePopup = () => {
		setIsPopupOpen(false);
	};

	/** renderLeadershipCard - identical GridItem markup used by both the
	 * Board and Management grids; idx is the item's index in the full
	 * sortedLeadershipData array so the existing Popup keeps matching by index. */
	const renderLeadershipCard = ({ item, idx }) => (
		<div className={`${styles.GridItem} b_r_16`} key={idx}>
			<div className={styles.ImgBx}>
				<img
					src={StrapiImage(item.profileImg).url}
					className="img-responsive b_r_10 width_100"
					alt="Leaders Image"
				/>
				<div
					className={`${styles.box_btn} bx1`}
					onClick={(e) => handleSlideClick(e, idx)}
					data-slide={idx}
				>
					<div className={`${styles.btn_primary}`}>
						<img src={PlusIcon.src} className="img-responsive" />
					</div>
				</div>
			</div>
			<div className={styles.DetailsBx}>
				<div className={styles.Details}>
					<p className={`${styles.Name} font_primary text_md f_w_r`}>
						{item.name}
					</p>
					<p
						className={`${styles.Designation} color_light_black text_xs opacity_80`}
					>
						{item.designation}
					</p>
				</div>
			</div>
		</div>
	);

	/* Skip a category entirely if it has no members, rather than rendering
	   an empty accordion panel. */
	const accordionItems = [];
	if (boardMembers.length > 0) {
		accordionItems.push({
			title: "Board of Directors",
			children: (
				<div className={`${styles.GridContainer}`}>
					{boardMembers.map(renderLeadershipCard)}
				</div>
			),
		});
	}
	if (managementTeam.length > 0) {
		accordionItems.push({
			title: "Management Team",
			children: (
				<div className={`${styles.GridContainer}`}>
					{managementTeam.map(renderLeadershipCard)}
				</div>
			),
		});
	}

	const data = [
		{
			image: Leader1.src,
			name: "Vineet Chattree",
			designation: "Managing Director, Svatantra Microfin Ltd.",
			desc:
				"Vineet brings over 25 years of diverse experience across operations and management consulting in India, the USA, and the Middle East. His strategic acumen and passion for empowering underserved communities have been instrumental in shaping the growth of Svatantra Microfin and Svatantra Micro Housing into industry leaders. With a philosophy rooted in aligning people, products, and processes with customer needs, Vineet envisions impactful and sustainable growth. An eternal learner, he is a chemical engineer, holds a post-graduate degree in Business Administration, and is currently pursuing Business Laws while serving as Vice-Chairperson of MFIN.",
		},
		{
			image: Leader1.src,
			name: "Vineet Chattree",
			designation: "Managing Director, Svatantra Microfin Ltd.",
			desc:
				"Vineet brings over 25 years of diverse experience across operations and management consulting in India, the USA, and the Middle East. His strategic acumen and passion for empowering underserved communities have been instrumental in shaping the growth of Svatantra Microfin and Svatantra Micro Housing into industry leaders. With a philosophy rooted in aligning people, products, and processes with customer needs, Vineet envisions impactful and sustainable growth. An eternal learner, he is a chemical engineer, holds a post-graduate degree in Business Administration, and is currently pursuing Business Laws while serving as Vice-Chairperson of MFIN.",
		},
		{
			image: Leader1.src,
			name: "Vineet Chattree",
			designation: "Managing Director, Svatantra Microfin Ltd.",
			desc:
				"Vineet brings over 25 years of diverse experience across operations and management consulting in India, the USA, and the Middle East. His strategic acumen and passion for empowering underserved communities have been instrumental in shaping the growth of Svatantra Microfin and Svatantra Micro Housing into industry leaders. With a philosophy rooted in aligning people, products, and processes with customer needs, Vineet envisions impactful and sustainable growth. An eternal learner, he is a chemical engineer, holds a post-graduate degree in Business Administration, and is currently pursuing Business Laws while serving as Vice-Chairperson of MFIN.",
		},
		{
			image: Leader1.src,
			name: "Vineet Chattree",
			designation: "Managing Director, Svatantra Microfin Ltd.",
			desc:
				"Vineet brings over 25 years of diverse experience across operations and management consulting in India, the USA, and the Middle East. His strategic acumen and passion for empowering underserved communities have been instrumental in shaping the growth of Svatantra Microfin and Svatantra Micro Housing into industry leaders. With a philosophy rooted in aligning people, products, and processes with customer needs, Vineet envisions impactful and sustainable growth. An eternal learner, he is a chemical engineer, holds a post-graduate degree in Business Administration, and is currently pursuing Business Laws while serving as Vice-Chairperson of MFIN.",
		},
	];
	return (
		<div>
			{/* Metatags */}
			<MetaTags Title={"Leadership"} Desc={""} OgImg={""} Url={"/leadership"} />

			{/* Header */}
			<Header />

			{/* Page Content starts here */}
			<main className={`${styles.LeadershipPage} pb_80`}>
				<Breadcrumb
					link5={"we-are-svatantra/leadership"}
					linkTitle={"Leadership"}
				/>
				<div className="container">
					<div className={`${styles.Sec1}`}>
						<h2 className="section_title pb_80">
							Guiding Svatantra with a<br /> commitment to financial freedom
						</h2>
						{/* <p className="text_md color_light_black opacity_80 pb_60">
							Our team leads by example at the forefront of change, <br />
							building a future where financial freedom is accessible to all.
						</p> */}
						{sortedLeadershipData?.map((item, index) => {
							if (!item.desc) return null;

							return (
								<>
									{item.isFounder && (
										<div className={`${styles.AnanyaIntro}`} key={index}>
											<div className={`${styles.Left}`}>
												<div className={`${styles.DetailsHead} pb_40`}>
													<p className="text_md font_primary pb_10">{item.name}</p>
													<p className="color_light_black text_xs opacity_80">
														{item.designation}
														{/* |{" "}
														 <a target="_blank" href={`${item.websiteLink}`} rel="noreferrer">
															www.ananyabirla.com
														</a> */}
													</p>
												</div>
												{/* <div className="text_sm color_light_black f_w_m opacity_80 pb_20">
													{parse(item.desc)}
												</div> */}
												{/* Whole biography in one box; collapsed height is measured, not fixed */}
												<div
													ref={heroBioRef}
													className={`${styles.paraWrapper} text_sm color_light_black f_w_m opacity_80`}
													style={{
														maxHeight: isVisible ? "none" : bioMaxHeight ?? undefined,
													}}
												>
													{parse(item.desc)}
												</div>
												{/* <p className="text_sm color_light_black f_w_m opacity_80 pb_20">
													At 17, Ananya Birla founded Svatantra Microfin Ltd., setting a
													new benchmark in microfinance with a vision for technology-led
													financial inclusion. Steering the company to become one of India’s
													fastest-growing MFIs, she introduced transformative practices like
													100% cashless disbursements and tailored microfinance solutions.
													Her leadership extends beyond Svatantra, as Chairperson of
													Svatantra Micro Housing Finance Corporation and Co-Chairperson of
													ASSOCHAM’s Microfinance Council of India, driving systemic change
													in how financial services empower rural and semi-urban India.
												</p>
												<div
													className={`${styles.paraWrapper} ${isVisible ? styles.show : ""}`}
												>
													<p className="text_sm color_light_black f_w_m opacity_80">
														Ananya’s achievements reflect a relentless commitment to
														meaningful impact from being honored by the former Chief Minister
														of Maharashtra for empowering over 500,000 women to co-founding
														the Mpower movement to break mental health stigmas. An Oxford
														alumna and celebrated musician, she approaches leadership with a
														balance of innovation and empathy, creating an environment that
														inspires bold ideas and fosters tangible progress.
													</p>
												</div> */}
												{bioOverflows && (
													<div
														className={`${styles.Btn} pt_20`}
														onClick={() => setIsVisible(!isVisible)}
													>
														<Button
															buttonType="five"
															title={isVisible ? "Read Less" : "Read More"}
														/>
													</div>
												)}
											</div>
											<div className={`${styles.Right}`} ref={heroImgRef}>
												<img
													src={design.src}
													className="img-responsive"
													alt="Design Image"
												/>
												<img
													// src={Ananya.src}
													src={StrapiImage(item.profileImg).url}
													className={styles.AnanyaImg}
													alt="Design Image"
												/>
											</div>
										</div>
									)}
								</>
							);
						})}
						{/* <div className={`${styles.AnanyaIntro}`}>
							<div className={`${styles.Left}`}>
								<div className={`${styles.DetailsHead} pb_40`}>
									<p className="text_md">Ananya Birla</p>
									<p className="color_light_black text_xs opacity_80">
										Founder, Chairperson, and Director |{" "}
										<a target="_blank" href="www.ananyabirla.com">
											www.ananyabirla.com
										</a>
									</p>
								</div>
								<p className="text_sm color_light_black f_w_m opacity_80 pb_20">
									At 17, Ananya Birla founded Svatantra Microfin Ltd., setting a new
									benchmark in microfinance with a vision for technology-led financial
									inclusion. Steering the company to become one of India’s
									fastest-growing MFIs, she introduced transformative practices like 100%
									cashless disbursements and tailored microfinance solutions. Her
									leadership extends beyond Svatantra, as Chairperson of Svatantra Micro
									Housing Finance Corporation and Co-Chairperson of ASSOCHAM’s
									Microfinance Council of India, driving systemic change in how financial
									services empower rural and semi-urban India.
								</p>
								<div
									className={`${styles.paraWrapper} ${isVisible ? styles.show : ""}`}
								>
									<p className="text_sm color_light_black f_w_m opacity_80">
										Ananya’s achievements reflect a relentless commitment to meaningful
										impact from being honored by the former Chief Minister of Maharashtra
										for empowering over 500,000 women to co-founding the Mpower movement
										to break mental health stigmas. An Oxford alumna and celebrated
										musician, she approaches leadership with a balance of innovation and
										empathy, creating an environment that inspires bold ideas and fosters
										tangible progress.
									</p>
								</div>
								<div
									className={`${styles.Btn} pt_20`}
									onClick={() => setIsVisible(!isVisible)}
								>
									<Button
										buttonType="five"
										title={isVisible ? "Read Less" : "Read More"}
									/>
								</div>
							</div>
							<div className={`${styles.Right}`}>
								<img src={design.src} className="img-responsive" alt="Design Image" />
								<img src={Ananya.src} className={styles.AnanyaImg} alt="Design Image" />
							</div>
						</div> */}
					</div>
					<div className={`${styles.ChangeMakers}`}>
						<AccordianCommon
							items={accordionItems}
							fontStyle="text_lg"
							fontWeight="f_w_m"
							fontFamily="font_primary"
							fontColor="color_light_black"
							defaultIndex={null}
						/>
					</div>
				</div>
				{isPopupOpen && (
					<Popup isOpen={isPopupOpen} onClose={handleClosePopup}>
						<div>
							{openPop1 && (
								<div className={`${styles.className}`}>
									{sortedLeadershipData?.map((item, ind) => {
										return (
											<>
												{slideNo == ind && (
													<div className={`${styles.PopupItem}`} key={ind}>
														<div className={styles.ImgBx}>
															<img
																src={StrapiImage(item.profileImg).url}
																className="img-responsive b_r_10"
																alt="Leaders Image"
															/>
															<div className={`${styles.LinksBx} pt_10`}>
																<div className={`${styles.Link} pt_20`}>
																	{item.email && (
																		<a
																			href={`mailto:${item.email}`}
																			rel="noopener noreferrer"
																			className={styles.MainLink}
																		>
																			<p className={`${styles.EmailId} text_xs opacity_80`}>
																				{item.email}
																			</p>
																			<img src={arrow_btn.src} alt="" />
																		</a>
																	)}
																</div>
																<div className={`${styles.Link} pt_20`}>
																	{item.linkedinLink && (
																		<a
																			href={`${item.linkedinLink}`}
																			target="_blank"
																			rel="noopener noreferrer"
																			className={styles.MainLink}
																		>
																			<p className={`${styles.EmailId} text_xs opacity_80`}>
																				Connect on LinkedIn
																			</p>
																			<img src={arrow_btn.src} alt="Arrow" />
																		</a>
																	)}
																</div>
															</div>
														</div>
														<div className={`${styles.DetailsBx} b_r_10`}>
															<p className={`${styles.Name} font_primary text_lg pb_10`}>
																{item.name}
															</p>
															<p className={`${styles.Designation} text_sm opacity_80 pb_40`}>
																{item.designation}
															</p>
															<p className="text_sm opacity_80">{parse(item.desc)}</p>
														</div>
													</div>
												)}
											</>
										);
									})}
								</div>
							)}
						</div>
					</Popup>
				)}
			</main>
			{/* Page Content ends here */}

			{/* Footer */}
			<Footer2 />
		</div>
	);
}
