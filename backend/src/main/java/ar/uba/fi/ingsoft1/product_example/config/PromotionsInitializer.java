package ar.uba.fi.ingsoft1.product_example.config;

import ar.uba.fi.ingsoft1.product_example.products.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionItem;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class PromotionsInitializer {

    private final PromotionRepository promotionRepository;
    private final ProductRepository productRepository;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void initializePromotions() {
        log.info("Inicializando promociones del comedor...");
        
        // Verificar si ya existen promociones
        if (promotionRepository.count() > 0) {
            log.info("Las promociones ya están inicializadas.");
            return;
        }

        try {
            createDesayunoPromotion();
            createAlmuerzoPromotion();
            createMeriendaPromotion();
            createCenaPromotion();
            log.info("Promociones inicializadas exitosamente.");
        } catch (Exception e) {
            log.error("Error al inicializar promociones: ", e);
        }
    }

    private void createDesayunoPromotion() {
        Promotion desayuno = new Promotion();
        desayuno.setName("Promoción Desayuno Completo");
        desayuno.setDescription("Desayuno nutritivo para comenzar el día con energía. Incluye café, tostadas y mermelada.");
        desayuno.setType(PromotionType.PERCENTAGE_DISCOUNT);
        desayuno.setDiscountPercentage(BigDecimal.valueOf(15.0));
        desayuno.setStartDate(LocalDateTime.now());
        desayuno.setEndDate(LocalDateTime.now().plusMonths(6));
        desayuno.setActive(true);

        // Buscar productos de desayuno o crear ejemplos
        List<String> desayunoProducts = List.of("Café", "Tostadas", "Medialunas");
        for (String productName : desayunoProducts) {
            findOrCreateProduct(productName, "Producto para desayuno", BigDecimal.valueOf(800))
                    .ifPresent(product -> {
                        PromotionItem item = new PromotionItem();
                        item.setProduct(product);
                        item.setOriginalPrice(product.getPrice());
                        desayuno.addItem(item);
                    });
        }

        if (!desayuno.getItems().isEmpty()) {
            promotionRepository.save(desayuno);
            log.info("Promoción de desayuno creada con {} productos", desayuno.getItems().size());
        }
    }

    private void createAlmuerzoPromotion() {
        Promotion almuerzo = new Promotion();
        almuerzo.setName("Almuerzo Ejecutivo");
        almuerzo.setDescription("Almuerzo completo y balanceado perfecto para la pausa del mediodía. Menú variado y nutritivo.");
        almuerzo.setType(PromotionType.RECURRING_DAY_DISCOUNT);
        almuerzo.setDiscountPercentage(BigDecimal.valueOf(20.0));
        almuerzo.setRecurringDay(DayOfWeek.MONDAY); 
        almuerzo.setStartDate(LocalDateTime.now());
        almuerzo.setEndDate(LocalDateTime.now().plusYears(1));
        almuerzo.setActive(true);

        List<String> almuerzoProducts = List.of("Hamburguesa completa", "Milanesa con papas fritas", "Pizza");
        for (String productName : almuerzoProducts) {
            findOrCreateProduct(productName, "Plato principal para almuerzo", BigDecimal.valueOf(3500))
                    .ifPresent(product -> {
                        PromotionItem item = new PromotionItem();
                        item.setProduct(product);
                        item.setOriginalPrice(product.getPrice());
                        almuerzo.addItem(item);
                    });
        }

        if (!almuerzo.getItems().isEmpty()) {
            promotionRepository.save(almuerzo);
            log.info("Promoción de almuerzo creada con {} productos", almuerzo.getItems().size());
        }
    }

    private void createMeriendaPromotion() {
        Promotion merienda = new Promotion();
        merienda.setName("Merienda Dulce");
        merienda.setDescription("Merienda perfecta para la tarde. Dulce y reconfortante para recargar energías.");
        merienda.setType(PromotionType.AMOUNT_DISCOUNT);
        merienda.setDiscountAmount(BigDecimal.valueOf(500.0));
        merienda.setMinimumPurchaseAmount(BigDecimal.valueOf(2000.0));
        merienda.setStartDate(LocalDateTime.now());
        merienda.setEndDate(LocalDateTime.now().plusMonths(3));
        merienda.setActive(true);

        List<String> meriendaProducts = List.of("Café con leche", "Facturas", "Torta");
        for (String productName : meriendaProducts) {
            findOrCreateProduct(productName, "Producto para merienda", BigDecimal.valueOf(1200))
                    .ifPresent(product -> {
                        PromotionItem item = new PromotionItem();
                        item.setProduct(product);
                        item.setOriginalPrice(product.getPrice());
                        merienda.addItem(item);
                    });
        }

        if (!merienda.getItems().isEmpty()) {
            promotionRepository.save(merienda);
            log.info("Promoción de merienda creada con {} productos", merienda.getItems().size());
        }
    }

    private void createCenaPromotion() {
        Promotion cena = new Promotion();
        cena.setName("Cena Ligera 2x1");
        cena.setDescription("Cena perfecta para terminar el día. ¡Comprá 2 y pagá 1! Ideal para compartir.");
        cena.setType(PromotionType.BUY_X_PAY_Y);
        cena.setBuyQuantity(2);
        cena.setPayQuantity(1);
        cena.setStartDate(LocalDateTime.now());
        cena.setEndDate(LocalDateTime.now().plusMonths(4));
        cena.setActive(true);

        List<String> cenaProducts = List.of("Pancho", "Sándwich de milanesa completo", "Ensalada");
        for (String productName : cenaProducts) {
            findOrCreateProduct(productName, "Plato ligero para cena", BigDecimal.valueOf(2500))
                    .ifPresent(product -> {
                        PromotionItem item = new PromotionItem();
                        item.setProduct(product);
                        item.setOriginalPrice(product.getPrice());
                        cena.addItem(item);
                    });
        }

        if (!cena.getItems().isEmpty()) {
            promotionRepository.save(cena);
            log.info("Promoción de cena creada con {} productos", cena.getItems().size());
        }
    }

    private Optional<Product> findOrCreateProduct(String name, String description, BigDecimal defaultPrice) {
        Optional<Product> existing = productRepository.findByName(name);
        if (existing.isPresent()) {
            return existing;
        }

        try {
            Product newProduct = new Product();
            newProduct.setName(name);
            newProduct.setDescription(description);
            newProduct.setPrice(defaultPrice);
            newProduct.setStock(20); 
            
            Product saved = productRepository.save(newProduct);
            log.info("Producto '{}' creado para promoción", name);
            return Optional.of(saved);
        } catch (Exception e) {
            log.warn("No se pudo crear el producto '{}' para la promoción: {}", name, e.getMessage());
            return Optional.empty();
        }
    }
}
