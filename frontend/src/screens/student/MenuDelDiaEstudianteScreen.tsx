import { useQuery } from "@tanstack/react-query";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { MenuItemList } from "@/components/MenuItemList";
import { CarritoFloating } from "@/components/CarritoFloating/CarritoFloating";
import { useAccessTokenGetter } from "@/services/TokenContext";
import { useCarrito } from "@/hooks/useCarrito";
import { BiSolidDish } from 'react-icons/bi';
import { buildApiUrl } from '@/config/env-config';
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
  const carrito = useCarrito();

  const { data: menuData, isLoading, error } = useQuery({
    queryKey: ["menu", "hoy"],
    queryFn: async (): Promise<MenuDelDia> => {
      const token = await getAccessToken();
      
      const response = await fetch(buildApiUrl("/menu/hoy"), {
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

        <MenuItemList 
          products={menuData?.alimentos || []} 
          onOrderItem={carrito.handleOrderItem} 
        />

        <CarritoFloating carrito={carrito} />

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