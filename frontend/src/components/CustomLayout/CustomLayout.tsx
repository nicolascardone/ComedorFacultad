import { useToken, useJwtPayload } from "@/services/TokenContext";
import { Link } from "wouter";
import { MyAcountButton } from "@/components/MyAcountButton/MyAcountButton";
import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import styles from './CustomLayout.module.css';

interface CustomLayoutProps {
  children: React.ReactNode;
  fullWidth?: boolean;
  noPadding?: boolean;
}

export const CustomLayout = ({ children, fullWidth = false, noPadding = false }: CustomLayoutProps) => {
  const [tokenState, setTokenState] = useToken();
  const jwtPayload = useJwtPayload();

  const logOut = () => {
    setTokenState({ state: "LOGGED_OUT" });
  };

  const containerClass = `${styles.container} ${fullWidth ? styles.fullWidth : ''} ${noPadding ? styles.noPadding : ''}`;

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <Link href={jwtPayload?.role === "PERSONAL_COCINA" ? "/cocina" : "/estudiante"}>
              🍽️ Comedor Universitario
            </Link>
          </div>
          
          <div className={styles.navLinks}>
            {jwtPayload?.role === "USER" && (
              <>
                <Link href="/estudiante/menu-del-dia" className={styles.navLink}>
                  Menú del Día
                </Link>
                <Link href="/estudiante/mis-pedidos" className={styles.navLink}>
                  Mis Pedidos
                </Link>
              </>
            )}
            {jwtPayload?.role === "PERSONAL_COCINA" && (
              <>
                <Link href="/cocina" className={styles.navLink}>
                  Dashboard
                </Link>
                <Link href="/cocina/pedidos" className={styles.navLink}>
                  Gestión de Pedidos
                </Link>
              </>
            )}
            <MyAcountButton user={jwtPayload} onLogout={logOut} />
          </div>
        </nav>
      </header>

      <main className={containerClass}>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </main>
    </div>
  );
};