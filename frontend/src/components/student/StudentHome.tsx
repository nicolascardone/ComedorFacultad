
import { useLocation } from "wouter";
import { BiSolidDish } from "react-icons/bi";
import { MdFastfood } from "react-icons/md";
import styles from "./StudentHome.module.css";

export const StudentHome = () => {
  const [, setLocation] = useLocation();

  const handleMenuClick = () => {
    setLocation("/estudiante/menu-del-dia");
  };

  return (
    
      <div className={styles.container}>
        <h2>¡Bienvenido! Aquí puedes ver el menú disponible para hoy</h2>

        <div className={styles.grid}>
          
         
          <div className={`${styles.card} ${styles.cardMenu}`} onClick={handleMenuClick}>
            <BiSolidDish className={styles.icon} />
            <h3>Menú del Día</h3>
            <p>Ver todos los platos disponibles para hoy</p>
          </div>

          
          <div className={`${styles.card} ${styles.cardCombos}`}>
            <MdFastfood className={styles.icon} />
            <h3>Combos Especiales</h3>
            <p>Descubre nuestros combos con descuentos</p>
          </div>

        </div>
      </div>
    
  );
};
