/**
 * Digital Media Kit content (/media-kit).
 *
 * All page copy lives here so it can be updated without touching the layout.
 *
 * Sources:
 *  - hero, leadership names, overview, stats, faqs: the client's media-kit content
 *    (supplied 4 Dec 2026), wording unchanged.
 *  - leadership designations, photographs and profiles: the official website (Strapi
 *    "leaderships" records, as published on /we-are-svatantra/leadership). Each profile is
 *    the first paragraph of the published bio, unchanged. Photos are copied to
 *    public/media-kit/leadership.
 *  - logos: the website's own official SVG files (copied unchanged) and PNG exports
 *    rendered from those SVGs.
 *  - media email: published on the website's Contact page under "Media".
 *
 * PENDING (do NOT fill these with invented text):
 *  - contact.name/phone        -> the official media contact person and number
 *  - spokesperson.photos       -> approved spokesperson photographs (none verified yet)
 */

export const hero = {
	title: "Media Kit",
	// Not shown on the page (the introductory text was removed); used only as the meta description.
	metaDescription:
		"Explore Svatantra Microfin's corporate profile, key business highlights, leadership information and approved media resources.",
};

// FAQs visible before "Read More"; the rest are revealed by the toggle.
export const FAQ_INITIAL_COUNT = 3;

// Client email wording, unchanged.
// FLAGGED FOR CLIENT CONFIRMATION: "emergingincome" (paragraph 1) and "secondlargest" (paragraph 3)
// appear as supplied; they may be lost hyphens ("emerging-income", "second-largest"). Not changed.
export const overview = {
	title: "Company Overview",
	paragraphs: [
		"Svatantra Microfin Limited is an inclusion-focused Non-Banking Financial Company – Micro Finance Institution (NBFC-MFI) committed to expanding access to responsible financial services for underserved and emergingincome communities across India.",
		"With a strong focus on rural and semi-urban markets, Svatantra enables micro-entrepreneurs—particularly women—to access credit that supports livelihoods, strengthens household incomes and creates opportunities for sustainable economic progress. Built on a customer-centric approach and supported by technology, a wide distribution network and deep grassroots presence, the Company continues to make financial services more accessible, efficient and responsive to evolving customer needs.",
		"A significant milestone in Svatantra’s growth journey was the acquisition and strategic integration of Chaitanya India Fin Credit, bringing together complementary capabilities, customer reach and geographic presence. This integration has further strengthened Svatantra’s position as India’s secondlargest NBFC-MFI, while enhancing its ability to serve customers at scale.",
	],
};

export const stats = {
	title: "Svatantra at a Glance",
	asOf: "March 31, 2026",
	items: [
		{ label: "Assets Under Management (MFI)", value: "Rs 21,093 Cr" },
		{ label: "Active Borrowers", value: "4.27 million" },
		{ label: "Team Strength", value: "24,594 employees" },
		{ label: "Branch Network", value: "2,123" },
		{ label: "Geographic Presence", value: "20 States" },
		{ label: "Rating", value: "AA (Stable Outlook)" },
	],
	ratingNote: "CareEdge and CRISIL Rated Highest For A Standalone Microfinance Company",
	overviewNote: "As of March 31, 2026, Svatantra’s MFI business has a presence across 20 states through 2,123 branches, 4.27 million customers, and a team of 24,594 employees. Founded in 2012 by the dynamic young leader Ananya Birla, the company continues to evolve, its focus remains anchored in its core purpose: advancing financial inclusion and creating meaningful pathways for individuals, families and communities to build greater financial resilience and prosperity.",

};

export const faqs = {
	title: "Frequently Asked Questions",
	// Client email wording, unchanged. answer: a string, or an array of blocks where a string is a
	// paragraph and { list: [...] } is a bulleted list.
	items: [
		{
			question: "What is Svatantra Microfin's core business?",
			answer:
				"Svatantra Microfin Limited is an inclusion-focused NBFC-MFI providing financial services to underserved communities across rural and semi-urban India. Its core business includes collateral-free microfinance loans, primarily to women borrowers, alongside individual enterprise loans and housing finance. The company combines technology-led processes with a strong grassroots distribution network to deliver financial services at scale.",
		},
		{
			question: "When was Svatantra Microfin founded?",
			answer:
				"Svatantra Microfin was founded by Ananya Birla in February 2012 and commenced operations in March 2013, with its first branch in Wada, Maharashtra.",
		},
		{
			question: "What differentiates Svatantra from other microfinance institutions?",
			answer:
				"Svatantra's key differentiators are its 100% cashless disbursement model since inception, technology-led operations, strong distribution network and diversified financial offerings. Its high-tech, high-touch approach combines digital capabilities with on-ground reach, supported by a focus on responsible lending and operational scale.",
		},
		{
			question: "What types of financial products does Svatantra offer?",
			answer: [
				"Svatantra's financial services portfolio includes:",
				{
					list: [
						"Group microfinance loans: Collateral-free loans catering to the financial requirements of micro-entrepreneurs.",
						"Individual enterprise loans: Financing for customers seeking to establish, strengthen or expand their businesses.",
						"Housing finance: Through its housing finance subsidiary, the company addresses homeownership and housing-related financial requirements.",
					],
				},
			],
		},
		{
			question: "Svatantra pioneered cashless disbursements in the microfinance sector. Can you elaborate?",
			answer: [
				{
					list: [
						"Since its inception in 2013, Svatantra has followed a 100% cashless loan disbursement model.",
						"This approach reflects the company's early emphasis on technology-led financial operations and process transparency. Digital disbursements also support traceability and reduce dependence on physical cash handling.",
						"The company continues to build on this foundation through technology adoption across various stages of the lending lifecycle.",
					],
				},
			],
		},
		{
			question: "What is Svatantra's strategy for expanding its business?",
			answer:
				"Svatantra aims to strengthen its market presence, expand its customer base, diversify its financial offerings and leverage technology to drive operational efficiency, while maintaining responsible lending and portfolio quality.",
		},
		{
			question: "What is the significance of rural and semi-urban India to Svatantra's business?",
			answer:
				"Rural and semi-urban India offers significant growth opportunities, driven by a large base of micro-enterprises and self-employed individuals. Svatantra's strong grassroots network and technology-led model position it to address the evolving financial needs of these markets.",
		},
		{
			question: "Is Svatantra exploring artificial intelligence and advanced analytics?",
			answer: [
				{
					list: [
						"Svatantra continues to explore technology-led opportunities to improve its business processes, particularly in areas such as credit assessment, data analysis, customer onboarding and operational efficiency.",
						"The use of analytics and emerging technologies is intended to strengthen decision-making, improve process consistency and support the company's ability to manage a large and geographically distributed portfolio.",
					],
				},
			],
		},
		{
			question: "How does Svatantra assess borrowers' creditworthiness?",
			answer: [
				{
					list: [
						"The company follows a structured credit assessment process that considers borrower eligibility, household income, existing indebtedness, repayment capacity and other relevant parameters.",
						"Technology-enabled credit assessment, field-level verification and data-led processes form part of its underwriting framework.",
						"The objective is to ensure that lending decisions are based on a comprehensive understanding of the borrower's financial position.",
					],
				},
			],
		},
		{
			question: "Why is Svatantra Microfin planning to go public?",
			answer:
				"The proposed IPO marks an important milestone in Svatantra's growth journey, offering an opportunity to broaden its shareholder base, enhance market visibility and strengthen its institutional presence.",
		},
		{
			question: "What is the proposed size and structure of the IPO?",
			answer: [
				"As outlined in the DRHP dated August 13, 2026, the proposed IPO is up to ₹3,000 crore, comprising:",
				{
					list: [
						"Fresh Issue: Up to ₹1,500 crore.",
						"Offer for Sale (OFS): Up to ₹1,500 crore by selling shareholders.",
					],
				},
			],
		},
		{
			question: "How will Svatantra utilise the proceeds from the fresh issue?",
			answer: "The proceeds will be utilised in accordance with the objects of the issue specified in the DRHP.",
		},
		{
			question: "Will Svatantra receive proceeds from the Offer for Sale component?",
			answer:
				"No. The OFS proceeds will accrue to the respective selling shareholders. Svatantra will receive proceeds only from the fresh issue.",
		},
		{
			question: "What does the IPO mean for Svatantra's future growth?",
			answer:
				"The IPO marks a significant step in Svatantra's institutional journey. The company remains focused on expanding its financial services platform, strengthening technology and distribution capabilities, and maintaining responsible growth.",
		},
		{
			question: "How will becoming a listed company change Svatantra's operations?",
			answer:
				"As a listed entity, Svatantra will be subject to enhanced disclosure, governance and compliance requirements, reinforcing transparency and accountability to shareholders.",
		},
		{
			question: "What are the company's key priorities going forward?",
			answer: [
				"Svatantra's key priorities include:",
				{
					list: [
						"Strengthening its existing business and distribution network.",
						"Maintaining responsible growth and portfolio quality.",
						"Expanding its technology and analytics capabilities.",
						"Enhancing operational efficiency.",
						"Developing its diversified financial services portfolio.",
						"Strengthening institutional governance and risk management.",
					],
				},
			],
		},
	],
};

export const leadership = {
	title: "Leadership",
	people: [
		{
			name: "Ananya Birla",
			designation: "Promoter, Chairperson & Non-Executive Director",
			photo: "/media-kit/leadership/ananya-birla.jpg",
			profile:
				"Ananya Birla is the Chairperson and Non-Executive Director of Svatantra Microfin Limited. She founded Svatantra with a vision to build an inclusion-focused NBFC that enables financial independence for underserved households and empowers grassroots entrepreneurs across India.",
		},
		{
			name: "Vineet Bijendra Chattree",
			designation: "Managing Director",
			photo: "/media-kit/leadership/vineet-bijendra-chattree.jpg",
			profile:
				"Vineet Bijendra Chattree brings over 28 years of experience across strategy, consulting, business development, and financial services, he has held leadership roles at Aditya Birla Management Corporation, Tata Strategic Management Group, Kline India Research & Consulting, Stratbiz Consulting, and National Organic Chemical Industries Limited.",
		},
		{
			name: "Anand Rao",
			designation: "Joint Managing Director",
			photo: "/media-kit/leadership/anand-rao.jpg",
			profile:
				"Anand Rao brings over 16 years of experience in the financial services sector. Prior to joining Svatantra, he served as the Managing Director of Chaitanya India Fin Credit Private Limited.",
		},
		{
			name: "Vrushali Vishal Mahajan",
			designation: "Chief Financial Officer",
			photo: "/media-kit/leadership/vrushali-vishal-mahajan.jpg",
			profile:
				"Vrushali Vishal Mahajan has been associated with Svatantra since 2015 and has served as Chief Financial Officer since 2020. She brings over 24 years of experience in finance and accounting.",
		},
	],
};

// Official logo: one entry per variant, each with its downloadable formats.
export const logos = [
	{
		name: "Primary logo — colour",
		usage: "For light backgrounds",
		theme: "light",
		preview: "/media-kit/logo/svatantra-microfin-logo-colour.svg",
		files: [
			{ label: "SVG", detail: "Vector", file: "/media-kit/logo/svatantra-microfin-logo-colour.svg" },
			{ label: "PNG", detail: "2400 × 536 px, transparent", file: "/media-kit/logo/svatantra-microfin-logo-colour.png" },
		],
	},
	{
		name: "Reversed logo — white",
		usage: "For dark backgrounds",
		theme: "dark",
		preview: "/media-kit/logo/svatantra-microfin-logo-white.svg",
		files: [
			{ label: "SVG", detail: "Vector", file: "/media-kit/logo/svatantra-microfin-logo-white.svg" },
			{ label: "PNG", detail: "2400 × 530 px, transparent", file: "/media-kit/logo/svatantra-microfin-logo-white.png" },
		],
	},
];

// Approved spokesperson photographs for media use. Leave empty until approved files are
// supplied; the page then shows an availability note instead of download cards.
// Entry shape: { name, designation, file, format: "JPG", resolution: "e.g. 3000 × 3600 px" }
export const spokesperson = {
	photos: [],
};

export const contact = {
	title: "Media Contact",
	name: null, // pending: official media contact person
	email: "media@svatantra.adityabirla.com", // published on the website's Contact page ("Media")
	phone: null, // pending: official media contact number
};
