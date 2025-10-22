import { CommonLayout } from "@/components/CommonLayout/CommonLayout";

export const EstudianteScreen = () => {
  return (
    <CommonLayout>
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h1>Menú del Comedor Universitario</h1>
        <p>¡Bienvenido! Aquí puedes ver el menú disponible para hoy</p>
        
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
            <h3>Menú del Día</h3>
            <p>Ver todos los platos disponibles para hoy</p>
          </div>
          
          <div style={{ 
            padding: "20px", 
            border: "1px solid #ddd", 
            borderRadius: "8px",
            backgroundColor: "#2c3e50"
          }}>
            <h3>Combos Especiales</h3>
            <p>Descubre nuestros combos con descuentos</p>
          </div>
          
          
        </div>
      </div>
    </CommonLayout>
  );
};