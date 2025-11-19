package ar.uba.fi.ingsoft1.product_example.promotions;

public enum PromotionType {
    PERCENTAGE_DISCOUNT,       // Descuento porcentual temporal (ej: 20% off este mes)
    RECURRING_DAY_DISCOUNT,    // Descuento porcentual en día específico (ej: 20% los martes)
    AMOUNT_DISCOUNT,           // Descuento fijo sobre el total (ej: $5000 off en compras >$30000)
    BUY_X_PAY_Y                // Compra X paga Y (ej: 3x2, 2x1, etc)
}
