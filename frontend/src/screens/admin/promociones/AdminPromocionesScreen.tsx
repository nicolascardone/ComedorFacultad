import { useState } from "react";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import {
  usePromotionList,
  useCreatePromotion,
  useDeletePromotion,
  useActivatePromotion,
  useDeactivatePromotion,
  useProductList,
  type PromotionResponse,
  type PromotionCreateRequest,
  type Product,
  type PromotionType,
  type DayOfWeek,
} from "@/services/AdminServices";

// Helper para obtener el label del tipo de promoción
const getPromotionTypeLabel = (type: PromotionType): string => {
  const labels: Record<PromotionType, string> = {
    BUNDLE: "Combo con precio fijo",
    PERCENTAGE_DISCOUNT: "Descuento porcentual",
    AMOUNT_DISCOUNT: "Descuento por monto mínimo",
    BUY_X_GET_Y_FREE: "Compra X lleva Y gratis",
    BUY_X_PAY_Y: "Compra X paga Y (NxM)",
  };
  return labels[type];
};

// Helper para obtener los detalles de la promoción según su tipo
const getPromotionDetails = (promo: PromotionResponse): string => {
  switch (promo.type) {
    case "BUNDLE":
      return `Precio combo: $${promo.bundlePrice?.toFixed(2)}`;
    case "PERCENTAGE_DISCOUNT":
      const days = promo.applicableDays && promo.applicableDays.length > 0
        ? ` (${promo.applicableDays.join(", ")})`
        : "";
      return `${promo.discountPercentage}% de descuento${days}`;
    case "AMOUNT_DISCOUNT":
      return `$${promo.discountAmount} OFF en compras mayores a $${promo.minimumPurchaseAmount}`;
    case "BUY_X_GET_Y_FREE":
      return `Compra ${promo.buyQuantity}, lleva ${promo.freeQuantity} gratis`;
    case "BUY_X_PAY_Y":
      return `Lleva ${promo.buyQuantity}, paga ${promo.payQuantity}`;
    default:
      return "";
  }
};

export const AdminPromocionesScreen = () => {
  const [showForm, setShowForm] = useState(false);
  const { data: promociones, isLoading, error } = usePromotionList();
  const { data: productos } = useProductList();
  const createMutation = useCreatePromotion();
  const deleteMutation = useDeletePromotion();
  const activateMutation = useActivatePromotion();
  const deactivateMutation = useDeactivatePromotion();

  const handleCreate = (data: PromotionCreateRequest) => {
    createMutation.mutate(data, {
      onSuccess: () => setShowForm(false),
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("¿Seguro que querés eliminar esta promoción?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleActive = (promo: PromotionResponse) => {
    if (promo.active) {
      deactivateMutation.mutate(promo.id);
    } else {
      activateMutation.mutate(promo.id);
    }
  };

  if (isLoading)
    return (
      <CommonLayout>
        <div style={{ padding: "20px" }}>Cargando promociones...</div>
      </CommonLayout>
    );
  if (error)
    return (
      <CommonLayout>
        <div style={{ color: "red", padding: "20px" }}>Error: {error.message}</div>
      </CommonLayout>
    );

  return (
    <CommonLayout>
      <div style={{ padding: "20px" }}>
        <h1>Gestión de Promociones</h1>

        <button onClick={() => setShowForm(true)} style={btnBlue}>
          Nueva Promoción
        </button>

        {showForm && (
          <PromotionForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            isSubmitting={createMutation.isPending}
            error={createMutation.error}
            productos={productos || []}
          />
        )}

        <h2>Lista de Promociones</h2>
        {promociones && promociones.length > 0 ? (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "10px",
              backgroundColor: "#ffffff",
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#2c3e50", color: "white" }}>
                <th style={th}>Nombre</th>
                <th style={th}>Tipo</th>
                <th style={th}>Detalles</th>
                <th style={th}>Vigencia</th>
                <th style={th}>Estado</th>
                <th style={th}>Productos</th>
                <th style={th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {promociones.map((promo, index) => (
                <tr
                  key={promo.id}
                  style={{
                    backgroundColor: index % 2 === 0 ? "#f9f9f9" : "#ffffff",
                  }}
                >
                  <td style={td}>
                    <strong>{promo.name}</strong>
                    <div style={{ fontSize: "0.85rem", color: "#666", marginTop: "4px" }}>
                      {promo.description}
                    </div>
                  </td>
                  <td style={td}>
                    <span style={{ 
                      fontSize: "0.85rem",
                      padding: "4px 8px",
                      backgroundColor: "#3498db",
                      color: "white",
                      borderRadius: "4px",
                      display: "inline-block"
                    }}>
                      {getPromotionTypeLabel(promo.type)}
                    </span>
                  </td>
                  <td style={td}>
                    <div style={{ fontSize: "0.9rem", fontWeight: "500" }}>
                      {getPromotionDetails(promo)}
                    </div>
                    {promo.type === "BUNDLE" && promo.originalPrice > 0 && (
                      <div style={{ fontSize: "0.8rem", color: "#999", marginTop: "4px" }}>
                        Precio original: ${promo.originalPrice.toFixed(2)} 
                        <span style={{ color: "#27ae60", fontWeight: "bold", marginLeft: "8px" }}>
                          ({Math.round((1 - (promo.bundlePrice || 0) / promo.originalPrice) * 100)}% OFF)
                        </span>
                      </div>
                    )}
                  </td>
                  <td style={td}>
                    <div style={{ fontSize: "0.85rem" }}>
                      <div>{new Date(promo.startDate).toLocaleDateString()}</div>
                      <div>{new Date(promo.endDate).toLocaleDateString()}</div>
                    </div>
                  </td>
                  <td style={td}>
                    {promo.active ? (
                      <span
                        style={{
                          backgroundColor: "#27ae60",
                          color: "white",
                          padding: "4px 12px",
                          borderRadius: "12px",
                          fontSize: "0.85rem",
                        }}
                      >
                        Activa
                      </span>
                    ) : (
                      <span
                        style={{
                          backgroundColor: "#95a5a6",
                          color: "white",
                          padding: "4px 12px",
                          borderRadius: "12px",
                          fontSize: "0.85rem",
                        }}
                      >
                        Inactiva
                      </span>
                    )}
                  </td>
                  <td style={td}>
                    <details>
                      <summary style={{ cursor: "pointer", color: "#3498db" }}>
                        Ver ({promo.items.length})
                      </summary>
                      <ul style={{ margin: "5px 0", paddingLeft: "20px", fontSize: "0.85rem" }}>
                        {promo.items.map((item) => (
                          <li key={item.id}>
                            {item.productName} - ${item.originalPrice.toFixed(2)}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </td>
                  <td style={td}>
                    <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                      <button
                        onClick={() => handleToggleActive(promo)}
                        style={{
                          ...btnBase,
                          backgroundColor: promo.active ? "#f39c12" : "#27ae60",
                          color: "white",
                          padding: "6px 12px",
                          fontSize: "0.85rem",
                        }}
                      >
                        {promo.active ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        onClick={() => handleDelete(promo.id)}
                        style={{
                          ...btnBase,
                          backgroundColor: "#dc3545",
                          color: "white",
                          padding: "6px 12px",
                          fontSize: "0.85rem",
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ marginTop: "20px" }}>No hay promociones creadas aún.</p>
        )}
      </div>
    </CommonLayout>
  );
};

// ==== Estilos ====
const btnBase = {
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "500" as const,
};

const btnBlue = {
  ...btnBase,
  backgroundColor: "#3498db",
  color: "white",
  padding: "10px 20px",
  marginBottom: "20px",
  fontSize: "14px",
};

const th = {
  padding: "12px",
  border: "1px solid #ddd",
  textAlign: "left" as const,
};

const td = {
  padding: "12px",
  border: "1px solid #ddd",
  color: "#333",
};

const input = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "4px",
  border: "1px solid #ddd",
  fontSize: "14px",
  boxSizing: "border-box" as const,
};

// ==== Formulario de creación ====
const PromotionForm = ({
  onSubmit,
  onCancel,
  isSubmitting,
  error,
  productos,
}: {
  onSubmit: (data: PromotionCreateRequest) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  error: Error | null;
  productos: Product[];
}) => {
  const [formData, setFormData] = useState<PromotionCreateRequest>({
    name: "",
    description: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    type: "BUNDLE",
    items: [],
  });

  const handleCheckboxChange = (productId: number) => {
    setFormData((prev) => {
      const exists = prev.items.some((item) => item.productId === productId);
      const items = exists
        ? prev.items.filter((item) => item.productId !== productId)
        : [...prev.items, { productId }];
      return { ...prev, items };
    });
  };

  const handleDayToggle = (day: DayOfWeek) => {
    setFormData((prev) => {
      const days = prev.applicableDays || [];
      const newDays = days.includes(day)
        ? days.filter((d) => d !== day)
        : [...days, day];
      return { ...prev, applicableDays: newDays };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.items.length === 0) {
      alert("Debes seleccionar al menos un producto");
      return;
    }
    onSubmit(formData);
  };

  const selectedProducts = productos.filter((p) =>
    formData.items.some((item) => item.productId === p.id)
  );
  const totalOriginalPrice = selectedProducts.reduce((sum, p) => sum + p.price, 0);

  const daysOfWeek: DayOfWeek[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  const dayLabels: Record<DayOfWeek, string> = {
    MONDAY: "Lunes",
    TUESDAY: "Martes",
    WEDNESDAY: "Miércoles",
    THURSDAY: "Jueves",
    FRIDAY: "Viernes",
    SATURDAY: "Sábado",
    SUNDAY: "Domingo",
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #ddd",
        padding: "20px",
        borderRadius: "4px",
        backgroundColor: "#2E3C50",
        color: "white",
        marginBottom: "20px",
        maxWidth: "900px",
      }}
    >
      <h3 style={{ marginTop: 0 }}>Crear nueva promoción</h3>
      {error && <p style={{ color: "#ff6b6b" }}>Error: {error.message}</p>}

      <input
        type="text"
        placeholder="Nombre de la promoción"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
        style={input}
      />
      <textarea
        placeholder="Descripción"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        required
        style={{ ...input, minHeight: "60px", resize: "vertical" as const }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "15px" }}>
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "500" }}>
            Fecha inicio
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
            style={input}
          />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "500" }}>
            Fecha fin
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            required
            style={input}
          />
        </div>
      </div>

      {/* Selector de tipo de promoción */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
          Tipo de Promoción
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as PromotionType })}
          style={{ ...input, marginBottom: "5px" }}
        >
          <option value="BUNDLE">Combo con precio fijo</option>
          <option value="PERCENTAGE_DISCOUNT">Descuento porcentual</option>
          <option value="AMOUNT_DISCOUNT">Descuento por monto mínimo</option>
          <option value="BUY_X_GET_Y_FREE">Compra X lleva Y gratis</option>
          <option value="BUY_X_PAY_Y">Compra X paga Y (NxM)</option>
        </select>
      </div>

      {/* Campos específicos según el tipo */}
      {formData.type === "BUNDLE" && (
        <div style={{ backgroundColor: "#34495e", padding: "15px", borderRadius: "8px", marginBottom: "15px" }}>
          <h4 style={{ margin: "0 0 10px 0" }}>Configuración de Combo</h4>
          {selectedProducts.length > 0 && (
            <p style={{ margin: "0 0 8px 0", fontSize: "0.9rem" }}>
              Precio original total: <strong>${totalOriginalPrice.toFixed(2)}</strong>
            </p>
          )}
          <label style={{ display: "block", marginBottom: "5px" }}>Precio del combo</label>
          <input
            type="number"
            placeholder="Precio del combo"
            value={formData.bundlePrice || ""}
            onChange={(e) => setFormData({ ...formData, bundlePrice: parseFloat(e.target.value) })}
            required
            min="0"
            step="0.01"
            style={input}
          />
          {formData.bundlePrice && formData.bundlePrice > 0 && totalOriginalPrice > 0 && (
            <p style={{ margin: "5px 0 0 0", color: "#27ae60", fontWeight: "500" }}>
              Descuento: {Math.round((1 - formData.bundlePrice / totalOriginalPrice) * 100)}% OFF
            </p>
          )}
        </div>
      )}

      {formData.type === "PERCENTAGE_DISCOUNT" && (
        <div style={{ backgroundColor: "#34495e", padding: "15px", borderRadius: "8px", marginBottom: "15px" }}>
          <h4 style={{ margin: "0 0 10px 0" }}>Configuración de Descuento Porcentual</h4>
          <label style={{ display: "block", marginBottom: "5px" }}>Porcentaje de descuento (%)</label>
          <input
            type="number"
            placeholder="Ej: 20 para 20%"
            value={formData.discountPercentage || ""}
            onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) })}
            required
            min="0"
            max="100"
            step="0.01"
            style={input}
          />
          <label style={{ display: "block", marginTop: "10px", marginBottom: "8px", fontWeight: "500" }}>
            Días aplicables (opcional - si no seleccionas ninguno, aplica todos los días)
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "8px" }}>
            {daysOfWeek.map((day) => (
              <label
                key={day}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  padding: "6px",
                  backgroundColor: (formData.applicableDays || []).includes(day) ? "#3498db" : "#2c3e50",
                  borderRadius: "4px",
                  fontSize: "0.85rem",
                }}
              >
                <input
                  type="checkbox"
                  checked={(formData.applicableDays || []).includes(day)}
                  onChange={() => handleDayToggle(day)}
                />
                {dayLabels[day]}
              </label>
            ))}
          </div>
        </div>
      )}

      {formData.type === "AMOUNT_DISCOUNT" && (
        <div style={{ backgroundColor: "#34495e", padding: "15px", borderRadius: "8px", marginBottom: "15px" }}>
          <h4 style={{ margin: "0 0 10px 0" }}>Configuración de Descuento por Monto</h4>
          <label style={{ display: "block", marginBottom: "5px" }}>Monto mínimo de compra ($)</label>
          <input
            type="number"
            placeholder="Ej: 30000"
            value={formData.minimumPurchaseAmount || ""}
            onChange={(e) => setFormData({ ...formData, minimumPurchaseAmount: parseFloat(e.target.value) })}
            required
            min="0"
            step="0.01"
            style={input}
          />
          <label style={{ display: "block", marginBottom: "5px", marginTop: "10px" }}>Descuento a aplicar ($)</label>
          <input
            type="number"
            placeholder="Ej: 5000"
            value={formData.discountAmount || ""}
            onChange={(e) => setFormData({ ...formData, discountAmount: parseFloat(e.target.value) })}
            required
            min="0"
            step="0.01"
            style={input}
          />
        </div>
      )}

      {formData.type === "BUY_X_GET_Y_FREE" && (
        <div style={{ backgroundColor: "#34495e", padding: "15px", borderRadius: "8px", marginBottom: "15px" }}>
          <h4 style={{ margin: "0 0 10px 0" }}>Configuración Compra X lleva Y Gratis</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "5px" }}>Cantidad a comprar</label>
              <input
                type="number"
                placeholder="Ej: 1"
                value={formData.buyQuantity || ""}
                onChange={(e) => setFormData({ ...formData, buyQuantity: parseInt(e.target.value) })}
                required
                min="1"
                style={input}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px" }}>Cantidad gratis</label>
              <input
                type="number"
                placeholder="Ej: 1"
                value={formData.freeQuantity || ""}
                onChange={(e) => setFormData({ ...formData, freeQuantity: parseInt(e.target.value) })}
                required
                min="1"
                style={input}
              />
            </div>
          </div>
          <p style={{ margin: "10px 0 0 0", fontSize: "0.9rem", color: "#bdc3c7" }}>
            Ejemplo: Compra {formData.buyQuantity || "X"}, lleva {formData.freeQuantity || "Y"} gratis
          </p>
        </div>
      )}

      {formData.type === "BUY_X_PAY_Y" && (
        <div style={{ backgroundColor: "#34495e", padding: "15px", borderRadius: "8px", marginBottom: "15px" }}>
          <h4 style={{ margin: "0 0 10px 0" }}>Configuración Compra X paga Y</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "5px" }}>Cantidad a llevar</label>
              <input
                type="number"
                placeholder="Ej: 3"
                value={formData.buyQuantity || ""}
                onChange={(e) => setFormData({ ...formData, buyQuantity: parseInt(e.target.value) })}
                required
                min="2"
                style={input}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px" }}>Cantidad a pagar</label>
              <input
                type="number"
                placeholder="Ej: 2"
                value={formData.payQuantity || ""}
                onChange={(e) => setFormData({ ...formData, payQuantity: parseInt(e.target.value) })}
                required
                min="1"
                style={input}
              />
            </div>
          </div>
          <p style={{ margin: "10px 0 0 0", fontSize: "0.9rem", color: "#bdc3c7" }}>
            Ejemplo: Lleva {formData.buyQuantity || "X"}, paga {formData.payQuantity || "Y"} (como {formData.buyQuantity || 3}x{formData.payQuantity || 2})
          </p>
        </div>
      )}

      {/* Selector de productos */}
      <label style={{ display: "block", marginTop: "15px", marginBottom: "10px", fontWeight: "500" }}>
        <strong>Productos aplicables:</strong>
      </label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "10px",
          marginBottom: "15px",
          maxHeight: "250px",
          overflowY: "auto",
          padding: "10px",
          backgroundColor: "white",
          borderRadius: "4px",
          border: "1px solid #ddd",
        }}
      >
        {productos.map((prod) => (
          <label
            key={prod.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px",
              backgroundColor: formData.items.some((item) => item.productId === prod.id)
                ? "#e3f2fd"
                : "transparent",
              borderRadius: "4px",
              cursor: "pointer",
              color: "#333",
            }}
          >
            <input
              type="checkbox"
              checked={formData.items.some((item) => item.productId === prod.id)}
              onChange={() => handleCheckboxChange(prod.id)}
            />
            <span style={{ fontSize: "14px" }}>
              {prod.name} - ${prod.price.toFixed(2)}
            </span>
          </label>
        ))}
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            ...btnBase,
            backgroundColor: "#27ae60",
            color: "white",
            padding: "10px 20px",
            opacity: isSubmitting ? 0.6 : 1,
          }}
        >
          {isSubmitting ? "Creando..." : "Crear Promoción"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          style={{
            ...btnBase,
            backgroundColor: "#95a5a6",
            color: "white",
            padding: "10px 20px",
          }}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};
