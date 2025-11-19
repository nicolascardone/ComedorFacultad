import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { BASE_API_URL } from '@/config/app-query-client';
import { MenuItemList } from '@/components/MenuItemList/MenuItemList';
import { CarritoFloating } from '@/components/CarritoFloating/CarritoFloating';
import { useCarrito } from '@/hooks/useCarrito';
import useFetch from '@/hooks/useFetch';

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    currentStock: number;
}

interface DiscountsData {
    alimentos: Product[];
}

export function DiscountScreen(){
    
    const carrito = useCarrito();
    const { data, loading, error } = useFetch<DiscountsData>(`${BASE_API_URL}/promotions`);

    if (loading) {
        return (
            <CommonLayout>
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <p>Cargando descuentos...</p>
                </div>
            </CommonLayout>
        );
    }

    if (error) {
        return (
            <CommonLayout>
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <h2>Error al cargar descuentos</h2>
                    <p>{error}</p>
                </div>
            </CommonLayout>
        );
    }

    return(
        <CommonLayout>
            <div>    
                <h1>Descuentos y promos</h1>
                <MenuItemList 
                          products={data?.alimentos || []} 
                          onOrderItem={carrito.handleOrderItem} 
                />
                <CarritoFloating carrito={carrito} />
                
            </div>
        </CommonLayout>
        
    );

}
