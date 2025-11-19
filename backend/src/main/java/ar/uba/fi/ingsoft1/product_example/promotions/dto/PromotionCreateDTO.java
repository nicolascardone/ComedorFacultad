package ar.uba.fi.ingsoft1.product_example.promotions.dto;

import ar.uba.fi.ingsoft1.product_example.promotions.DayOfWeek;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public record PromotionCreateDTO(
        String name,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        PromotionType type,
        BigDecimal bundlePrice,
        BigDecimal discountPercentage,
        BigDecimal discountAmount,
        BigDecimal minimumPurchaseAmount,
        Integer buyQuantity,
        Integer freeQuantity,
        Integer payQuantity,
        Set<DayOfWeek> applicableDays,
        List<PromotionItemCreateDTO> items
) {
}
