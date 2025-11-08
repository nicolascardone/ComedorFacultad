import { useState } from 'react';
import { PedidoServices } from '@/services/PedidoServices';
import { CrearPedidoRequest, DetallePedidoRequest } from '@/types/Pedido';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  currentStock: number;
}

interface ItemCarrito {
  productId: number;
  nombreProducto: string;
  precio: number;
  cantidad: number;
}

export const useCarrito = () => {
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

  const vaciarCarrito = () => {
    setCarrito([]);
    setObservaciones('');
    setMostrarCarrito(false);
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  };

  const calcularCantidadItems = () => {
    return carrito.reduce((total, item) => total + item.cantidad, 0);
  };

  const realizarPedido = async () => {
    if (carrito.length === 0) {
      throw new Error('El carrito está vacío');
    }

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
      
      vaciarCarrito();
      
      return { success: true, message: '¡Pedido realizado exitosamente! Puedes verlo en "Mis Pedidos".' };
    } catch (error) {
      console.error('Error al realizar pedido:', error);
      throw new Error('Error al realizar el pedido. Por favor, inténtalo nuevamente.');
    } finally {
      setProcesandoPedido(false);
    }
  };

  const handleOrderItem = (product: Product, cantidad: number = 1) => {
    agregarAlCarrito(product, cantidad);
  };

  const toggleMostrarCarrito = () => {
    setMostrarCarrito(!mostrarCarrito);
  };

  return {
    carrito,
    mostrarCarrito,
    procesandoPedido,
    observaciones,
    
    
    agregarAlCarrito,
    removerDelCarrito,
    actualizarCantidad,
    vaciarCarrito,
    realizarPedido,
    handleOrderItem,
    toggleMostrarCarrito,
    setObservaciones,
    
    calcularTotal,
    calcularCantidadItems,
    
    tieneItems: carrito.length > 0
  };
};