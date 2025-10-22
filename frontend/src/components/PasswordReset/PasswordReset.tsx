import React, { useEffect, useState, FormEvent } from "react";
import { useLocation } from "wouter";
import "./PasswordReset.module.css";

export default function PasswordReset() {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") ?? "");
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError("Token inválido. Solicita un nuevo enlace.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      // debug: qué valor trae la variable de entorno
      const apiBase = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:8081";
      console.debug("API base:", apiBase);
      // llamada al backend (asegura /users/password/reset)
      const res = await fetch(`${apiBase.replace(/\/$/, "")}/users/password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message ?? `Error ${res.status}`);
      }

      setSuccess("Contraseña restablecida correctamente. Redirigiendo...");
      setTimeout(() => setLocation("/login"), 1400);
    } catch (err: any) {
      setError(err?.message ?? "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pr-root">
      <div className="pr-card" role="main">
        <h2 className="pr-title">Restablecer contraseña</h2>
        <p className="pr-sub">Introduce tu nueva contraseña — el token se toma de la URL.</p>

        <form onSubmit={handleSubmit} className="pr-form" noValidate>
          <label className="pr-label">
            Nueva contraseña
            <input
              className="pr-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Al menos 8 caracteres"
              minLength={8}
              required
              autoComplete="new-password"
            />
          </label>

          <label className="pr-label">
            Confirmar contraseña
            <input
              className="pr-input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repite la contraseña"
              required
              autoComplete="new-password"
            />
          </label>

          <button className="pr-button" type="submit" disabled={loading}>
            {loading ? "Enviando..." : "Restablecer contraseña"}
          </button>
        </form>

        {error && <div className="pr-error" role="alert">{error}</div>}
        {success && <div className="pr-success" role="status">{success}</div>}
        {!token && <div className="pr-note">No se encontró token en la URL. Solicita un nuevo enlace.</div>}
      </div>
    </div>
  );
}