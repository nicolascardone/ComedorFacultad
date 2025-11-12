import { useState } from "react";
import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";
import { useLocation } from "wouter";
import styles from "./LoginEstudiante.module.css";

type Props = {
  switchToCook: () => void;
};

export const LoginEstudiante = ({ switchToCook }: Props) => {
  const { mutateAsync, error } = useLogin();
  const [, setLocation] = useLocation();
  const [pending, setPending] = useState(false);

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
      setPending(true);
      try {
        const loginData = {
          ...value,
          expectedRole: "USER", // o "STUDENT", según tu backend
        };
        await mutateAsync(loginData);
        // setLocation("/");
      } finally {
        setPending(false);
      }
    },
  });

  return (
    <div className={styles.loginBox}>
      <div className={styles.tituloFranja}>Estudiante</div>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username">
            {(field) => <field.TextField label="Username" />}
          </formData.AppField>
          <formData.AppField name="password">
            {(field) => <field.PasswordField label="Password" />}
          </formData.AppField>



        </formData.FormContainer>
      </formData.AppForm>


      <div className={styles.buttonContainer}>
        <button
          className={styles.botonCocinero}
          onClick={switchToCook}
          type="button"
          disabled={pending}
        >
          Soy cocinero
        </button>
        <button
          className={styles.botonPassword}
          onClick={() => setLocation("/forgot-password")}
          type="button"
          disabled={pending}
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </div>
  );
};
