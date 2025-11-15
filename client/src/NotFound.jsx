import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";
import styles from "./styles/NotFound.module.css";

export default function NotFound() {
    const { mode } = useContext(ThemeContext);

    return(
        <div className={`${styles.container} ${styles[mode]}`}>
            <h1 className={`${styles.title} ${styles[mode]}`}>Not Found</h1>
            <p className={`${styles.text} ${styles[mode]}`}>Oops! page is not found page!</p>
        </div>
    )
}
