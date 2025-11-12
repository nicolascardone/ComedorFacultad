import styles from "./LoginScreen.module.css";
import { navItems } from "@/components/inicio/NavItem";
import LoginNavbar from "@/components/inicio/LoginNavbar";


export const LoginPersonalScreen = () => {
    const itemsNav = navItems.comun;
    const color= "#628ECB";
    
        return(
          <div className={styles.fondoPersonal}>
            <LoginNavbar titulo={"Personal del comedor"} itemsNav={itemsNav} itemStyle={"styles.personalItem"} color={color} />
          </div>
      );
};

