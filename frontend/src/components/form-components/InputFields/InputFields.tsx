import { useId } from "react";

import { ErrorContainer } from "@/components/form-components/ErrorContainer/ErrorContainer";
import { useFieldContext } from "@/config/form-context";

import styles from "./InputFields.module.css";

export const TextField = ({ label }: { label: string }) => {
  return <FieldWithType type="text" label={label} />;
};

export const PasswordField = ({ label }: { label: string }) => {
  return <FieldWithType type="password" label={label} />;
};

export const NumberField = ({ label }: { label: string }) => {
  return <FieldWithType type="number" label={label} />;
}

export const SelectField = ({ label, options }: { label: string; options: { label: string; value: string }[] }) => {
  return <FieldWithType type="select" label={label} options={options} />;
}

const FieldWithType = ({ label, type, options }: { label: string; type: string; options?: { label: string; value: string }[] }) => {
  const id = useId();
  const field = useFieldContext<any>(); 
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (type === "number") {
      const numValue = parseInt(e.target.value) || 0;
      field.handleChange(numValue);
    } else if (type === "select") {
      const selectedOption = options?.find((option) => option.value === e.target.value || option.label === e.target.value);
      if (selectedOption) {
        field.handleChange(selectedOption.value);
      } else {
        field.handleChange("");
      }
    } else {
      field.handleChange(e.target.value);
    }
  };

  if (type === "select") {
    return (
      <>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <div className={styles.dataContainer}>
          <select
            id={id}
            name={field.name}
            value={field.state.value}
            className={styles.input}
            onBlur={field.handleBlur}
            onChange={handleChange}
          >
            <option value="">Selecciona una opción</option>
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ErrorContainer errors={field.state.meta.errors} />
        </div>
      </>
    );
  }

  return (
    <>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.dataContainer}>
        <input
          id={id}
          name={field.name}
          value={field.state.value}
          className={styles.input}
          type={type}
          onBlur={field.handleBlur}
          onChange={handleChange}
          {...(type === "number" ? { min: 1, max: 120 } : {})}
        />
        <ErrorContainer errors={field.state.meta.errors} />
      </div>
    </>
  );
};
