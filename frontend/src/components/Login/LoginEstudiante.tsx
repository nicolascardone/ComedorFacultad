import { useAppForm } from "@/config/use-app-form";
import { LoginRequestSchema } from "@/models/Login";
import { useLogin } from "@/services/UserServices";
import "./LoginEstudiante.css";

type Props = {
  switchToCook: () => void;
};

export const LoginEstudiante = ({ switchToCook }: Props) => {
  const { mutate, error } = useLogin();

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
    <div className="login-box">
      <div className="titulo-franja">Estudiante</div>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
          <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
        </formData.FormContainer>
      </formData.AppForm>
      <button className="boton-cocinero" onClick={switchToCook}>
        Soy cocinero
      </button>
    </div>
  );
};
