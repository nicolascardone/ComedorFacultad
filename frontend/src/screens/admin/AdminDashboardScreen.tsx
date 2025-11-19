import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useLocation } from "wouter";

export const AdminDashboardScreen = () => {
  const [, setLocation] = useLocation();

  const cards = [
    { title: "Ingredientes", description: "Gestionar ingredientes", path: "/admin/ingredientes" },
    { title: "Productos", description: "Administrar productos", path: "/admin/productos" },
    { title: "Combos", description: "Crear y editar combos", path: "/admin/combos" },
    { title: "Promociones", description: "Gestionar promociones y descuentos", path: "/admin/promociones" },
    { title: "Personal de Cocina", description: "Gestionar personal", path: "/admin/personal-cocina" },
  ];

  return (
    <CommonLayout>
      <div style={{ padding: 20, textAlign: "center" }}>
        <h1>Panel de Administración</h1>
        <p>Seleccioná una sección para administrar</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
            marginTop: "30px",
          }}
        >
          {cards.map((card) => (
            <div
              key={card.title}
              onClick={() => setLocation(card.path)}
              style={{
                padding: "20px",
                borderRadius: "10px",
                backgroundColor: "#2c3e50",
                color: "white",
                cursor: "pointer",
                transition: "0.3s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "#34495e";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "#2c3e50";
              }}
            >
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </CommonLayout>
  );
};
