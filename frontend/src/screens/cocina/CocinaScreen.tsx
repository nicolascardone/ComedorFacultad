import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useLocation } from "wouter";

export const CocinaScreen = () => {
  const [, setLocation] = useLocation();
  return (
    <CommonLayout>
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h1>Dashboard de Cocina</h1>
        <p>Bienvenido al panel de control de la cocina</p>
        
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", 
          gap: "20px", 
          marginTop: "30px" 
        }}>
                    <div 
            style={{ 
              padding: "20px", 
              border: "1px solid #ddd", 
              borderRadius: "8px",
              backgroundColor: "#2c3e50",
              color: "white",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onClick={() => setLocation("/cocina/control-stock")}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
              e.currentTarget.style.backgroundColor = "#34495e";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.backgroundColor = "#2c3e50";
            }}
          >
            <h3 style={{ color: "white", margin: "0 0 10px 0" }}>Control de Stock</h3>
            <p style={{ color: "#ecf0f1", margin: "0" }}>Monitorear el stock de alimentos</p>
          </div>
          
          <div 
            style={{ 
              padding: "20px", 
              border: "1px solid #ddd", 
              borderRadius: "8px",
              backgroundColor: "#2c3e50",
              cursor: "pointer",
              transition: "all 0.3s ease",
              color: "white"
            }}
            onClick={() => setLocation("/cocina/menu-del-dia")}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
              e.currentTarget.style.backgroundColor = "#34495e";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.backgroundColor = "#2c3e50";
            }}
          >
            <h3 style={{ color: "white", margin: "0 0 10px 0" }}>Menú del Día</h3>
            <p style={{ color: "#ecf0f1", margin: "0" }}>Ver los productos disponibles para hoy</p>
          </div>
          
          <div style={{ 
            padding: "20px", 
            border: "1px solid #ddd", 
            borderRadius: "8px",
            backgroundColor: "#2c3e50",
            color: "white",
            cursor: "pointer",
            transition: "all 0.3s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
            e.currentTarget.style.backgroundColor = "#34495e";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
            e.currentTarget.style.backgroundColor = "#2c3e50";
          }}
          >
            <h3 style={{ color: "white", margin: "0 0 10px 0" }}>Alertas</h3>
            <p style={{ color: "#ecf0f1", margin: "0" }}>Ver alertas de stock bajo y otros avisos</p>
          </div>
        </div>
      </div>
    </CommonLayout>
  );
};