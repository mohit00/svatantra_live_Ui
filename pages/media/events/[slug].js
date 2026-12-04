// MODULES //
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// COMPONENTS //
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MetaTags from "@/components/MetaTags";
import Breadcrumb from "@/components/Breadcrumb";

// SECTIONS //
import Udaangallery from "@/components/Udaangallery";
import EventsTop from "@/sections/media/events/EventsTop";
import AvantGarde from "@/sections/media/events/AvantGarde";
import Eventinsti from "@/sections/media/events/EventInsti";

// PLUGINS //

// UTILS //

// STYLES //
import styles from "@/styles/pages/EventsUdaan.module.scss";

// IMAGES //
import udaan from "../../../public/img/udaan.jpg";
import GalleryComponent from "@/sections/Gallery";

// DATA //
import { getEvents, getEventsBySlug } from "@/services/eventsService";

/** getStaticPaths */
export async function getStaticPaths() {
	const response = await getEvents();
	const events = Array.isArray(response?.data) ? response.data : [];

	// Strapi answers errors as { data: null, error: {...} }; `paths` must still be an array,
	// so prerender nothing and let fallback build the pages on demand, but say so in the build log.
	if (!Array.isArray(response?.data)) {
		const reason = response?.error
			? `${response.error.status} ${response.error.name}`
			: `data is ${response?.data === null ? "null" : typeof response?.data}`;
		console.warn(`[events] getStaticPaths: no event list from Strapi (${reason}); no event pages prerendered`);
	}

	// Only real slugs: entries without one are skipped, never given a made-up slug
	const paths = events
		.map((event) => event?.slug)
		.filter((slug) => typeof slug === "string" && slug.trim() !== "")
		.map((slug) => ({ params: { slug } }));

	// We'll prerender only these paths at build time; fallback: true builds others on first request.
	return { paths, fallback: true };
}

/** getStaticProps */
export async function getStaticProps({ params }) {
	const response = await getEventsBySlug(params?.slug);

	// Strapi answers errors as { data: null, error: {...} }; that is a failure, not "no such event"
	if (!Array.isArray(response?.data)) {
		const reason = response?.error
			? `${response.error.status} ${response.error.name}: ${response.error.message}`
			: `data is ${response?.data === null ? "null" : typeof response?.data}`;
		console.warn(`[events] ${params?.slug}: no event data from Strapi (${reason})`);

		// After the build (ISR revalidation) keep serving the last good page instead of replacing it with
		// empty fallback content: Next keeps the previous version when getStaticProps throws.
		if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
			throw new Error(`[events] ${params?.slug} not regenerated: Strapi ${reason}`);
		}
	}

	// A valid answer without this slug keeps the existing behaviour ({ error: true } page)
	const event = Array.isArray(response?.data) ? response.data[0] : undefined;
	// const { data: related } = await getAllBlogs(insights[0]?.type, params.slug);

	return {
		props: { data: event || { error: true } },
		// Next.js will invalidate the cache when a
		// request comes in, at most once every 60 seconds.
		revalidate: 60,
	};
}

/** Events Udaan Page */
export default function EventsUdaanPage({ data }) {
	return (
		<div>
			{/* Metatags */}
			{/* <MetaTags
				Title={"Events Udaan"}
				Desc={""}
				OgImg={""}
				Url={"/events-udaan"}
			/> */}
			{/* <Breadcrumb
				link7={"events"}
				linkTitle={"events"}
				link8={`events/${data?.slug}`}
				linkTitle2={`${data?.title}`}
			/> */}

			{/* Header */}
			<Header />

			{/* Page Content starts here */}
			<main className={styles.EventsUdaanPage}>
				<div className="container">
					<Breadcrumb
						link7={"media/events"}
						linkTitle={"Events"}
						link8={`media/events/${data?.slug}`}
						linkTitle2={`${data?.title}`}
					/>
				</div>
				<div className="container">
					{data?.title || data?.logo || data?.desc ? (
						<EventsTop
							title={data?.title}
							logoImg={`${data?.logo?.url}`}
							desc1={data?.desc}
						/>
					) : (
						""
					)}
				</div>
				{/* {data?.result && data?.result_title ? (
					<AvantGarde resultTitle={data?.result_title} resultData={data?.result} />
				) : (
					""
				)} */}
				{data?.table != null || data?.desc2 != null || data?.problems != null ? (
					<div className="container">
						<Eventinsti
							tableData={data?.table}
							descData={data?.desc2}
							problemStatementData={data?.problems}
						/>
					</div>
				) : (
					""
				)}
				<div className="container">
					{data?.gallery_img && <Udaangallery imageData={data?.gallery_img} />}
				</div>
			</main>
			{/* Page Content ends here */}

			{/* Footer */}
			<Footer />
		</div>
	);
}
