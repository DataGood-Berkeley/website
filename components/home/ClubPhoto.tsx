import Image from "next/image";
import styles from "./ClubPhoto.module.css";

export default function ClubPhoto() {
  return (
    <div className={styles.band}>
      <div className={styles.photo}>
        <Image
          src="/home/club.webp"
          alt="The whole DataGood club on the steps of a Berkeley building, everyone joining hands into hearts"
          fill
          sizes="(max-width: 639px) 240vw, 100vw"
        />
      </div>
    </div>
  );
}
