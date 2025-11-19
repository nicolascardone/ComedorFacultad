package ar.uba.fi.ingsoft1.product_example.promotions.strategy;

import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionCreateDTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RecurringDayDiscountStrategy implements PromotionStrategy {

    @Override
    public void configure(Promotion promotion, PromotionCreateDTO request) {
        promotion.setDiscountPercentage(request.discountPercentage());
        promotion.setRecurringDay(request.recurringDay());
        promotion.setStartDate(LocalDateTime.now());
        promotion.setEndDate(LocalDateTime.now().plusYears(1));
    }

    @Override
    public void validate(PromotionCreateDTO request) {
        if (request.discountPercentage() == null ||
                request.discountPercentage().compareTo(BigDecimal.ZERO) <= 0 ||
                request.discountPercentage().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new IllegalArgumentException("El porcentaje de descuento debe estar entre 0 y 100");
        }
        if (request.recurringDay() == null) {
            throw new IllegalArgumentException("El día de la semana es obligatorio para promociones recurrentes");
        }
    }
}
