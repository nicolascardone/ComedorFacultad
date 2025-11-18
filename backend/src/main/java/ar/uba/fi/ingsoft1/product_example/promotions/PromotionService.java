package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.products.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductService;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionCreateDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.dto.PromotionItemCreateDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepository;
    private final ProductService productService;

    public List<PromotionDTO> getActivePromotionsForStudents() {
        var now = LocalDateTime.now();
        List<Promotion> promotions = promotionRepository.findActiveNow(now);
        return promotions.stream().map(PromotionDTO::fromPromotion).collect(Collectors.toList());
    }

    public PromotionDTO createPromotion(PromotionCreateDTO request) {
        validateCreateRequest(request);

        Promotion promotion = new Promotion();
        promotion.setName(request.name());
        promotion.setDescription(request.description());
        promotion.setStartDate(request.startDate());
        promotion.setEndDate(request.endDate());
        promotion.setBundlePrice(request.bundlePrice());
        promotion.setActive(true);

        for (var itemReq : request.items()) {
            Product product = productService.findById(itemReq.productId());
            PromotionItem item = new PromotionItem();
            item.setProduct(product);
            item.setOriginalPrice(product.getPrice());
            promotion.addItem(item);
        }

        Promotion saved = promotionRepository.save(promotion);
        return PromotionDTO.fromPromotion(saved);
    }

    public Promotion findPromotion(Long id) {
        if (id == null) throw new IllegalArgumentException("El id de la promoción es obligatorio");
        return promotionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Promoción no encontrada con id: " + id));
    }

    public PromotionDTO updatePromotion(Long id, PromotionCreateDTO request) {
        var promotion = findPromotion(id);
        validateCreateRequest(request);

        promotion.setName(request.name());
        promotion.setDescription(request.description());
        promotion.setStartDate(request.startDate());
        promotion.setEndDate(request.endDate());
        promotion.setBundlePrice(request.bundlePrice());

        promotion.getItems().clear();
        for (var itemReq : request.items()) {
            Product product = productService.findById(itemReq.productId());
            PromotionItem item = new PromotionItem();
            item.setProduct(product);
            item.setOriginalPrice(product.getPrice());
            promotion.addItem(item);
        }

        Promotion saved = promotionRepository.save(promotion);
        return PromotionDTO.fromPromotion(saved);
    }

    public void desactivatePromotion(Long id) {
        var promotion = findPromotion(id);
        promotion.setActive(false);
        promotionRepository.save(promotion);
    }

    public void deletePromotion(Long id) {
        var promotion = findPromotion(id);
        promotionRepository.delete(promotion);
    }

    public PromotionDTO activatePromotion(Long id) {
        var promotion = findPromotion(id);
        promotion.setActive(true);
        promotionRepository.save(promotion);
        return PromotionDTO.fromPromotion(promotion);
    }

    public PromotionDTO addItemToPromotion(Long id, PromotionItemCreateDTO itemRequest) {
        var promotion = findPromotion(id);
        Product product = productService.findById(itemRequest.productId());
        PromotionItem item = new PromotionItem();
        item.setProduct(product);
        item.setOriginalPrice(product.getPrice());
        promotion.addItem(item);
        Promotion saved = promotionRepository.save(promotion);
        return PromotionDTO.fromPromotion(saved);
    }

    public PromotionDTO removeItemFromPromotion(Long id, Long itemId) {
        var promotion = findPromotion(id);
        PromotionItem itemToRemove = promotion.getItems().stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Item no encontrado en la promoción con id: " + itemId));
        promotion.removeItem(itemToRemove);
        Promotion saved = promotionRepository.save(promotion);
        return PromotionDTO.fromPromotion(saved);
    }

    private void validateCreateRequest(PromotionCreateDTO request) {
        if (request == null) throw new IllegalArgumentException("Request es obligatorio");
        if (request.name() == null || request.name().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre de la promoción es obligatorio");
        }
        if (request.startDate() == null || request.endDate() == null) {
            throw new IllegalArgumentException("Fechas de vigencia obligatorias");
        }
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("La fecha de fin debe ser posterior a la de inicio");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Debe incluir al menos un producto en la promoción");
        }
    }
}
