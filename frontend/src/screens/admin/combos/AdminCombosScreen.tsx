import React, { useState } from "react";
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
                <th style={th}>Nombre</th>
                <th style={th}>Descripción</th>
                <th style={th}>Precio</th>
                <th style={th}>Descuento</th>
                <th style={th}>Productos</th>
                <th style={th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {combos.map((combo) => (
                <ComboRow
                  key={combo.id}
                  combo={combo}
                  onDelete={handleDelete}
                />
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
        if (discount < 0 || discount > 100)  // ✅ Validar 0-100 ahora
            return alert("El descuento debe estar entre 0 y 100 (por ejemplo, 25 = 25%)");

        setIsUpdating(true);
        try {
            const token = localStorage.getItem("accessToken") || "";
            const decimalDiscount = discount / 100;  // ✅ Convertir a decimal 0-1
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/admin/combos/${combo.id}/descuento?discount=${decimalDiscount}`,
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
            setDiscount(null);
            window.location.reload();
        } catch (e: any) {
            alert(e.message);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <tr style={{ backgroundColor: "#ffffff" }}>
            <td style={td}>{combo.name}</td>
            <td style={td}>{combo.description}</td>
            <td style={td}>${combo.discount}</td>
            <td style={td}>
                <div style={{ marginBottom: "5px", fontSize: "0.9em", color: "#333" }}>
                    <strong>Actual: {(combo.discount * 100).toFixed(0)}%</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                    <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        placeholder="25"
                        value={discount ?? ""}
                        style={{
                            width: "70px",
                            textAlign: "center",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            padding: "4px",
                            color: "#333"
                        }}
                        onChange={(e) => setDiscount(e.target.value ? parseFloat(e.target.value) : null)}
                    />
                    <button
                        onClick={handleUpdateDiscount}
                        disabled={isUpdating}
                        style={btnGreen}
                    >
                        {isUpdating ? "..." : "Actualizar"}
                    </button>
                </div>
                <small style={{ color: "#666", fontSize: "0.8em" }}>
                    (Ingrese porcentaje: 25 = 25%)
                </small>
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
const th: React.CSSProperties = { 
  border: "1px solid #ddd", 
  padding: "12px", 
  textAlign: "left" 
};
const td: React.CSSProperties = {
  border: "1px solid #ddd",
  padding: "10px",
  textAlign: "center",
    color: "#000",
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
  borderRadius: "4px",
  padding: "10px 20px",
  marginBottom: "20px",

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
    discount: 0,
    alimentoIds: [],
  });

  const handleCheckboxChange = (id: number) => {
    setFormData((prev) => {
      const selected = prev.alimentoIds.includes(id)
        ? prev.alimentoIds.filter((x) => x !== id)
        : [...prev.alimentoIds, id];
      return { ...prev, alimentoIds: selected };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  // @ts-ignore
    return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #ddd",
        padding: "20px",
        borderRadius: "4px",
        backgroundColor: '#2E3C50', 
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
            placeholder="Descuento (ej: 25 para 25%)"
            value={formData.discount * 100}  // ✅ Mostrar como porcentaje
            onChange={(e) => {
                const percentage = parseFloat(e.target.value) || 0;
                setFormData({ ...formData, discount: percentage / 100 });
            }}
            required
            min="0"
            max="100"
            step="1"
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
          backgroundColor: '#2E3C50', 
          marginBottom: "10px",
        }}
      >
        {productos.map((p) => (
          <label key={p.id}>
            <input
              type="checkbox"
              checked={formData.alimentoIds.includes(p.id)}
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
