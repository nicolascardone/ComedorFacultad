import { ReactNode } from "react";
import styles from "./StaffBar.module.css";
import { HiMenu } from "react-icons/hi";


type StaffBarProps = {
    titulo: string;
    action: () => void;
    icon?: ReactNode;
};

export default function StaffBar(props: StaffBarProps) {

  return (
    <div className={styles.bar}>
      <div className={styles.menu}>
        <button className={styles.menuButton} onClick={props.action}>
          <HiMenu size={20}/>
        </button>
      </div>
      <div className={styles.container}>
        {props.icon}
        <h2 className={styles.titulo}>{props.titulo}</h2>
      </div>
      <div className={styles.placeholder}></div>

    </div>
  );
}
