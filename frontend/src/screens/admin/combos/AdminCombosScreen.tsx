import { useState } from "react";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import {
  useComboList,
  useCreateCombo,
  useDeleteCombo,
  useProductList,
} from "@/services/AdminServices";
import type {
  ComboCreateRequest,
  Product,
  Combo,
} from "@/services/AdminServices";

export const AdminCombosScreen = () => {
  const [showForm, setShowForm] = useState(false);
  const { data: combos, isLoading, error } = useComboList();
  const { data: productos } = useProductList();
  const createMutation = useCreateCombo();
  const deleteMutation = useDeleteCombo();

  const handleCreate = (data: ComboCreateRequest) => {
    createMutation.mutate(data, {
      onSuccess: () => setShowForm(false),
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("¿Seguro que querés eliminar este combo?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading)
    return (
      <CommonLayout>
        <div>Cargando combos...</div>
      </CommonLayout>
    );
  if (error)
    return (
      <CommonLayout>
        <div style={{ color: "red" }}>Error: {error.message}</div>
      </CommonLayout>
    );

  return (
    <CommonLayout>
      <div style={{ padding: "20px" }}>
        <h1>Gestión de Combos</h1>

        <button onClick={() => setShowForm(true)} style={btnBlue}>
          Nuevo Combo
        </button>

        {showForm && (
          <ComboForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            isSubmitting={createMutation.isPending}
            error={createMutation.error}
            productos={productos || []}
          />
        )}

        <h2>Lista de Combos</h2>
        {combos && combos.length > 0 ? (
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
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Nombre</th>
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Descripción</th>
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Precio</th>
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Descuento</th>
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Productos</th>
              <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "center" }}>Acciones</th>
            </tr>
          </thead>
        
          <tbody>
            {combos.map((c: Combo, index) => (
              <tr
                key={c.id}
                style={{
                  backgroundColor: index % 2 === 0 ? "#f9f9f9" : "#ffffff",
                  color: "#333",
                }}
              >
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{c.name}</td>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{c.description}</td>
                <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                  ${c.price}
                </td>
                <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      placeholder="0.10"
                      style={{
                        width: "70px",
                        textAlign: "center",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                      onChange={(e) => setDiscount(parseFloat(e.target.value))}
                    />
                    <button
                      onClick={() => handleUpdateDiscount()}
                      disabled={isUpdating}
                      style={{
                        backgroundColor: "#28a745",
                        color: "white",
                        border: "none",
                        borderRadius: "3px",
                        padding: "5px 10px",
                        cursor: "pointer",
                      }}
                    >
                      {isUpdating ? "..." : "Actualizar"}
                    </button>
                  </div>
                </td>
                <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                  {c.productos?.map((p) => p.name).join(", ") || "—"}
                </td>
                <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                  <button
                    onClick={() => handleDelete(c.id)}
                    style={{
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      padding: "5px 10px",
                      cursor: "pointer",
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        ) : (
          <p>No hay combos registrados.</p>
        )}
      </div>
    </CommonLayout>
  );
};

const ComboRow = ({
  combo,
  onDelete,
}: {
  combo: Combo;
  onDelete: (id: number) => void;
}) => {
  const [discount, setDiscount] = useState<number | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateDiscount = async () => {
    if (discount === null || isNaN(discount)) return alert("Ingrese un valor válido");
    if (discount < 0 || discount > 1)
      return alert("El descuento debe estar entre 0 y 1 (por ejemplo, 0.15 = 15%)");

    setIsUpdating(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/combos/${combo.id}/descuento?discount=${discount}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );
      if (!res.ok) throw new Error("Error al actualizar descuento");
      alert("Descuento actualizado correctamente");
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <tr>
      <td style={td}>{combo.name}</td>
      <td style={td}>{combo.description}</td>
      <td style={td}>${combo.price}</td>
      <td style={td}>
        <div style={{ display: "flex", justifyContent: "center", gap: "5px" }}>
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            placeholder="0.10"
            style={{ width: "70px", textAlign: "center" }}
            onChange={(e) => setDiscount(parseFloat(e.target.value))}
          />
          <button
            onClick={handleUpdateDiscount}
            disabled={isUpdating}
            style={btnGreen}
          >
            {isUpdating ? "..." : "Actualizar"}
          </button>
        </div>
      </td>
      <td style={td}>
        {combo.productos?.map((p) => p.name).join(", ") || "—"}
      </td>
      <td style={td}>
        <button onClick={() => onDelete(combo.id)} style={btnRed}>
          Eliminar
        </button>
      </td>
    </tr>
  );
};

// ===== estilos =====
const th: React.CSSProperties = { border: "1px solid #ddd", padding: "10px" };
const td: React.CSSProperties = {
  border: "1px solid #ddd",
  padding: "10px",
  textAlign: "center",
};
const btnBlue: React.CSSProperties = {
  marginBottom: "20px",
  padding: "10px 20px",
  backgroundColor: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "4px",
};
const btnRed: React.CSSProperties = {
  backgroundColor: "#dc3545",
  color: "white",
  border: "none",
  borderRadius: "3px",
  padding: "5px 10px",
};
const btnGreen: React.CSSProperties = {
  backgroundColor: "#28a745",
  color: "white",
  border: "none",
  borderRadius: "3px",
  padding: "5px 8px",
};

// ===== formulario =====
const ComboForm = ({
  onSubmit,
  onCancel,
  isSubmitting,
  error,
  productos,
}: {
  onSubmit: (data: ComboCreateRequest) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  error: Error | null;
  productos: Product[];
}) => {
  const [formData, setFormData] = useState<ComboCreateRequest>({
    name: "",
    description: "",
    price: 0,
    productosIds: [],
  });

  const handleCheckboxChange = (id: number) => {
    setFormData((prev) => {
      const selected = prev.productosIds.includes(id)
        ? prev.productosIds.filter((x) => x !== id)
        : [...prev.productosIds, id];
      return { ...prev, productosIds: selected };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #ddd",
        padding: "20px",
        borderRadius: "4px",
        backgroundColor: "#f8f9fa",
        marginBottom: "20px",
        maxWidth: "500px",
      }}
    >
      <h3>Crear nuevo combo</h3>
      {error && <p style={{ color: "red" }}>Error: {error.message}</p>}

      <input
        type="text"
        placeholder="Nombre"
        value={formData.name}
        onChange={(e) =>
          setFormData({ ...formData, name: e.target.value })
        }
        required
        style={input}
      />
      <input
        type="text"
        placeholder="Descripción"
        value={formData.description}
        onChange={(e) =>
          setFormData({ ...formData, description: e.target.value })
        }
        required
        style={input}
      />
      <input
        type="number"
        placeholder="Precio base"
        value={formData.price}
        onChange={(e) =>
          setFormData({ ...formData, price: parseFloat(e.target.value) })
        }
        required
        min="0"
        style={input}
      />

      <label><strong>Seleccionar productos:</strong></label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "5px",
          maxHeight: "150px",
          overflowY: "auto",
          border: "1px solid #ccc",
          padding: "5px",
          borderRadius: "4px",
          backgroundColor: "white",
          marginBottom: "10px",
        }}
      >
        {productos.map((p) => (
          <label key={p.id}>
            <input
              type="checkbox"
              checked={formData.productosIds.includes(p.id)}
              onChange={() => handleCheckboxChange(p.id)}
            />
            {" "}{p.name}
          </label>
        ))}
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            ...btnBlue,
            cursor: isSubmitting ? "not-allowed" : "pointer",
          }}
        >
          {isSubmitting ? "Guardando..." : "Crear"}
        </button>
        <button type="button" onClick={onCancel} style={btnRed}>
          Cancelar
        </button>
      </div>
    </form>
  );
};

const input: React.CSSProperties = {
  display: "block",
  marginBottom: "10px",
  padding: "8px",
  width: "100%",
  border: "1px solid #ccc",
  borderRadius: "4px",
};
