import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";

interface Resultado {
  id_cliente: string;
  total_abonos: number;
  monto_total: number;
  ultimo: string | null;
}

const Core = () => {
  const [tab, setTab] = useState<"cliente" | "config">("cliente");
  const [cedula, setCedula] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [searched, setSearched] = useState(false);

  const consultar = async (e: FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const { data } = await supabase
      .from("abonos")
      .select("monto, created_at")
      .eq("id_cliente", cedula.trim());

    if (!data || data.length === 0) {
      setResultado(null);
      return;
    }
    const monto_total = data.reduce((s, r: any) => s + Number(r.monto), 0);
    const ultimo = data
      .map((r: any) => r.created_at)
      .sort()
      .at(-1) ?? null;
    setResultado({
      id_cliente: cedula.trim(),
      total_abonos: data.length,
      monto_total,
      ultimo,
    });
  };

  return (
    <AppShell title="Sistemas Core" subtitle="Gestión sobre IBM i (Power Systems)">
      <div className="space-y-6">
        <div className="flex gap-2 border-b">
          {(["cliente", "config"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-3 text-sm font-semibold transition-colors ${
                tab === t
                  ? "border-b-2 border-bancamiga-verde text-bancamiga-azul"
                  : "text-muted-foreground hover:text-bancamiga-azul"
              }`}
            >
              {t === "cliente" ? "Consulta Cliente" : "Configuración"}
            </button>
          ))}
        </div>

        {tab === "cliente" && (
          <div className="rounded-2xl bg-card p-6 shadow-card animate-fade-in">
            <h2 className="text-lg font-bold text-bancamiga-azul">Consulta de Cliente Core</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Búsqueda en la base de datos de abonos por ID del cliente.
            </p>

            <form onSubmit={consultar} className="mt-5 flex gap-2">
              <input
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                placeholder="Cédula o RIF"
                required
                className="flex-1 max-w-md rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm focus:border-bancamiga-azul focus:bg-card focus:outline-none focus:ring-2 focus:ring-bancamiga-azul/20"
              />
              <button className="flex items-center gap-2 rounded-lg bg-bancamiga-verde px-6 text-sm font-bold uppercase text-primary-foreground shadow-button hover:bg-bancamiga-verde-hover">
                <Search className="h-4 w-4" /> Consultar
              </button>
            </form>

            {searched && (
              <div className="mt-6 overflow-hidden rounded-xl border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-bancamiga-azul text-primary-foreground">
                      <th className="px-5 py-3 text-left">Cliente</th>
                      <th className="px-5 py-3 text-right">Total abonos</th>
                      <th className="px-5 py-3 text-right">Monto acumulado</th>
                      <th className="px-5 py-3 text-left">Último abono</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado ? (
                      <tr>
                        <td className="px-5 py-3 font-semibold">{resultado.id_cliente}</td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          {resultado.total_abonos}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          Bs.{" "}
                          {resultado.monto_total.toLocaleString("es-VE", {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {resultado.ultimo
                            ? new Date(resultado.ultimo).toLocaleString("es-VE")
                            : "—"}
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-5 py-8 text-center text-muted-foreground">
                          Sin coincidencias para ese ID.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "config" && (
          <div className="rounded-2xl bg-card p-6 shadow-card animate-fade-in">
            <h2 className="text-lg font-bold text-bancamiga-azul">Configuración del Sistema</h2>
            <div className="mt-4 space-y-3 rounded-xl border bg-muted/30 p-5 text-sm">
              <p>
                <b>Endpoint IWS:</b>{" "}
                <span className="font-mono text-bancamiga-azul">
                  http://192.168.1.400:2001/web/services/AbonosAPI
                </span>
              </p>
              <p>
                <b>Entorno:</b> Producción (PRD01)
              </p>
              <p>
                <b>Versión UI:</b> 2.0.1-2026
              </p>
              <p>
                <b>Almacenamiento:</b>{" "}
                <span className="text-bancamiga-verde-hover font-semibold">
                  Conectado a Lovable Cloud (PostgreSQL)
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default Core;
