import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";
import { useLocation } from "wouter";
import styles from "./LoginEstudiante.module.css";

type Props = {
  switchToCook: () => void;
};

export const LoginEstudiante = ({ switchToCook }: Props) => {
  const { mutate, error } = useLogin();
  const [, setLocation] = useLocation();

  const formData = useAppForm({
    defaultValues: {
      username: "",
      password: "",
      expectedRole: "USER",
    },
    validators: {
      onChange: LoginRequestSchema,
    },
    onSubmit: async ({ value }) => {
      const loginData = {
        ...value,
        expectedRole: "USER"
      };
      mutate(loginData);
    },
  });

  return (
    <div className={styles.loginBox}>
      <div className={styles.tituloFranja}>Estudiante</div>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
          <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
        </formData.FormContainer>
      </formData.AppForm>
      
      {/* Botones de acción */}
      <div className={styles.buttonContainer}>
        <button className={styles.botonCocinero} onClick={switchToCook}>
          Soy cocinero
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
