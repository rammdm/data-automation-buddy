import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Abono {
  id: string;
  id_cliente: string;
  monto: number;
  estado: string;
  created_at: string;
}

const Abonos = () => {
  const { user } = useAuth();
  const [idCliente, setIdCliente] = useState("");
  const [monto, setMonto] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "idle" | "ok" | "err" | "loading"; msg: string }>({
    kind: "idle",
    msg: "Estado del Abono: Esperando datos...",
  });
  const [recientes, setRecientes] = useState<Abono[]>([]);

  const cargar = async () => {
    const { data } = await supabase
      .from("abonos")
      .select("id, id_cliente, monto, estado, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    setRecientes((data ?? []) as Abono[]);
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setStatus({ kind: "loading", msg: "Procesando en AS/400..." });

    const { error } = await supabase.from("abonos").insert({
      id_cliente: idCliente.trim(),
      monto: Number(monto),
      estado: "PROCESADO",
      created_by: user.id,
    });

    if (error) {
      setStatus({ kind: "err", msg: `✗ Error: ${error.message}` });
      toast.error("No se pudo registrar el abono");
    } else {
      setStatus({ kind: "ok", msg: "✓ Abono realizado con éxito" });
      toast.success("Abono registrado");
      setIdCliente("");
      setMonto("");
      cargar();
    }
    setSubmitting(false);
  };

  return (
    <AppShell title="Realizar Abono" subtitle="Registrar abonos a clientes">
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="rounded-2xl bg-card p-8 shadow-card animate-fade-in">
          <h2 className="text-lg font-bold text-bancamiga-azul">Realizar Abono a Cliente</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Los datos se almacenan automáticamente en la base de datos.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="text"
              value={idCliente}
              onChange={(e) => setIdCliente(e.target.value)}
              placeholder="ID Cliente"
              required
              className="w-full rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="Monto del Abono"
              required
              className="w-full rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-bancamiga-verde px-4 py-3 text-sm font-bold uppercase text-primary-foreground shadow-button transition-colors hover:bg-bancamiga-verde-hover disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Realizar Abono
            </button>
          </form>

          <div
            className={`mt-5 flex items-center gap-2 rounded-lg border p-3 text-sm ${
              status.kind === "ok"
                ? "border-bancamiga-verde/40 bg-bancamiga-verde/10 text-bancamiga-verde-hover"
                : status.kind === "err"
                ? "border-destructive/40 bg-destructive/10 text-destructive"
                : "border-border bg-muted text-muted-foreground"
            }`}
          >
            {status.kind === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            {status.kind === "err" && <XCircle className="h-4 w-4 shrink-0" />}
            {status.kind === "loading" && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
            <span className="font-medium">{status.msg}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-card p-6 shadow-card">
          <h3 className="mb-4 text-base font-bold text-bancamiga-azul">Abonos recientes</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bancamiga-azul text-primary-foreground">
                  <th className="px-4 py-3 text-left font-semibold">Cliente</th>
                  <th className="px-4 py-3 text-right font-semibold">Monto</th>
                  <th className="px-4 py-3 text-left font-semibold">Estado</th>
                  <th className="px-4 py-3 text-left font-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {recientes.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                      Sin abonos registrados todavía.
                    </td>
                  </tr>
                )}
                {recientes.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="px-4 py-3 font-medium">{a.id_cliente}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      Bs. {Number(a.monto).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-bancamiga-verde px-3 py-1 text-xs font-bold text-primary-foreground">
                        {a.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(a.created_at).toLocaleString("es-VE")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Abonos;
