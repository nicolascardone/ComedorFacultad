
import { OrderCard } from "@/components/MyOrders/OrderCard/OrderCard";
import { PedidoResponse } from "@/types/Pedido";
import styles from './MyOrdersList.module.css';

interface MyOrdersListProps {
  pedidos: PedidoResponse[];
  onUpdate: () => void;
  loading?: boolean;
}

export function MyOrdersList({ pedidos, onUpdate, loading }: MyOrdersListProps) {
  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Cargando tus pedidos...</p>
      </div>
    );
  }

  if (pedidos.length === 0) {
    return (
      <div className={styles.empty}>
        <h3>No tienes pedidos aún</h3>
        <p>Ve al menú del día para hacer tu primer pedido</p>
      </div>
    );
  }


  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Mis Pedidos ({pedidos.length})</h2>
      </div>
      
      <div className={styles.list}>
        {pedidos.map((pedido) => (
          <OrderCard 
            key={pedido.id} 
            pedido={pedido} 
            onUpdate={onUpdate}
          />
        ))}
      </div>
    </div>
  );
}