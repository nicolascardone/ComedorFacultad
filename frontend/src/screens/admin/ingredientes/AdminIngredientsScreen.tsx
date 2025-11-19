
import NavBar from "@/components/CommonLayout/NavBar";
import layoutStyles from "../AdminScreen.module.css"
import navStyles from "../AdminNavbar.module.css";
import { useState } from "react";
import Sidebar from "@/components/CommonLayout/Sidebar";
import { navItems } from "@/components/inicio/NavItem";
import logo from "/public/imagenes/fiuba-logo.png";
import { AdminIngredientes } from "@/components/admin/AdminIngredientes";

export const AdminIngredientsScreen = () => {
    const[open, setOpen] = useState(false);
    const itemsNav = navItems.ingredientesAdmin;

    return(
      <div className={layoutStyles.background}>
        <NavBar
          titulo={"Comedor"}
          action= {() => setOpen(true)} 
          style={navStyles}
          logo={<img src={logo} alt="Logo" />}
          />
        <Sidebar 
        open={open} 
        closeMenu={() => setOpen(false)} 
        items={itemsNav} place={"Ingredientes"} />

        <AdminIngredientes/>
      </div>
  );
};

