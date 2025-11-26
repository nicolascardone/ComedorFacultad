# Informe: Implementación de Promoción "10% si tenés mail de FIUBA"

## Por qué es complicado implementarla

### Aclaración importante sobre los cambios en el DTO

Agregar campos al DTO (`emailDomain`) y a la entidad `Promotion` es trivial y similar a lo que se hizo con `startTime`/`endTime` en TIME_RESTRICTED. Eso NO es el problema.

### El verdadero problema: La firma de PromotionStrategy

La diferencia crítica es que la interfaz `PromotionStrategy` actual no recibe información del usuario:

```java
// Firma actual
BigDecimal calculateFinalPrice(Promotion promotion, BigDecimal originalPrice)
```

Para implementar esta promoción, habría que cambiarla a:

```java
// Firma nueva requerida
BigDecimal calculateFinalPrice(Promotion promotion, BigDecimal originalPrice, User user)
```

Esto implica actualizar TODAS las estrategias existentes (5 clases) para aceptar el nuevo parámetro `user`, aunque no lo usen.

**Comparación de cambios:**

| Tarea | TIME_RESTRICTED | EMAIL_DOMAIN |
|-------|----------------|--------------|
| Agregar campos al modelo | ✓ `startTime`, `endTime` | ✓ `emailDomain` |
| Actualizar DTO | ✓ Agregar campos | ✓ Agregar campos |
| Crear nueva estrategia | ✓ `TimeRestrictedBuyXPayYStrategy` | ✓ `EmailDomainDiscountStrategy` |
| **Modificar firma de PromotionStrategy** | ✗ NO necesario | ✓ **SÍ necesario** |
| **Actualizar todas las estrategias existentes** | ✗ NO necesario | ✓ **SÍ necesario** |
| **Modificar todos los llamados a calculateFinalPrice** | ✗ NO necesario | ✓ **SÍ necesario** |

La diferencia clave: TIME_RESTRICTED puede obtener la información que necesita (`LocalTime.now()`) dentro de su propia estrategia. EMAIL_DOMAIN necesita que le pasen el usuario desde afuera, lo que requiere cambiar la interfaz y todos los lugares donde se usa.

### 2. Seguridad y validación
Habría que asegurarse de que el usuario no pueda falsificar su email o dominio. La validación debe hacerse en el backend, no confiar en lo que manda el frontend.

## Pasos necesarios para implementarla

### Paso 1: Agregar campo de email al usuario
Si no está ya, agregar el campo `email` en la entidad `User` y asegurarse de que se guarde al registrarse.

### Paso 2: Crear nuevo tipo de promoción
```java
// En PromotionType.java
EMAIL_DOMAIN_DISCOUNT  // Nueva opción
```

### Paso 3: Agregar campos al modelo de Promoción
```java
// En Promotion.java
private String emailDomain;  // ej: "@fi.uba.ar"
```

### Paso 4: Modificar la interfaz de estrategias
```java
// En PromotionStrategy.java
BigDecimal calculateFinalPrice(Promotion promotion, BigDecimal originalPrice, User user);
```

Esto obliga a cambiar TODAS las estrategias existentes para aceptar el parámetro `user` (aunque no lo usen).

### Paso 5: Crear la nueva estrategia
```java
public class EmailDomainDiscountStrategy implements PromotionStrategy {
    @Override
    public BigDecimal calculateFinalPrice(Promotion promotion, BigDecimal originalPrice, User user) {
        if (user == null || user.getEmail() == null) {
            return originalPrice;
        }
        
        if (user.getEmail().endsWith(promotion.getEmailDomain())) {
            BigDecimal descuento = originalPrice.multiply(
                promotion.getDiscountPercentage().divide(BigDecimal.valueOf(100))
            );
            return originalPrice.subtract(descuento);
        }
        
        return originalPrice;
    }
}
```

### Paso 6: Modificar el servicio de pedidos
```java
// En PedidoService.java
// Al crear el pedido, pasar el usuario al cálculo de promociones
User currentUser = getCurrentUser();
BigDecimal precioFinal = promotion.getStrategy()
    .calculateFinalPrice(promotion, precioOriginal, currentUser);
```

### Paso 7: Actualizar el frontend
El carrito flotante no podría mostrar correctamente el descuento porque no sabe si el usuario tiene email FIUBA hasta que se envía el pedido. Habría que:
- Hacer una llamada al backend para calcular el precio con el usuario
- O mostrar un mensaje como "Descuento aplicable si tenés email FIUBA"

### Paso 8: Ajustar el DTO y la creación de promociones
Agregar el campo `emailDomain` al `PromotionCreateDTO` y al formulario de admin para que puedan configurarlo.

## Estimación de tiempo
- Modificar arquitectura de estrategias: 2-3 horas
- Crear nueva estrategia y tipo: 1 hora
- Actualizar servicio de pedidos: 1-2 horas
- Ajustar frontend (carrito y admin): 2 horas
- Testing completo: 2 horas

**Total: 8-10 horas de desarrollo**

## Conclusión

Agregar campos al DTO y a la entidad es fácil en ambos casos. La diferencia real es:

**TIME_RESTRICTED_BUY_X_PAY_Y:**
```java
// Dentro de la estrategia, obtiene la info que necesita
LocalTime now = LocalTime.now();  // No necesita que se la pasen
if (isTimeInRange(now, startTime, endTime)) { ... }
```

**EMAIL_DOMAIN_DISCOUNT:**
```java
// No puede obtener el usuario por sí misma, debe recibirlo
if (user.getEmail().endsWith(emailDomain)) { ... }
// Esto requiere cambiar la firma de PromotionStrategy
```

Es un cambio invasivo porque modifica la interfaz base que usan todas las estrategias (5 clases) y todos los lugares donde se calculan precios. No es imposible, pero requiere tocar muchos archivos existentes en lugar de solo agregar código nuevo.
