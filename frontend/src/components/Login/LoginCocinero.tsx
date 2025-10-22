import { useState } from "react";
import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";
import { useLocation } from "wouter";
import styles from './LoginCocinero.module.css';

type Props = {
  switchToStudent: () => void;
};

export const LoginCocinero = ({ switchToStudent }: Props) => {
  const { mutate, error } = useLogin();
  const [isAdmin, setIsAdmin] = useState(false);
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
      const loginData = {
        ...value,
        expectedRole: isAdmin ? "ADMIN" : "PERSONAL_COCINA"
      };
      mutate(loginData);
    },
  });

  return (
    <div className={styles.loginBox}>
      <div className={styles.tituloFranja}>Cocina</div>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
          <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
          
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
              {isAdmin ? "Acceso como Administrador" : "Acceso como Personal de Cocina"}
            </div>
          </div>
        </formData.FormContainer>
      </formData.AppForm>
      
      {/* Botones de acción */}
      <div className={styles.buttonContainer}>
        <button
          onClick={switchToStudent}
          className={styles.botonEstudiante}
        >
          Soy estudiante
        </button>
        <button 
          className={styles.botonPassword} 
          onClick={() => setLocation("/forgot-password")}
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </div>
  );
};
