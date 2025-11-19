package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.products.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductService;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionCreateDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionItemCreateDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PromotionServiceTest {

    private PromotionRepository promotionRepository;
    private ProductService productService;
    private PromotionService promotionService;

    @BeforeEach
    void setup() {
        promotionRepository = mock(PromotionRepository.class);
        productService = mock(ProductService.class);
        promotionService = new PromotionService(promotionRepository, productService);
    }

    @Test
    @DisplayName("Create promotion with two products succeeds")
    void createPromotionWithTwoProducts() {
        var now = LocalDateTime.now();
        Product p1 = new Product("Sandwich", "Con queso", BigDecimal.valueOf(500), 10);
        p1.setId(1L);
        Product p2 = new Product("Cafe", "Grande", BigDecimal.valueOf(200), 15);
        p2.setId(8L);
        PromotionItemCreateDTO item1 = new PromotionItemCreateDTO(1L);
        PromotionItemCreateDTO item2 = new PromotionItemCreateDTO(8L);

        PromotionCreateDTO createDTO = new PromotionCreateDTO(
                "Promo Test",
                "Descripcion",
                now,
                now.plusDays(1),
                BigDecimal.valueOf(10000),
                List.of(item1, item2)
        );

        when(productService.findById(1L)).thenReturn(p1);
        when(productService.findById(8L)).thenReturn(p2);

        when(promotionRepository.save(any(Promotion.class))).thenAnswer(invocation -> {
            Promotion p = invocation.getArgument(0);
            p.setId(42L);
            long itemId = 100L;
            for (PromotionItem it : p.getItems()) {
                it.setId(itemId++);
            }
            return p;
        });

        PromotionDTO result = promotionService.createPromotion(createDTO);

        assertNotNull(result);
        assertEquals("Promo Test", result.name());
        assertEquals(2, result.items().size());
        assertEquals(createDTO.bundlePrice(), result.bundlePrice());

        BigDecimal expectedOriginalSum = p1.getPrice().add(p2.getPrice());
        assertEquals(0, expectedOriginalSum.compareTo(result.originalPrice()));
    }

    @Test
    @DisplayName("Create promotion validation errors")
    void createPromotionValidationErrors() {
        var now = LocalDateTime.now();

        PromotionCreateDTO dto1 = new PromotionCreateDTO(null, "d", now, now.plusDays(1), BigDecimal.ZERO, List.of(new PromotionItemCreateDTO(1L)));
        assertThrows(IllegalArgumentException.class, () -> promotionService.createPromotion(dto1));

        PromotionCreateDTO dto2 = new PromotionCreateDTO("n", "d", now.plusDays(2), now.plusDays(1), BigDecimal.ZERO, List.of(new PromotionItemCreateDTO(1L)));
        assertThrows(IllegalArgumentException.class, () -> promotionService.createPromotion(dto2));

        PromotionCreateDTO dto3 = new PromotionCreateDTO("n", "d", now, now.plusDays(1), BigDecimal.ZERO, List.of());
        assertThrows(IllegalArgumentException.class, () -> promotionService.createPromotion(dto3));

        assertThrows(IllegalArgumentException.class, () -> promotionService.createPromotion(null));
    }

    @Test
    @DisplayName("Get active promotions for students")
    void getActivePromotionsForStudents() {
        var now = LocalDateTime.now();
        Product p1 = new Product("Sandwich", "Con queso", BigDecimal.valueOf(500), 10);
        p1.setId(1L);

        PromotionItem it = new PromotionItem();
        it.setId(200L);
        it.setProduct(p1);
        it.setOriginalPrice(p1.getPrice());

        Promotion promo = new Promotion();
        promo.setId(5L);
        promo.setName("Activa");
        promo.setStartDate(now.minusDays(1));
        promo.setEndDate(now.plusDays(1));
        promo.setBundlePrice(BigDecimal.valueOf(800));
        promo.addItem(it);

        when(promotionRepository.findActiveNow(any(LocalDateTime.class))).thenReturn(List.of(promo));

        var list = promotionService.getActivePromotionsForStudents();
        assertEquals(1, list.size());
        assertEquals("Activa", list.get(0).name());
    }

    @Test
    @DisplayName("Update promotion successfully")
    void updatePromotionSuccessfully() {
        var now = LocalDateTime.now();
        Promotion existing = new Promotion();
        existing.setId(9L);
        existing.setName("Old");
        existing.setStartDate(now);
        existing.setEndDate(now.plusDays(1));
        existing.setBundlePrice(BigDecimal.valueOf(1000));

        when(promotionRepository.findById(9L)).thenReturn(java.util.Optional.of(existing));

        Product pNew = new Product("Empanada", "carne", BigDecimal.valueOf(300), 5);
        pNew.setId(7L);
        when(productService.findById(7L)).thenReturn(pNew);

        PromotionCreateDTO updateDTO = new PromotionCreateDTO("NewName", "Desc", now, now.plusDays(2), BigDecimal.valueOf(900), List.of(new PromotionItemCreateDTO(7L)));

        when(promotionRepository.save(any(Promotion.class))).thenAnswer(inv -> inv.getArgument(0));

        PromotionDTO updated = promotionService.updatePromotion(9L, updateDTO);

        assertNotNull(updated);
        assertEquals("NewName", updated.name());
        assertEquals(1, updated.items().size());
    }

    @Test
    @DisplayName("Desactivate promotion")
    void desactivatePromotion() {
        Promotion p = new Promotion();
        p.setId(11L);
        p.setActive(true);
        when(promotionRepository.findById(11L)).thenReturn(java.util.Optional.of(p));
        when(promotionRepository.save(any(Promotion.class))).thenAnswer(inv -> inv.getArgument(0));

        promotionService.desactivatePromotion(11L);

        assertFalse(p.isActive());
    }

    @Test
    @DisplayName("Activate promotion")
    void activatePromotion() {
        Promotion p = new Promotion();
        p.setId(12L);
        p.setActive(false);
        when(promotionRepository.findById(12L)).thenReturn(java.util.Optional.of(p));
        when(promotionRepository.save(any(Promotion.class))).thenAnswer(inv -> inv.getArgument(0));

        PromotionDTO dto = promotionService.activatePromotion(12L);

        assertTrue(p.isActive());
        assertTrue(dto.active());
    }

    @Test
    @DisplayName("Delete promotion")
    void deletePromotion() {
        Promotion p = new Promotion();
        p.setId(13L);
        when(promotionRepository.findById(13L)).thenReturn(java.util.Optional.of(p));

        promotionService.deletePromotion(13L);

        verify(promotionRepository, times(1)).delete(p);
    }

    @Test
    @DisplayName("Find promotion errors")
    void findPromotionErrors() {
        assertThrows(IllegalArgumentException.class, () -> promotionService.findPromotion(null));
        when(promotionRepository.findById(999L)).thenReturn(java.util.Optional.empty());
        assertThrows(IllegalArgumentException.class, () -> promotionService.findPromotion(999L));
    }
}
