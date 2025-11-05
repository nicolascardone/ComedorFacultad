
import { PedidoResponse, EstadoPedido } from '@/types/Pedido';
import { PedidoServices } from '@/services/PedidoServices';
import styles from './OrderCard.module.css';

interface OrderCardProps {
  pedido: PedidoResponse;
  onUpdate: () => void;
}

export function OrderCard({ pedido, onUpdate }: OrderCardProps) {
  const handleCancelar = async () => {
    if (!confirm('¿Estás seguro de que quieres cancelar este pedido?')) return;
    
    try {
      await PedidoServices.cancelarPedido(pedido.id);
      onUpdate(); 
    } catch (error) {
      alert('Error al cancelar el pedido');
    console.log(error);
    }
  };

  const getEstadoColor = (estado: EstadoPedido) => {
    switch (estado) {
      case EstadoPedido.PENDIENTE: return '#ffc107';
      case EstadoPedido.EN_PREPARACION: return '#17a2b8';
      case EstadoPedido.PREPARADO: return '#28a745';
      case EstadoPedido.ENTREGADO: return '#6c757d';
      case EstadoPedido.CANCELADO: return '#dc3545';
      case EstadoPedido.RECHAZADO: return '#dc3545';
      default: return '#6c757d';
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR');
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.pedidoInfo}>
          <h3>Pedido #{pedido.id}</h3>
          <p className={styles.fecha}>{formatearFecha(pedido.fechaCreacion)}</p>
        </div>
        <div 
          className={styles.estado}
          style={{ backgroundColor: getEstadoColor(pedido.estado) }}
        >
          {pedido.estado.replace('_', ' ')}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.productos}>
          <h4>Productos:</h4>
          <ul>
            {pedido.detalles.map(detalle => (
              <li key={detalle.id} className={styles.producto}>
                <span className={styles.cantidad}>{detalle.cantidad}x</span>
                <span className={styles.nombre}>{detalle.productName}</span>
                <span className={styles.precio}>${detalle.subtotal.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>

        {pedido.observaciones && (
          <div className={styles.observaciones}>
            <strong>Observaciones:</strong> {pedido.observaciones}
          </div>
        )}

        <div className={styles.total}>
          <strong>Total: ${pedido.total.toFixed(2)}</strong>
        </div>
      </div>

      <div className={styles.actions}>
        {pedido.estado === EstadoPedido.PENDIENTE && (
          <button 
            className={styles.cancelarBtn}
            onClick={handleCancelar}
          >
            Cancelar Pedido
          </button>
        )}
        
        {pedido.estado === EstadoPedido.PREPARADO && (
          <div className={styles.listoMsg}>
             ¡Listo para retirar!
          </div>
        )}
      </div>
    </div>
  );
}