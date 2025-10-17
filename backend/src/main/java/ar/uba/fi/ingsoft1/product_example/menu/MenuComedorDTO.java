package ar.uba.fi.ingsoft1.product_example.menu;

import ar.uba.fi.ingsoft1.product_example.alimentos.Alimento;
import ar.uba.fi.ingsoft1.product_example.products.Product;

import java.time.LocalDate;
import java.util.List;

public record MenuComedorDTO (
        Long id,
        String nombre,
        String descripcion,
        LocalDate fecha,
        Boolean activo,
        List<Product> alimentos
)  {
    public static MenuComedorDTO fromMenuComedor(MenuComedor menuComedor){
        return new MenuComedorDTO(
                menuComedor.getId(),
                menuComedor.getNombre(),
                menuComedor.getDescripcion(),
                menuComedor.getFecha(),
                menuComedor.getActivo(),
                menuComedor.getProductosDisponibles()
        );
    }
}