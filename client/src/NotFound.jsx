import styles from "./styles/NotFound.module.css";

export default function NotFound() {

    return(
        <div className={styles.container}>
            <h1 className={styles.title}>Not Found</h1>
            <p className={styles.text}>Oops! page is not found page!</p>
        </div>
    )
}