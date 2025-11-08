import { useCarrito } from '@/hooks/useCarrito';
import styles from './CarritoFloating.module.css';

interface CarritoFloatingProps {
  carrito: ReturnType<typeof useCarrito>;
}

export const CarritoFloating = ({ carrito }: CarritoFloatingProps) => {
  const {
    carrito: items,
    mostrarCarrito,
    procesandoPedido,
    observaciones,
    calcularTotal,
    calcularCantidadItems,
    actualizarCantidad,
    removerDelCarrito,
    vaciarCarrito,
    realizarPedido,
    toggleMostrarCarrito,
    setObservaciones,
    tieneItems
  } = carrito;

  const handleRealizarPedido = async () => {
    try {
      const resultado = await realizarPedido();
      alert(resultado.message);
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (!tieneItems) return null;

  return (
    <div className={styles.carritoFloating}>
      <button 
        className={styles.carritoToggle}
        onClick={toggleMostrarCarrito}
      >
        🛒 Carrito ({calcularCantidadItems()}) - ${calcularTotal().toFixed(2)}
      </button>
      
      {mostrarCarrito && (
        <div className={styles.carritoModal}>
          <div className={styles.carritoContent}>
            <div className={styles.carritoHeader}>
              <h3>Tu Pedido</h3>
              <button 
                className={styles.carritoClose}
                onClick={toggleMostrarCarrito}
              >
                ×
              </button>
            </div>
            
            <div className={styles.carritoItems}>
              {items.map(item => (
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
                  onClick={vaciarCarrito}
                >
                  Vaciar
                </button>
                <button 
                  className={styles.pedirBtn}
                  onClick={handleRealizarPedido}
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
  );
};