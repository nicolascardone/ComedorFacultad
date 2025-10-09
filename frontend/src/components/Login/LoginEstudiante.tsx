import { Login } from "@/components/Login/Login";
import { useLogin } from "@/services/UserServices";
import "./LoginEstudiante.css";

type Props = {
  switchToCook: () => void;
};

export const LoginEstudiante = ({ switchToCook }: Props) => {
  const { mutate, error } = useLogin();

  return (
    <div className="login-box">
      <div className="titulo-franja">Estudiante</div>
      <Login onSubmit={mutate} submitError={error} />
      <button className="boton-cocinero" onClick={switchToCook}>
        Soy cocinero
      </button>
    </div>
  );
};
