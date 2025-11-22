package ar.uba.fi.ingsoft1.product_example.orders;

import ar.uba.fi.ingsoft1.product_example.orders.dto.CrearPedidoRequest;
import ar.uba.fi.ingsoft1.product_example.orders.dto.DetallePedidoRequest;
import ar.uba.fi.ingsoft1.product_example.orders.dto.PedidoResponse;
import ar.uba.fi.ingsoft1.product_example.products.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductService;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionService;
import ar.uba.fi.ingsoft1.product_example.user.Role;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Tests para PedidoService")
class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private ProductService productService;

    @Mock
    private UserService userService;

    @Mock
    private PromotionService promotionService;

    @InjectMocks
    private PedidoService pedidoService;

    private User usuario;
    private Product producto1;
    private Product producto2;

    @BeforeEach
    void setUp() {
        usuario = new User("juanperez", "password", "Juan", "Pérez", "juan@test.com", 25, "M", "Calle 123", Role.USER);

        producto1 = new Product();
        producto1.setId(1L);
        producto1.setName("Hamburguesa");
        producto1.setPrice(new BigDecimal("15.00"));
        producto1.setCurrentStock(50);

        producto2 = new Product();
        producto2.setId(2L);
        producto2.setName("Papas fritas");
        producto2.setPrice(new BigDecimal("8.50"));
        producto2.setCurrentStock(30);
    }

    @Test
    @DisplayName("Debe crear pedido correctamente con stock suficiente")
    void debeCrearPedidoCorrectamenteConStockSuficiente() {
        String username = "juanperez";
        CrearPedidoRequest request = new CrearPedidoRequest(
            Arrays.asList(
                new DetallePedidoRequest(1L, 2),
                new DetallePedidoRequest(2L, 1)
            ),
            "Sin cebolla"
        );
        when(userService.findByUsername(username)).thenReturn(usuario);
        when(productService.findById(1L)).thenReturn(producto1);
        when(productService.findById(2L)).thenReturn(producto2);

        Pedido pedidoGuardado = new Pedido(usuario, "Sin cebolla");
        pedidoGuardado.setId(1L);
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoGuardado);

        PedidoResponse response = pedidoService.crearPedido(username, request);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals(EstadoPedido.PENDIENTE, response.getEstado());

        ArgumentCaptor<Pedido> pedidoCaptor = ArgumentCaptor.forClass(Pedido.class);
        verify(pedidoRepository).save(pedidoCaptor.capture());
        
        Pedido pedidoCapturado = pedidoCaptor.getValue();
        assertEquals(usuario, pedidoCapturado.getUsuario());
        assertEquals(EstadoPedido.PENDIENTE, pedidoCapturado.getEstado());
        assertEquals(2, pedidoCapturado.getDetalles().size());
        assertEquals(new BigDecimal("38.50"), pedidoCapturado.getTotal());
    }

    @Test
    @DisplayName("Debe rechazar pedido automáticamente si no hay stock suficiente")
    void debeRechazarPedidoAutomaticamenteSiNoHayStockSuficiente() {
        String username = "juanperez";
        producto1.setCurrentStock(1);

        CrearPedidoRequest request = new CrearPedidoRequest(
            Arrays.asList(new DetallePedidoRequest(1L, 5)),
            null
        );

        when(userService.findByUsername(username)).thenReturn(usuario);
        when(productService.findById(1L)).thenReturn(producto1);

        Pedido pedidoRechazado = new Pedido(usuario, null);
        pedidoRechazado.setId(1L);
        pedidoRechazado.rechazar("sistema");
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoRechazado);

        PedidoResponse response = pedidoService.crearPedido(username, request);

        assertNotNull(response);
        assertEquals(EstadoPedido.RECHAZADO, response.getEstado());
        
        ArgumentCaptor<Pedido> pedidoCaptor = ArgumentCaptor.forClass(Pedido.class);
        verify(pedidoRepository).save(pedidoCaptor.capture());
        
        Pedido pedidoCapturado = pedidoCaptor.getValue();
        assertEquals(EstadoPedido.RECHAZADO, pedidoCapturado.getEstado());
    }

    @Test
    @DisplayName("Debe lanzar excepción si usuario no existe")
    void debeLanzarExcepcionSiUsuarioNoExiste() {
        String username = "inexistente";
        CrearPedidoRequest request = new CrearPedidoRequest(
            Arrays.asList(new DetallePedidoRequest(1L, 1)),
            null
        );

        when(userService.findByUsername(username))
            .thenThrow(new IllegalArgumentException("Usuario no encontrado"));

        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> pedidoService.crearPedido(username, request)
        );

        assertEquals("Usuario no encontrado", exception.getMessage());
        verify(pedidoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Debe lanzar excepción si producto no existe")
    void debeLanzarExcepcionSiProductoNoExiste() {
        String username = "juanperez";
        CrearPedidoRequest request = new CrearPedidoRequest(
            Arrays.asList(new DetallePedidoRequest(999L, 1)),
            null
        );

        when(userService.findByUsername(username)).thenReturn(usuario);
        when(productService.findById(999L))
            .thenThrow(new IllegalArgumentException("Producto no encontrado"));

        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> pedidoService.crearPedido(username, request)
        );

        assertEquals("Producto no encontrado", exception.getMessage());
        verify(pedidoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Debe cancelar pedido correctamente si está en estado PENDIENTE")
    void debeCancelarPedidoCorrectamenteSiEstaPendiente() {
        Long pedidoId = 1L;
        String username = "juanperez";

        Pedido pedido = new Pedido(usuario, null);
        pedido.setId(pedidoId);

        when(pedidoRepository.findByIdWithDetalles(pedidoId)).thenReturn(Optional.of(pedido));
        when(userService.findByUsername(username)).thenReturn(usuario);
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedido);

        pedidoService.cancelarPedido(pedidoId, username);

        ArgumentCaptor<Pedido> pedidoCaptor = ArgumentCaptor.forClass(Pedido.class);
        verify(pedidoRepository).save(pedidoCaptor.capture());
        
        Pedido pedidoCapturado = pedidoCaptor.getValue();
        assertEquals(EstadoPedido.CANCELADO, pedidoCapturado.getEstado());
        assertEquals(username, pedidoCapturado.getUsuarioModificacion());
    }

    @Test
    @DisplayName("No debe cancelar pedido si no es el propietario")
    void noDebeCancelarPedidoSiNoEsPropietario() {
        Long pedidoId = 1L;
        String username = "otro";

        User otroUsuario = new User("otro", "password", "Otro", "Usuario", "otro@test.com", 30, "M", "Calle 456", Role.USER);

        Pedido pedido = new Pedido(usuario, null);
        pedido.setId(pedidoId);

        when(pedidoRepository.findByIdWithDetalles(pedidoId)).thenReturn(Optional.of(pedido));
        when(userService.findByUsername(username)).thenReturn(otroUsuario);

        IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> pedidoService.cancelarPedido(pedidoId, username)
        );

        assertTrue(exception.getMessage().contains("No tienes permisos"));
        verify(pedidoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Debe obtener pedidos activos correctamente")
    void debeObtenerPedidosActivosCorrectamente() {
        List<Pedido> pedidosActivos = Arrays.asList(
            new Pedido(usuario, "Pedido 1"),
            new Pedido(usuario, "Pedido 2")
        );

        when(pedidoRepository.findPedidosActivos()).thenReturn(pedidosActivos);

        List<PedidoResponse> response = pedidoService.obtenerPedidosActivos();

        assertNotNull(response);
        assertEquals(2, response.size());
        verify(pedidoRepository).findPedidosActivos();
    }

    @Test
    @DisplayName("Debe cambiar estado de pedido correctamente")
    void debeCambiarEstadoPedidoCorrectamente() {
        Long pedidoId = 1L;
        EstadoPedido nuevoEstado = EstadoPedido.EN_PREPARACION;
        String emailUsuario = "chef@test.com";

        Pedido pedido = new Pedido(usuario, null);
        pedido.setId(pedidoId);

        when(pedidoRepository.findByIdWithDetalles(pedidoId)).thenReturn(Optional.of(pedido));
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedido);

        PedidoResponse response = pedidoService.cambiarEstadoPedido(pedidoId, nuevoEstado, emailUsuario);

        assertNotNull(response);
        assertEquals(EstadoPedido.EN_PREPARACION, response.getEstado());
        
        ArgumentCaptor<Pedido> pedidoCaptor = ArgumentCaptor.forClass(Pedido.class);
        verify(pedidoRepository).save(pedidoCaptor.capture());
        
        Pedido pedidoCapturado = pedidoCaptor.getValue();
        assertEquals(nuevoEstado, pedidoCapturado.getEstado());
        assertEquals(emailUsuario, pedidoCapturado.getUsuarioModificacion());
    }
}