package ar.uba.fi.ingsoft1.product_example.promotions;

public enum PromotionType {
    BUNDLE,              // Combo con precio fijo (ej: 3 alfajores por $X)
    PERCENTAGE_DISCOUNT, // Descuento porcentual en productos (ej: 20% en ensaladas)
    AMOUNT_DISCOUNT,     // Descuento fijo sobre el total (ej: $5000 off en compras >$30000)
    BUY_X_GET_Y_FREE,   // Compra X lleva Y gratis (ej: compra sandwich, café gratis)
    BUY_X_PAY_Y         // Compra X paga Y (ej: 3x2)
}
