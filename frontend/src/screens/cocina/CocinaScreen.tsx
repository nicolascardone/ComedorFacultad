import { CommonLayout } from "@/components/CommonLayout/CommonLayout";

export const CocinaScreen = () => {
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
          <div style={{ 
            padding: "20px", 
            border: "1px solid #ddd", 
            borderRadius: "8px",
            backgroundColor: "#2c3e50"
          }}>
            <h3>Control de Stock</h3>
            <p>Monitorear el stock de ingredientes</p>
          </div>
          
          <div style={{ 
            padding: "20px", 
            border: "1px solid #ddd", 
            borderRadius: "8px",
            backgroundColor: "#2c3e50"
          }}>
            <h3>Menú del Día</h3>
            <p>Ver los productos disponibles para hoy</p>
          </div>
          
          <div style={{ 
            padding: "20px", 
            border: "1px solid #ddd", 
            borderRadius: "8px",
            backgroundColor: "#2c3e50"
          }}>
            <h3>Alertas</h3>
            <p>Ver alertas de stock bajo y otros avisos</p>
          </div>
        </div>
      </div>
    </CommonLayout>
  );
};