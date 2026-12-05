import styles from "./Alert.module.css";

type AlertProps = {
  tone: "error" | "info";
  children: React.ReactNode;
};

export function Alert({ tone, children }: AlertProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`${styles.alert} ${styles[tone]}`}>
      {children}
    </div>
  );
}
