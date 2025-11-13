import styles from "./styles/About.module.css";

export default function About() {

    return(
        <div className={styles.container}>
            <h1 className={styles.title}>Here is the information about our company.</h1>
            <p className={styles.text}>At Brightspeed, ServiceNow is at the heart of digital transformation — 
                revolutionizing how field operations, customer service, and workflow automation come together. 
                As a ServiceNow trainee, I’m proud to contribute to this innovation,
                 helping enhance efficiency and support Brightspeed’s mission to connect millions 
                 through next-generation fiber technology.</p>
        </div>
    )
}
