package ar.uba.fi.ingsoft1.product_example.promotions.dto;

import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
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
        BigDecimal originalPrice,
        BigDecimal bundlePrice,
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
                originalPrice,
                promotion.getBundlePrice(),
                items
        );
    }
}
