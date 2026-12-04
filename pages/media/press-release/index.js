/* eslint-disable require-jsdoc */
// MODULES //
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// COMPONENTS //
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MetaTags from "@/components/MetaTags";
import Breadcrumb from "@/components/Breadcrumb";

// SECTIONS //

// PLUGINS //
import Moment from "moment";
// UTILS //

// STYLES //
import styles from "@/styles/pages/PressRelease.module.scss";

// IMAGES //
import arrow_btn from "../../../public/img/arrow_btn.svg";

// DATA //
import { pressRelease } from "@/services/PressReleaseService";

/** getOurLeaderships */
export const getStaticProps = async (context) => {
	const response = await pressRelease();

	// Strapi answers errors as { data: null, error: {...} }; never treat that as an (empty) list silently
	if (!Array.isArray(response?.data)) {
		const reason = response?.error
			? `${response.error.status} ${response.error.name}: ${response.error.message}`
			: `data is ${response?.data === null ? "null" : typeof response?.data}`;
		console.warn(`[press-release] listing: no press release list from Strapi (${reason})`);

		// After the build (ISR revalidation) keep serving the last good listing instead of replacing it with
		// an empty one: Next keeps the previous version when getStaticProps throws during revalidation.
		if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
			throw new Error(`[press-release] listing not regenerated: Strapi ${reason}`);
		}
	}

	// A valid answer is passed through unchanged (data and meta); during the build an unusable answer
	// still produces a valid, empty listing so the build can finish
	const pressReleaseData = Array.isArray(response?.data) ? response : { data: [] };
	return { props: { pressReleaseData }, revalidate: 60 };
};

/** PressRelease Page */
export default function PressReleasePage({ pressReleaseData }) {
	const BlogList = [
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Advent International and Multiples to invest INR 1,930 Crore or $230M in Ananya Birla’s Svatantra Microfin, which marks the largest private equity investment in India in the sector",
			link: "/blogs-inside",
		},
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Ananya Birla’s Svatantra set to acquire Sachin Bansal’s Chaitanya for INR 1,479 cr",
			link: "/blogs-inside",
		},
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Ananya Birla founded Svatantra Microfin partners with Propaco for women empowerment in India",
			link: "/blogs-inside",
		},
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Advent International and Multiples to invest INR 1,930 Crore or $230M in Ananya Birla’s Svatantra Microfin, which marks the largest private equity investment in India in the sector",
			link: "/blogs-inside",
		},
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Ananya Birla’s Svatantra set to acquire Sachin Bansal’s Chaitanya for INR 1,479 cr",
			link: "/blogs-inside",
		},
		{
			date: "Mumbai, 4 March, 2024",
			title:
				"Ananya Birla founded Svatantra Microfin partners with Propaco for women empowerment in India",
			link: "/blogs-inside",
		},
	];
	const sortedData = [...(pressReleaseData?.data ?? [])].sort((a, b) => {
		return new Date(b.date) - new Date(a.date);
	});
	return (
		<div>
			{/* Metatags */}
			<MetaTags
				Title={"Press Release"}
				Desc={""}
				OgImg={""}
				Url={"/press-releaase"}
			/>

			{/* Header */}
			<Header />

			{/* Page Content starts here */}
			<main className={`${styles.PressReleasePage} pb_80`}>
				<div className="container">
					{/* <Breadcrumb link5={"press-release"} linkTitle={"Press Release"} /> */}
					<Breadcrumb
						linknest1={"/media/press-release"}
						linknestTitle1={"Media"}
						linknest2={"/media/press-release"}
						linknestTitle2={"Press Release"}
					/>
					<section className={`${styles.PressReleaseListingMain}`}>
						<div className={`${styles.Head}`}>
							<h2 className="section_title pb_10">Documenting the path to change</h2>
							<p className="text_md color_light_black opacity_80">
								Read the latest updates on Svatantra Microfin Limited
							</p>
						</div>
						<div className={`${styles.GridBox}`}>
							{sortedData.map((item, ind) => {
								const date = Moment(item.date).format("MMM DD, YYYY");
								return (
									<div className={`${styles.MainBox}`} key={ind}>
										<div className={`${styles.box1}`}>
											<div className={`${styles.Title}`}>
												<p className="text_xs">{item.title}</p>
											</div>
											<div className={`${styles.categoryBox}`}>
												<div className={`${styles.news}`}>
													<p>{date}</p>
												</div>
												<div className={`${styles.arrow}`}>
													<a href={`press-release/${item.slug}`} rel="noopener noreferrer">
														<img src={arrow_btn.src} alt="Arrow" />
													</a>
												</div>
											</div>
										</div>
									</div>
								);
							})}
						</div>
						<div className={`${styles.ViewBtn}`}>
							{/* <Button color="secondary" variant="filled">
								View All
							</Button> */}
						</div>
					</section>
				</div>
			</main>
			{/* Page Content ends here */}

			{/* Footer */}
			<Footer />
		</div>
	);
}
