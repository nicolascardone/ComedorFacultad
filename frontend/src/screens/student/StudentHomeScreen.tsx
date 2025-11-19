
import NavBar from "@/components/CommonLayout/NavBar";
import layoutStyles from "./StudentHomeScreen.module.css"
import navStyles from "./StudentNavbar.module.css";
import { useState } from "react";
import Sidebar from "@/components/CommonLayout/Sidebar";
import { navItems } from "@/components/inicio/NavItem";
import {StudentHome} from "@/components/student/StudentHome";
import logo from "/public/imagenes/fiuba-logo.png"

export const StudentHomeScreen = () => {
    const[open, setOpen] = useState(false);
    const itemsNav = navItems.homeStudent;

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
        items={itemsNav} place={"Home"} />

        <StudentHome/>
      </div>
  );
};

