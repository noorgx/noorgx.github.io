import styles from "./Hero.module.css";

// The header illustration lives here alone, so swapping it is a one-file change.
const ART = {
  src: "/static/hero-3d.webp",
  alt: "Low-poly 3D figure of Noor waving, among servers, a database, a phone, a padlock and a cloud",
  width: 1600,
  height: 1000,
};

export function HeroArt() {
  return <img className={styles.art} src={ART.src} alt={ART.alt} width={ART.width} height={ART.height} fetchPriority="high" />;
}
