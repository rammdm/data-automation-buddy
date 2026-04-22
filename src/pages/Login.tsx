import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { signInWithUsername, signUpWithUsername } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [cargo, setCargo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) navigate("/", { replace: true });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error } = await signInWithUsername(username, password);
        if (error) {
          setError("Usuario o contraseña incorrectos.");
        } else {
          toast.success("Sesión iniciada");
          navigate("/", { replace: true });
        }
      } else {
        const { error } = await signUpWithUsername({
          username,
          password,
          fullName,
          cargo,
        });
        if (error) {
          setError(error.message);
        } else {
          toast.success("Usuario creado. Iniciando sesión…");
          const { error: signInErr } = await signInWithUsername(username, password);
          if (!signInErr) navigate("/", { replace: true });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4 font-sans"
      style={{
        background:
          "linear-gradient(hsl(209 100% 26% / 0.85), hsl(210 100% 15% / 0.9)), url('https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop') center/cover",
      }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-elevated">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-bancamiga text-primary-foreground font-bold text-3xl shadow-card">
            B
          </div>
          <h1 className="text-xl font-bold tracking-wide text-bancamiga-azul uppercase">
            Bancamiga
          </h1>
          <p className="mt-1 text-xs font-light tracking-widest text-muted-foreground uppercase">
            {mode === "login" ? "Banca en Línea" : "Crear Usuario"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: OPERADOR01"
              required
              autoComplete="username"
              className="w-full rounded-lg border border-input bg-muted/50 px-4 py-3 text-sm uppercase focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="w-full rounded-lg border border-input bg-muted/50 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
            />
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej: Ramses Duran"
                  className="w-full rounded-lg border border-input bg-muted/50 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Cargo
                </label>
                <input
                  type="text"
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  placeholder="Ej: Especialista de Aplicaciones"
                  className="w-full rounded-lg border border-input bg-muted/50 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-bancamiga-verde px-4 py-3.5 text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-button transition-colors hover:bg-bancamiga-verde-hover disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Ingresar" : "Crear cuenta"}
          </button>

          {error && (
            <p className="text-center text-sm font-medium text-destructive">{error}</p>
          )}
        </form>

        <div className="mt-6 text-center text-xs">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode(mode === "login" ? "signup" : "login");
            }}
            className="text-bancamiga-azul hover:underline"
          >
            {mode === "login"
              ? "¿Primer ingreso? Crear usuario"
              : "Ya tengo cuenta — Iniciar sesión"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
