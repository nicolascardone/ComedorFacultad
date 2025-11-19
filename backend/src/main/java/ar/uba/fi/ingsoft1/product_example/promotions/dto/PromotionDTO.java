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

        return new PromotionDTO(
                promotion.getId(),
                promotion.getName(),
                promotion.getDescription(),
                promotion.getStartDate(),
                promotion.getEndDate(),
                promotion.isActive(),
                promotion.getType(),
                originalPrice,
                promotion.getDiscountPercentage(),
                promotion.getDiscountAmount(),
                promotion.getMinimumPurchaseAmount(),
                promotion.getBuyQuantity(),
                promotion.getPayQuantity(),
                promotion.getRecurringDay(),
                items
        );
    }
}
