package ar.uba.fi.ingsoft1.product_example.menu;

import ar.uba.fi.ingsoft1.product_example.combos.ComboDTO;
import ar.uba.fi.ingsoft1.product_example.products.ProductDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MenuComedorDTO {
    private Long id;
    private String nombre;
    private String descripcion;
    private LocalDate fecha;
    private Boolean activo;
    private List<ProductDTO> productosDisponibles;
    private List<ComboDTO> combosDisponibles;
    private Integer cantidadProductosDisponibles;
    private Integer cantidadCombosDisponibles;
    private Boolean hasAlimentosDisponibles;
}