import { useState, useEffect, useCallback } from 'react';
import { PedidoServices } from '@/services/PedidoServices';
import { PedidoResponse } from '@/types/Pedido';

export const usePedidos = () => {
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarPedidos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const misPedidos = await PedidoServices.obtenerMisPedidos();
      setPedidos(misPedidos.sort((a, b) => 
        new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelarPedido = useCallback(async (pedidoId: number) => {
    try {
      await PedidoServices.cancelarPedido(pedidoId);
      await cargarPedidos();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cancelar pedido');
      return false;
    }
  }, [cargarPedidos]);

  useEffect(() => {
    cargarPedidos();
  }, [cargarPedidos]);

  return {
    pedidos,
    loading,
    error,
    cargarPedidos,
    cancelarPedido,
    clearError: () => setError(null)
  };
};