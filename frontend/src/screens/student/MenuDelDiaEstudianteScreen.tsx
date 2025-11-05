import { useQuery } from "@tanstack/react-query";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { MenuItemList } from "@/components/MenuItemList";
import { useAccessTokenGetter } from "@/services/TokenContext";
import { BiSolidDish } from 'react-icons/bi';
import { useState } from 'react';
import { PedidoServices } from '@/services/PedidoServices';
import { CrearPedidoRequest, DetallePedidoRequest } from '@/types/Pedido';
import { buildApiUrl } from '@/config/env-config';
import styles from "./MenuDelDiaEstudianteScreen.module.css";
import { BASE_API_URL } from "@/config/app-query-client";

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

interface ItemCarrito {
  productId: number;
  nombreProducto: string;
  precio: number;
  cantidad: number;
}

export const MenuDelDiaEstudianteScreen = () => {
  const getAccessToken = useAccessTokenGetter();
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [procesandoPedido, setProcesandoPedido] = useState(false);
  const [observaciones, setObservaciones] = useState('');

  const agregarAlCarrito = (product: Product, cantidad: number = 1) => {
    setCarrito(prev => {
      const existente = prev.find(item => item.productId === product.id);
      if (existente) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      } else {
        return [...prev, {
          productId: product.id,
          nombreProducto: product.name,
          precio: product.price,
          cantidad
        }];
      }
    });
    setMostrarCarrito(true);
  };

  const removerDelCarrito = (productId: number) => {
    setCarrito(prev => prev.filter(item => item.productId !== productId));
  };

  const actualizarCantidad = (productId: number, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      removerDelCarrito(productId);
      return;
    }
    setCarrito(prev => prev.map(item =>
      item.productId === productId
        ? { ...item, cantidad: nuevaCantidad }
        : item
    ));
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  };

  const realizarPedido = async () => {
    if (carrito.length === 0) return;

    setProcesandoPedido(true);
    try {
      const detalles: DetallePedidoRequest[] = carrito.map(item => ({
        productId: item.productId,
        cantidad: item.cantidad
      }));

      const pedido: CrearPedidoRequest = {
        detalles,
        observaciones: observaciones.trim() || undefined
      };

      await PedidoServices.crearPedido(pedido);
      
      // Limpiar carrito después del éxito
      setCarrito([]);
      setObservaciones('');
      setMostrarCarrito(false);
      
      alert('¡Pedido realizado exitosamente! Puedes verlo en "Mis Pedidos".');
    } catch (error) {
      console.error('Error al realizar pedido:', error);
      alert('Error al realizar el pedido. Por favor, inténtalo nuevamente.');
    } finally {
      setProcesandoPedido(false);
    }
  };

  const handleOrderItem = (product: Product, cantidad: number = 1) => {
    agregarAlCarrito(product, cantidad);
  };

  const { data: menuData, isLoading, error } = useQuery({
    queryKey: ["menu", "hoy"],
    queryFn: async (): Promise<MenuDelDia> => {
      const apiBase = BASE_API_URL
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
          onOrderItem={handleOrderItem} 
        />

        {/* Carrito flotante */}
        {carrito.length > 0 && (
          <div className={styles.carritoFloating}>
            <button 
              className={styles.carritoToggle}
              onClick={() => setMostrarCarrito(!mostrarCarrito)}
            >
              🛒 Carrito ({carrito.length}) - ${calcularTotal().toFixed(2)}
            </button>
            
            {mostrarCarrito && (
              <div className={styles.carritoModal}>
                <div className={styles.carritoContent}>
                  <div className={styles.carritoHeader}>
                    <h3>Tu Pedido</h3>
                    <button 
                      className={styles.carritoClose}
                      onClick={() => setMostrarCarrito(false)}
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className={styles.carritoItems}>
                    {carrito.map(item => (
                      <div key={item.productId} className={styles.carritoItem}>
                        <div className={styles.itemInfo}>
                          <h4>{item.nombreProducto}</h4>
                          <p>${item.precio.toFixed(2)} c/u</p>
                        </div>
                        <div className={styles.itemControls}>
                          <button 
                            onClick={() => actualizarCantidad(item.productId, item.cantidad - 1)}
                            className={styles.cantidadBtn}
                          >
                            -
                          </button>
                          <span className={styles.cantidad}>{item.cantidad}</span>
                          <button 
                            onClick={() => actualizarCantidad(item.productId, item.cantidad + 1)}
                            className={styles.cantidadBtn}
                          >
                            +
                          </button>
                        </div>
                        <div className={styles.itemTotal}>
                          ${(item.precio * item.cantidad).toFixed(2)}
                        </div>
                        <button 
                          onClick={() => removerDelCarrito(item.productId)}
                          className={styles.removerBtn}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className={styles.observaciones}>
                    <label htmlFor="obs">Observaciones (opcional):</label>
                    <textarea
                      id="obs"
                      value={observaciones}
                      onChange={(e) => setObservaciones(e.target.value)}
                      placeholder="Ej: Sin cebolla, extra salsa..."
                      maxLength={200}
                      className={styles.observacionesInput}
                    />
                  </div>
                  
                  <div className={styles.carritoFooter}>
                    <div className={styles.total}>
                      <strong>Total: ${calcularTotal().toFixed(2)}</strong>
                    </div>
                    <div className={styles.carritoAcciones}>
                      <button 
                        className={styles.vaciarBtn}
                        onClick={() => setCarrito([])}
                      >
                        Vaciar
                      </button>
                      <button 
                        className={styles.pedirBtn}
                        onClick={realizarPedido}
                        disabled={procesandoPedido}
                      >
                        {procesandoPedido ? 'Procesando...' : 'Realizar Pedido'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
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