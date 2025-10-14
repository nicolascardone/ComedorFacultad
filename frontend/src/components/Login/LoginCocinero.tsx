import { useState } from "react";
import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";

type Props = {
  switchToStudent: () => void;
};

export const LoginCocinero = ({ switchToStudent }: Props) => {
  const { mutate, error } = useLogin();
  const [isAdmin, setIsAdmin] = useState(false);

  const formData = useAppForm({
    defaultValues: {
      username: "",
      password: "",
      expectedRole: "PERSONAL_COCINA",
    },
    validators: {
      onChange: LoginRequestSchema,
    },
    onSubmit: async ({ value }) => {
      const loginData = {
        ...value,
        expectedRole: isAdmin ? "ADMIN" : "PERSONAL_COCINA"
      };
      mutate(loginData);
    },
  });

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Cocina</h1>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
          <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
          
          <div style={{ margin: "15px 0", textAlign: "left" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                style={{ cursor: "pointer" }}
              />
              <span>Soy Administrador</span>
            </label>
            <div style={{ fontSize: "0.85em", color: "#666", marginTop: "4px" }}>
              {isAdmin ? "Acceso como Administrador" : "Acceso como Personal de Cocina"}
            </div>
          </div>
        </formData.FormContainer>
      </formData.AppForm>
      
      <button
        onClick={switchToStudent}
        style={{
          marginTop: "15px",
          backgroundColor: "#007bff",
          color: "white",
          padding: "10px 20px",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        Soy estudiante
      </button>
    </div>
  );
};
