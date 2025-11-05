import React, { useState } from 'react';
import { Link } from 'wouter';
import { usePedidosActivos, useHistorialPedidos } from '@/hooks/usePedidos';
import { EstadoPedido } from '@/types/Pedido';
import PedidoCard from '@/components/Cocina/PedidoCard/PedidoCard';
import { CustomLayout } from '@/components/CustomLayout/CustomLayout';
import styles from './GestionPedidosScreen.module.css';

const GestionPedidosScreen: React.FC = () => {
  const [vistaActual, setVistaActual] = useState<'activos' | 'historial'>('activos');
  
  const {
    pedidos: pedidosActivos,
    loading: loadingActivos,
    error: errorActivos,
    cambiarEstadoPedido,
    clearError: clearErrorActivos
  } = usePedidosActivos();

  const {
    pedidos: historial,
    loading: loadingHistorial,
    error: errorHistorial,
    cargarHistorial,
    clearError: clearErrorHistorial
  } = useHistorialPedidos();

  const handleCambiarEstado = async (pedidoId: number, nuevoEstado: EstadoPedido) => {
    const success = await cambiarEstadoPedido(pedidoId, nuevoEstado);
    if (success && vistaActual === 'historial') {
      // Si estamos en historial y se cambió un estado, actualizamos también el historial
      cargarHistorial();
    }
  };

  const filtrarPedidosPorEstado = (estado: EstadoPedido) => {
    return pedidosActivos.filter(pedido => pedido.estado === estado);
  };

  const pedidosPendientes = filtrarPedidosPorEstado(EstadoPedido.PENDIENTE);
  const pedidosEnPreparacion = filtrarPedidosPorEstado(EstadoPedido.EN_PREPARACION);
  const pedidosPreparados = filtrarPedidosPorEstado(EstadoPedido.PREPARADO);

  const currentLoading = vistaActual === 'activos' ? loadingActivos : loadingHistorial;
  const currentError = vistaActual === 'activos' ? errorActivos : errorHistorial;
  const currentClearError = vistaActual === 'activos' ? clearErrorActivos : clearErrorHistorial;

  if (currentError) {
    return (
      <div className={styles.error}>
        <h3>Error al cargar pedidos</h3>
        <p>{currentError}</p>
        <button onClick={currentClearError} className={styles.retryBtn}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <CustomLayout>
      <div className={styles.gestionPedidos}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <Link href="/cocina" className={styles.backButton}>
              ← Volver al Dashboard
            </Link>
          </div>
          <h1>Gestión de Pedidos - Cocina</h1>
          
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${vistaActual === 'activos' ? styles.active : ''}`}
              onClick={() => setVistaActual('activos')}
            >
              Pedidos Activos ({pedidosActivos.length})
            </button>
            <button
              className={`${styles.tab} ${vistaActual === 'historial' ? styles.active : ''}`}
              onClick={() => setVistaActual('historial')}
            >
              Historial
            </button>
          </div>
        </div>

      {currentLoading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Cargando pedidos...</p>
        </div>
      ) : (
        <>
          {vistaActual === 'activos' ? (
            <div className={styles.activosContainer}>
              <div className={styles.columnas}>
                <div className={styles.columna}>
                  <h2 className={styles.columnaTitle}>
                    Pendientes 
                    <span className={styles.badge}>{pedidosPendientes.length}</span>
                  </h2>
                  <div className={styles.pedidosList}>
                    {pedidosPendientes.length === 0 ? (
                      <div className={styles.empty}>No hay pedidos pendientes</div>
                    ) : (
                      pedidosPendientes.map(pedido => (
                        <PedidoCard
                          key={pedido.id}
                          pedido={pedido}
                          onCambiarEstado={handleCambiarEstado}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div className={styles.columna}>
                  <h2 className={styles.columnaTitle}>
                    En Preparación
                    <span className={styles.badge}>{pedidosEnPreparacion.length}</span>
                  </h2>
                  <div className={styles.pedidosList}>
                    {pedidosEnPreparacion.length === 0 ? (
                      <div className={styles.empty}>No hay pedidos en preparación</div>
                    ) : (
                      pedidosEnPreparacion.map(pedido => (
                        <PedidoCard
                          key={pedido.id}
                          pedido={pedido}
                          onCambiarEstado={handleCambiarEstado}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div className={styles.columna}>
                  <h2 className={styles.columnaTitle}>
                    Preparados
                    <span className={styles.badge}>{pedidosPreparados.length}</span>
                  </h2>
                  <div className={styles.pedidosList}>
                    {pedidosPreparados.length === 0 ? (
                      <div className={styles.empty}>No hay pedidos preparados</div>
                    ) : (
                      pedidosPreparados.map(pedido => (
                        <PedidoCard
                          key={pedido.id}
                          pedido={pedido}
                          onCambiarEstado={handleCambiarEstado}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.historialContainer}>
              <div className={styles.pedidosList}>
                {historial.length === 0 ? (
                  <div className={styles.empty}>No hay pedidos en el historial</div>
                ) : (
                  historial.map(pedido => (
                    <PedidoCard
                      key={pedido.id}
                      pedido={pedido}
                      showActions={false}
                    />
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </CustomLayout>
  );
};

export default GestionPedidosScreen;