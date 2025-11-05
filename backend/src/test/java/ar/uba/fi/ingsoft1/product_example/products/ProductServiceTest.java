package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.ingredients.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredients.IngredientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ProductServiceTest {

    private ProductRepository productRepository;
    private IngredientService ingredientService;
    private ProductService productService;

    @BeforeEach
    void setup() {
        productRepository = mock(ProductRepository.class);
        ingredientService = mock(IngredientService.class);
        productService = new ProductService(productRepository, ingredientService);
    }

    @Test
    @DisplayName("Create product successfully")
    void createProductSuccessfully() {
        ProductCreateDTO dto = new ProductCreateDTO(
                "Hamburguesa", "Con queso", BigDecimal.valueOf(1500), List.of(1L, 2L)
        );

        
        Ingredient ingredient1 = new Ingredient("Carne", "Carne de res", BigDecimal.valueOf(200), 15);
        ingredient1.setId(1L);
        Ingredient ingredient2 = new Ingredient("Pan", "Pan de hamburguesa", BigDecimal.valueOf(100), 20);
        ingredient2.setId(2L);

        when(ingredientService.getIngredient(1L)).thenReturn(ingredient1);
        when(ingredientService.getIngredient(2L)).thenReturn(ingredient2);

        Product saved = new Product("Hamburguesa", "Con queso", BigDecimal.valueOf(1500), 15);
        saved.setId(1L);

        when(productRepository.save(any(Product.class))).thenReturn(saved);

        ProductDTO result = productService.createProduct(dto);

        assertNotNull(result);
    }

    @Test
    @DisplayName("Get existing product by ID")
    void getProductById() {
        Product product = new Product("Pizza", "Muzzarella", BigDecimal.valueOf(2000), 8);
        product.setId(5L);

        when(productRepository.findById(5L)).thenReturn(Optional.of(product));

        Optional<ProductDTO> found = productService.getProductById(5L);

        assertTrue(found.isPresent());
    }

    @Test
    @DisplayName("Get product by ID returns empty when not found")
    void productNotFound() {
        when(productRepository.findById(anyLong())).thenReturn(Optional.empty());

        Optional<ProductDTO> found = productService.getProductById(99L);

        assertTrue(found.isEmpty());
    }

    @Test
    @DisplayName("Add ingredient to existing product")
    void addIngredientToProduct() {
        Product product = new Product("Empanada", "Carne", BigDecimal.valueOf(500), 10);
        product.setId(1L);

        Ingredient ingredient = new Ingredient("Cebolla", "Dorada", BigDecimal.valueOf(50), 5);
        ingredient.setId(2L);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(ingredientService.getIngredient(2L)).thenReturn(ingredient);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductDTO updated = productService.addIngredient(1L, 2L);

        assertNotNull(updated);
    }

    @Test
    @DisplayName("Throws exception when adding ingredient to nonexistent product")
    void addIngredientProductNotFound() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> productService.addIngredient(1L, 2L));
    }

    @Test
    @DisplayName("Update existing product successfully")
    void updateProductSuccessfully() {
        Product original = new Product("Sandwich", "Jamón y queso", BigDecimal.valueOf(700), 5);
        original.setId(3L);

        Product updated = new Product("Sandwich", "Jamón, queso y tomate", BigDecimal.valueOf(800), 5);
        updated.setId(3L);

        ProductUpdateDTO updateDTO = mock(ProductUpdateDTO.class);
        when(updateDTO.applyTo(original)).thenReturn(updated);
        when(productRepository.findById(3L)).thenReturn(Optional.of(original));
        when(productRepository.save(updated)).thenReturn(updated);

        Optional<ProductDTO> result = productService.updateProduct(3L, updateDTO);

        assertTrue(result.isPresent());
    }
}
