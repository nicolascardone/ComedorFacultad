package ar.uba.fi.ingsoft1.product_example.promotions.dto;

import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionType;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.math.BigDecimal;

public record PromotionDTO (
        Long id,
        String name,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        boolean active,
        PromotionType type,
        BigDecimal originalPrice,
        BigDecimal finalPrice,
        BigDecimal discountPercentage,
        BigDecimal discountAmount,
        BigDecimal minimumPurchaseAmount,
        Integer buyQuantity,
        Integer payQuantity,
        DayOfWeek recurringDay,
        List<PromotionItemDTO> items
){
    public static PromotionDTO fromPromotion(Promotion promotion) {
        List<PromotionItemDTO> items = promotion.getItems()
                .stream()
                .map(PromotionItemDTO::fromPromotionItem)
                .collect(Collectors.toList());

        BigDecimal originalPrice = items.stream()
                .map(PromotionItemDTO::originalPrice)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal finalPrice = calculateFinalPrice(promotion, originalPrice);

        return new PromotionDTO(
                promotion.getId(),
                promotion.getName(),
                promotion.getDescription(),
                promotion.getStartDate(),
                promotion.getEndDate(),
                promotion.isActive(),
                promotion.getType(),
                originalPrice,
                finalPrice,
                promotion.getDiscountPercentage(),
                promotion.getDiscountAmount(),
                promotion.getMinimumPurchaseAmount(),
                promotion.getBuyQuantity(),
                promotion.getPayQuantity(),
                promotion.getRecurringDay(),
                items
        );
    }

    private static BigDecimal calculateFinalPrice(Promotion promotion, BigDecimal originalPrice) {
        if (originalPrice == null || originalPrice.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }

        switch (promotion.getType()) {
            case PERCENTAGE_DISCOUNT:
            case RECURRING_DAY_DISCOUNT:
                // Aplica el porcentaje de descuento
                BigDecimal discount = promotion.getDiscountPercentage();
                if (discount != null) {
                    BigDecimal multiplier = BigDecimal.valueOf(100).subtract(discount)
                            .divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
                    return originalPrice.multiply(multiplier).setScale(2, java.math.RoundingMode.HALF_UP);
                }
                return originalPrice;

            case AMOUNT_DISCOUNT:
                // Resta el monto fijo de descuento
                BigDecimal amountOff = promotion.getDiscountAmount();
                if (amountOff != null) {
                    BigDecimal result = originalPrice.subtract(amountOff);
                    return result.compareTo(BigDecimal.ZERO) > 0 ? result : BigDecimal.ZERO;
                }
                return originalPrice;

            case BUY_X_PAY_Y:
                // Calcula el precio proporcional (ej: 3x2 = paga 2/3 del precio original)
                Integer pay = promotion.getPayQuantity();
                if (pay != null && pay > 0) {
                    return originalPrice.multiply(BigDecimal.valueOf(pay));
                }
                return originalPrice;

            default:
                return originalPrice;
        }
    }
}
