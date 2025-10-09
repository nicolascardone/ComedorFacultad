import { Login } from "@/components/Login/Login";
import { useLogin } from "@/services/UserServices";

type Props = {
  switchToStudent: () => void;
};

export const LoginCocinero = ({ switchToStudent }: Props) => {
  const { mutate, error } = useLogin();

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Cocinero</h1>
      <Login onSubmit={mutate} submitError={error} />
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
