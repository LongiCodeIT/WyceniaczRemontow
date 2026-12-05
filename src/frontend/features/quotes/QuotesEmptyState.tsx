import styles from "./QuotesEmptyState.module.css";

export function QuotesEmptyState() {
  return (
    <section className={styles.empty}>
      <h1 className={styles.title}>Wyceny</h1>
      <p className={styles.text}>Nie masz jeszcze żadnych wycen. Tworzenie wyceny pojawi się w kolejnym etapie.</p>
    </section>
  );
}
