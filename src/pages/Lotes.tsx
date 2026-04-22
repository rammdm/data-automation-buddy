import { FormEvent, useEffect, useState } from "react";
import { Plus, Search, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Lote {
  id: string;
  codigo: string;
  fecha_proceso: string;
  cantidad_transacciones: number;
  monto_total: number;
  estado: string;
}

const Lotes = () => {
  const { user } = useAuth();
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [codigo, setCodigo] = useState("");
  const [creando, setCreando] = useState(false);

  const cargar = async () => {
    let q = supabase.from("lotes").select("*").order("fecha_proceso", { ascending: false }).limit(50);
    if (busqueda.trim()) q = q.ilike("codigo", `%${busqueda.trim()}%`);
    const { data } = await q;
    setLotes((data ?? []) as Lote[]);
  };

  useEffect(() => {
    cargar();
  }, []);

  const crearLote = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreando(true);
    const code = codigo.trim() || `L-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
    const { error } = await supabase.from("lotes").insert({
      codigo: code,
      created_by: user.id,
    });
    if (error) toast.error(error.message);
    else {
      toast.success(`Lote ${code} creado`);
      setCodigo("");
      cargar();
    }
    setCreando(false);
  };

  const cerrarLote = async (id: string) => {
    const { error } = await supabase.from("lotes").update({ estado: "CERRADO" }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Lote cerrado");
      cargar();
    }
  };

  return (
    <AppShell title="Gestión de Lotes" subtitle="Lotes de abonos procesados">
      <div className="space-y-6">
        <div className="rounded-2xl bg-card p-6 shadow-card animate-fade-in">
          <h2 className="text-lg font-bold text-bancamiga-azul">Control de Número de Lote</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestión de lotes de abonos procesados en el día.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                cargar();
              }}
              className="flex gap-2"
            >
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nro. de Lote"
                className="flex-1 rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
              />
              <button className="flex items-center gap-2 rounded-lg bg-bancamiga-verde px-5 text-sm font-bold uppercase text-primary-foreground shadow-button hover:bg-bancamiga-verde-hover">
                <Search className="h-4 w-4" /> Buscar
              </button>
            </form>

            <form onSubmit={crearLote} className="flex gap-2">
              <input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Código nuevo (opcional, se genera)"
                className="flex-1 rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
              />
              <button
                disabled={creando}
                className="flex items-center gap-2 rounded-lg bg-bancamiga-azul px-5 text-sm font-bold uppercase text-primary-foreground hover:bg-bancamiga-azul-oscuro disabled:opacity-60"
              >
                {creando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Crear
              </button>
            </form>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-card shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bancamiga-azul text-primary-foreground">
                <th className="px-5 py-3 text-left font-semibold">Código</th>
                <th className="px-5 py-3 text-left font-semibold">Fecha</th>
                <th className="px-5 py-3 text-right font-semibold">Transacciones</th>
                <th className="px-5 py-3 text-right font-semibold">Monto Total</th>
                <th className="px-5 py-3 text-left font-semibold">Estado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {lotes.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    No hay lotes registrados.
                  </td>
                </tr>
              )}
              {lotes.map((l) => (
                <tr key={l.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-5 py-3 font-mono font-semibold text-bancamiga-azul">{l.codigo}</td>
                  <td className="px-5 py-3">{new Date(l.fecha_proceso).toLocaleDateString("es-VE")}</td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {l.cantidad_transacciones.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    Bs. {Number(l.monto_total).toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold text-primary-foreground ${
                        l.estado === "CERRADO" ? "bg-bancamiga-azul" : "bg-bancamiga-verde"
                      }`}
                    >
                      {l.estado}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {l.estado !== "CERRADO" && (
                      <button
                        onClick={() => cerrarLote(l.id)}
                        className="rounded-md border border-bancamiga-azul px-3 py-1 text-xs font-semibold text-bancamiga-azul hover:bg-bancamiga-azul hover:text-primary-foreground"
                      >
                        Cerrar lote
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
};

export default Lotes;
