import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { BASE_API_URL } from '@/config/app-query-client';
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

interface PromotionItem {
    id: number;
    productId: number;
    productName: string;
    originalPrice: number;
}

interface Promotion {
    id: number;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    active: boolean;
    type: string;
    originalPrice: number;
    discountPercentage?: number;
    discountAmount?: number;
    minimumPurchaseAmount?: number;
    buyQuantity?: number;
    payQuantity?: number;
    recurringDay?: string;
    items: PromotionItem[];
}

const getDayNameInSpanish = (day: string): string => {
    const dayNames: Record<string, string> = {
        MONDAY: "Lunes",
        TUESDAY: "Martes",
        WEDNESDAY: "Miércoles",
        THURSDAY: "Jueves",
        FRIDAY: "Viernes",
        SATURDAY: "Sábado",
        SUNDAY: "Domingo",
    };
    return dayNames[day] || day;
};

const getPromotionDescription = (promo: Promotion): string => {
    switch (promo.type) {
        case "PERCENTAGE_DISCOUNT":
            return `${promo.discountPercentage}% de descuento`;
        case "RECURRING_DAY_DISCOUNT": {
            const dayName = promo.recurringDay
                ? getDayNameInSpanish(promo.recurringDay)
                : "";
            return `${promo.discountPercentage}% de descuento todos los ${dayName}`;
        }
        case "AMOUNT_DISCOUNT":
            return `$${promo.discountAmount} OFF en compras mayores a $${promo.minimumPurchaseAmount}`;
        case "BUY_X_PAY_Y":
            return `Lleva ${promo.buyQuantity}, paga ${promo.payQuantity}`;
        default:
            return "";
    }
};


export function DiscountScreen(){
    
    const carrito = useCarrito();
    const { data, loading, error } = useFetch<Promotion[]>(`${BASE_API_URL}/promotions`);
    const { data: productsData } = useFetch<Product[]>(`${BASE_API_URL}/products`);

    if (loading) {
        return (
            <CommonLayout>
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <p>Cargando promociones...</p>
                </div>
            </CommonLayout>
        );
    }

    if (error) {
        return (
            <CommonLayout>
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <h2>Error al cargar promociones</h2>
                    <p>{error}</p>
                </div>
            </CommonLayout>
        );
    }

    const activePromotions = data?.filter(p => p.active) || [];
    const products = productsData || [];

    const getProductById = (productId: number): Product | undefined => {
        return products.find(p => p.id === productId);
    };

    return(
        <CommonLayout>
            <div style={{ padding: '20px' }}>    
                <h1>Promociones Especiales</h1>
                <p style={{ marginBottom: '30px', color: '#666' }}>
                    Aprovechá nuestras promociones activas
                </p>
                
                {activePromotions.length === 0 ? (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '40px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '8px'
                    }}>
                        <p>No hay promociones activas en este momento</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '20px',
                        marginBottom: '100px'
                    }}>
                        {activePromotions.map((promo) => (
                            <div 
                                key={promo.id}
                                style={{
                                    border: '2px solid #3498db',
                                    borderRadius: '12px',
                                    padding: '20px',
                                    backgroundColor: 'white',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                }}
                            >
                                <h3 style={{ 
                                    color: '#2c3e50', 
                                    marginTop: 0,
                                    marginBottom: '10px',
                                    fontSize: '1.3rem'
                                }}>
                                    {promo.name}
                                </h3>
                                
                                <div style={{
                                    backgroundColor: '#27ae60',
                                    color: 'white',
                                    padding: '10px',
                                    borderRadius: '8px',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    marginBottom: '15px',
                                    textAlign: 'center'
                                }}>
                                    {getPromotionDescription(promo)}
                                </div>

                                <p style={{ 
                                    color: '#555',
                                    fontSize: '0.9rem',
                                    marginBottom: '15px',
                                    lineHeight: '1.4'
                                }}>
                                    {promo.description}
                                </p>

                                <div style={{ 
                                    borderTop: '1px solid #eee',
                                    paddingTop: '15px',
                                    marginTop: '15px'
                                }}>
                                    <h4 style={{ 
                                        fontSize: '0.95rem',
                                        color: '#34495e',
                                        marginBottom: '10px',
                                        fontWeight: '600'
                                    }}>
                                        Productos incluidos:
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {promo.items.map((item) => (
                                            <div 
                                                key={item.id}
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    padding: '10px',
                                                    backgroundColor: '#f8f9fa',
                                                    borderRadius: '6px',
                                                    fontSize: '0.9rem'
                                                }}
                                            >
                                                <span style={{ fontWeight: '500', color: '#2c3e50' }}>
                                                    {item.productName}
                                                </span>
                                                <button
                                                    onClick={() => {
                                                        const product = getProductById(item.productId);
                                                        if (product) {
                                                            carrito.handleOrderItem(product);
                                                        }
                                                    }}
                                                    style={{
                                                        backgroundColor: '#3498db',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '6px 12px',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 'bold'
                                                    }}
                                                >
                                                    Agregar
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {promo.type !== "RECURRING_DAY_DISCOUNT" && (
                                    <div style={{
                                        marginTop: '15px',
                                        fontSize: '0.85rem',
                                        color: '#7f8c8d',
                                        textAlign: 'center'
                                    }}>
                                        Válido hasta: {new Date(promo.endDate).toLocaleDateString('es-AR')}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                
                <CarritoFloating carrito={carrito} />
            </div>
        </CommonLayout>
    );
}
