import { useQuery } from "@tanstack/react-query";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useAccessTokenGetter } from "@/services/TokenContext";
import { BiSolidDish } from 'react-icons/bi';
import styles from "./MenuDelDiaEstudianteScreen.module.css";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  currentStock: number;
}

interface MenuDelDia {
  id: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  activo: boolean;
  alimentos: Product[];
}

export const MenuDelDiaEstudianteScreen = () => {
  const getAccessToken = useAccessTokenGetter();

  const { data: menuData, isLoading, error } = useQuery({
    queryKey: ["menu", "hoy"],
    queryFn: async (): Promise<MenuDelDia> => {
      const apiBase = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:8081";
      const token = await getAccessToken();
      
      const response = await fetch(`${apiBase}/menu/hoy`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
  });

  if (isLoading) {
    return (
      <CommonLayout>
        <div className={styles.container}>
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando menú del día...</p>
          </div>
        </div>
      </CommonLayout>
    );
  }

  if (error) {
    return (
      <CommonLayout>
        <div className={styles.container}>
          <div className={styles.error}>
            <h2>Error al cargar el menú</h2>
            <p>{error.message}</p>
            <button 
              className={styles.retryButton}
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </div>
        </div>
      </CommonLayout>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(price);
  };

  return (
    <CommonLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1><BiSolidDish className={styles.headerIcon} /> Menú del Día</h1>
          {menuData && (
            <>
              <h2>{menuData.nombre}</h2>
              <p className={styles.date}>{formatDate(menuData.fecha)}</p>
              {menuData.descripcion && (
                <p className={styles.description}>{menuData.descripcion}</p>
              )}
            </>
          )}
        </div>

        {menuData && menuData.alimentos && menuData.alimentos.length > 0 ? (
          <div className={styles.menuGrid}>
            {menuData.alimentos.map((product) => (
              <div key={product.id} className={styles.productCard}>
                <div className={styles.productHeader}>
                  <h3>{product.name}</h3>
                  <span className={styles.price}>{formatPrice(product.price)}</span>
                </div>
                
                {product.description && (
                  <p className={styles.productDescription}>{product.description}</p>
                )}
                
                <div className={styles.stockInfo}>
                  <span className={`${styles.stockBadge} ${
                    product.currentStock > 10 
                      ? styles.stockHigh 
                      : product.currentStock > 0 
                        ? styles.stockMedium 
                        : styles.stockLow
                  }`}>
                    {product.currentStock > 0 
                      ? `Disponible (${product.currentStock})` 
                      : "Agotado"}
                  </span>
                </div>

                <div className={styles.actions}>
                  <button 
                    className={`${styles.orderButton} ${
                      product.currentStock === 0 ? styles.orderButtonDisabled : ''
                    }`}
                    disabled={product.currentStock === 0}
                  >
                    {product.currentStock > 0 ? "Pedir" : "No disponible"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}><BiSolidDish /></div>
            <h3>No hay productos disponibles</h3>
            <p>El menú de hoy aún no está disponible o no tiene productos asignados.</p>
          </div>
        )}

        <div className={styles.backActions}>
          <button 
            className={styles.backButton}
            onClick={() => window.history.back()}
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    </CommonLayout>
  );
};