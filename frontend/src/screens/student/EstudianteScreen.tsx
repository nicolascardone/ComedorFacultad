import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useLocation } from "wouter";
import { BiSolidDish } from 'react-icons/bi';
import { MdFastfood } from 'react-icons/md';
export const EstudianteScreen = () => {
  const [, setLocation] = useLocation();

  const handleMenuClick = () => {
    setLocation("/estudiante/menu-del-dia");
  };

  const handleCombosClick = () => {
    setLocation("/estudiante/combos-especiales");
  };
  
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
          <div
            style={{
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              backgroundColor: "#3498db",
              color: "white",
              cursor: "pointer",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px"
            }}
            onClick={handleMenuClick}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(52, 152, 219, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <BiSolidDish style={{ fontSize: "2rem" }} />
            <h3 style={{ margin: "0", fontSize: "1.3rem" }}>Menú del Día</h3>
            <p style={{ margin: "0", opacity: "0.9" }}>Ver todos los platos disponibles para hoy</p>
          </div>

          <div style={{
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            backgroundColor: "#e67e22",
            color: "white",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px"
          }}
            onClick={handleCombosClick}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(52, 152, 219, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}>
            <MdFastfood style={{ fontSize: "2rem" }} />
            <h3 style={{ margin: "0", fontSize: "1.3rem" }}>Combos Especiales</h3>
            <p style={{ margin: "0", opacity: "0.9" }}>Descubre nuestros combos con descuentos</p>
          </div>
        </div>
      </div>
    </CommonLayout>
  );
};