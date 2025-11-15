import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";
import styles from "./styles/About.module.css";

export default function About() {
    const { mode } = useContext(ThemeContext);

    return(
        <div className={`${styles.container} ${styles[mode]}`}>
            <h1 className={`${styles.title} ${styles[mode]}`}>Here is the information about our company.</h1>
            <p className={`${styles.text} ${styles[mode]}`}>At Brightspeed, ServiceNow is at the heart of digital transformation —
                revolutionizing how field operations, customer service, and workflow automation come together.
                As a ServiceNow trainee, I’m proud to contribute to this innovation,
                 helping enhance efficiency and support Brightspeed’s mission to connect millions
                 through next-generation fiber technology.</p>
        </div>
    )
}
