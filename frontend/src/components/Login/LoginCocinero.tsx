import { useState } from "react";
import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";
import { useLocation } from "wouter";
import styles from "./LoginCocinero.module.css";

type Props = {
  switchToStudent: () => void;
};

export const LoginCocinero = ({ switchToStudent }: Props) => {
  const { mutateAsync, error } = useLogin();
  const [isAdmin, setIsAdmin] = useState(false);
  const [pending, setPending] = useState(false);
  const [, setLocation] = useLocation();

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
      setPending(true);
      try {
        const loginData = {
          ...value,
          expectedRole: isAdmin ? "ADMIN" : "PERSONAL_COCINA",
        };
        await mutateAsync(loginData);
      } finally {
        setPending(false);
      }
    },
  });

  return (
    <div className={styles.loginBox}>
      <div className={styles.tituloFranja}>Cocina</div>

      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username">
            {(field) => <field.TextField label="Username" />}
          </formData.AppField>
          <formData.AppField name="password">
            {(field) => <field.PasswordField label="Password" />}
          </formData.AppField>

          <div className={styles.checkboxContainer}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className={styles.checkbox}
              />
              <span>Soy Administrador</span>
            </label>
            <div className={styles.roleDescription}>
              {isAdmin
                ? "Acceso como Administrador"
                : "Acceso como Personal de Cocina"}
            </div>
          </div>
        </formData.FormContainer>
      </formData.AppForm>

      {/* Botones secundarios */}
      <div className={styles.buttonContainer}>
        <button
          onClick={switchToStudent}
          className={styles.botonEstudiante}
          type="button"
          disabled={pending}
        >
          Soy estudiante
        </button>
        <button
          type="button"
          className={styles.botonPassword}
          onClick={() => setLocation("/forgot-password")}
          disabled={pending}
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </div>
  );
};
