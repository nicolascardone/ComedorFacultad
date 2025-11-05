import { MyOrdersList } from './MyOrdersList/MyOrdersList';
import { usePedidos } from '@/hooks/usePedidos';
import styles from './MyOrders.module.css';

export function MyOrders() {
  const { 
    pedidos, 
    loading, 
    error, 
    cargarPedidos, 
    clearError 
  } = usePedidos();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h1> Mis Pedidos</h1>
          <p>Gestiona y revisa tus pedidos del comedor</p>
        </div>
        
        <button 
          className={styles.refreshBtn}
          onClick={cargarPedidos}
          disabled={loading}
        >
          {loading ? '🔄' : '↻'} Actualizar
        </button>
      </div>

      {error && (
        <div className={styles.error}>
          <strong>Error:</strong> {error}
          <button onClick={clearError}>x</button>
        </div>
      )}

      <MyOrdersList 
        pedidos={pedidos}
        onUpdate={cargarPedidos}
        loading={loading}
      />
    </div>
  );
}