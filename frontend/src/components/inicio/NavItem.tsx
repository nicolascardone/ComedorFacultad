export type NavItem = {
    id: number;
    nombre: string;
    path: string;
}

export const navItems= {
    comun: [
        {
        id: 1,
        nombre: "Inicio",
        path: "/inicio",
    }
    ],

    estudiante:[
    {
        id: 1,
        nombre: "Inicio",
        path: "/inicio",
    },

    {
        id: 2,
        nombre: "Registro",
        path: "/signup",
    },
    ],

    registro:[
        {
            id: 1,
            nombre: "Inicio",
            path: "/inicio",
        },
    
        {
            id: 2,
            nombre: "Ingreso",
            path: "/login-estudiante",
        },
    ]
};