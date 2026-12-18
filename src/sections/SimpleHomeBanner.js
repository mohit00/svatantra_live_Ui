// STYLES //
import styles from "@/styles/sections/SimpleHomeBanner.module.scss";

/** Static homepage banner */
export default function SimpleHomeBanner() {
	return (
		<section className={styles.banner} aria-label="Svatantra homepage banner">
			<picture>
				<source media="(max-width: 767px)" srcSet="/img/home/banner_bg_mobile.webp" />
				<img
					src="/img/home/banner_bg.webp"
					alt="Svatantra Microfin"
					className={styles.image}
				/>
			</picture>
		</section>
	);
}
