package ar.uba.fi.ingsoft1.product_example.promotions.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PromotionCreateDTO(
        String name,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        BigDecimal bundlePrice,
        List<PromotionItemCreateDTO> items
) {
}
