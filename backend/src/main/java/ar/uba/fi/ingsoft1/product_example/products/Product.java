package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.brands.Brand;
import ar.uba.fi.ingsoft1.product_example.ingredients.Ingredient;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

        @Id
        @GeneratedValue
        private Long id;

        @Column(nullable = false, unique = true)
        private String name;

        @Column(nullable = false)
        private String description;

        @ManyToMany
        @JoinTable(
                name = "product_ingredients",
                joinColumns = @JoinColumn(name = "product_id"),
                inverseJoinColumns = @JoinColumn(name = "ingredient_id")
        )
        private Set<Ingredient> ingredients = new HashSet<>();

        public Product(String name, String description) {
                this.name = name;
                this.description = description;
        }

        public boolean isAvailable() {
                if(ingredients == null || ingredients.isEmpty()) return false;
                return ingredients.stream().allMatch(i -> i.getCurrent_stock() > 0 );
        }
}
