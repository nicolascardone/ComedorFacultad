import { useState } from "react";
import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useAppForm } from "@/config/use-app-form";
import { SignupRequestSchema } from "@/models/Login";
import { useSignup } from "@/services/UserServices";

export const SignupScreen = () => {
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const { mutate, error, isPending } = useSignup();

  const formData = useAppForm({
    defaultValues: {
      username: "",
      password: "",
      name: "",
      surname: "",
      email: "",
      age: 0,
      gender: "",
      address: "",
      role: "USER",
    },
    validators: {
      onSubmit: SignupRequestSchema,
    },
    onSubmit: async ({ value }) => {
      const backendData = {
        username: value.username,
        password: value.password,
        nombre: value.name,
        apellido: value.surname,
        email: value.email,
        edad: value.age,
        genero: value.gender,
        domicilio: value.address,
        role: value.role,
      };
      
      mutate(backendData, {
        onSuccess: (data) => {
          console.log("Registration successful:", data);
          setRegistrationSuccess(true);
        },
        onError: (error) => {
          console.error("Registration failed:", error);
          setRegistrationSuccess(false);
        }
      });
    },
  });
  if (registrationSuccess) {
    return (
      <CommonLayout>
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <h1>¡Registro Exitoso! 📧</h1>
          <p>Tu cuenta ha sido creada exitosamente.</p>
          <p><strong>Revisa tu email para verificar tu cuenta antes de iniciar sesión.</strong></p>
          <p>Si no encuentras el email, revisa tu carpeta de spam.</p>
          <button 
            onClick={() => setRegistrationSuccess(false)}
            style={{ marginTop: '10px', padding: '10px 20px' }}
          >
            Registrar otro usuario
          </button>
        </div>
      </CommonLayout>
    );
  }

  return (
    <CommonLayout>
      <h1>Sign Up</h1>
      <formData.AppForm>
        <formData.FormContainer extraError={error}>
          <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
          <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
          <formData.AppField name="name" children={(field) => <field.TextField label="Nombre" />} />
          <formData.AppField name="surname" children={(field) => <field.TextField label="Apellido" />} />
          <formData.AppField name="email" children={(field) => <field.TextField label="Email" />} />
          <formData.AppField name="age" children={(field) => <field.NumberField label="Edad" />} />
          <formData.AppField name="gender" children={(field) => <field.SelectField label="Género" options={[{ label: "Masculino", value: "male" }, { label: "Femenino", value: "female" }, { label: "Otro", value: "other" }]} />} />
          <formData.AppField name="address" children={(field) => <field.TextField label="Domicilio" />} />
          <formData.AppField
            name="role"
            children={(field) => (
              <label>
                <input
                  type="checkbox"
                  checked={field.state.value === "ADMIN"}
                  onChange={() => field.handleChange(field.state.value === "ADMIN" ? "USER" : "ADMIN")}
                />
                Admin
              </label>
            )}
          />
          
          <button type="submit" disabled={isPending}>
            {isPending ? "Registrando..." : "Registrarse"}
          </button>
        </formData.FormContainer>
      </formData.AppForm>
    </CommonLayout>
  );
};
