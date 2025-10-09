
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { LoginCocinero } from "@/components/Login/LoginCocinero";
import { LoginEstudiante } from "@/components/Login/LoginEstudiante";
import { useState } from "react";

export const LoginScreen = () => {
  const [role, setRole] = useState<"estudiante" | "cocinero">("estudiante");
  return (
    <CommonLayout>
      {role === "estudiante" ? (
        <LoginEstudiante switchToCook={() => setRole("cocinero")} />
      ) : (
        <LoginCocinero switchToStudent={() => setRole("estudiante")} />
      )}
      

    </CommonLayout>
  );
};

