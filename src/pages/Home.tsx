import { useEffect, useState } from "react";
import { Banknote, ListChecks, Boxes } from "lucide-react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";

const Home = () => {
  const [stats, setStats] = useState({ abonos: 0, lotes: 0, montoHoy: 0 });

  useEffect(() => {
    (async () => {
      const today = new Date().toISOString().split("T")[0];
      const [{ count: abonos }, { count: lotes }, { data: hoy }] = await Promise.all([
        supabase.from("abonos").select("*", { count: "exact", head: true }),
        supabase.from("lotes").select("*", { count: "exact", head: true }),
        supabase.from("abonos").select("monto").gte("created_at", `${today}T00:00:00`),
      ]);
      const montoHoy = (hoy ?? []).reduce((s, r: any) => s + Number(r.monto), 0);
      setStats({ abonos: abonos ?? 0, lotes: lotes ?? 0, montoHoy });
    })();
  }, []);

  return (
    <AppShell title="Panel de Control AS/400" subtitle="Bienvenido al sistema Core">
      <div className="space-y-8">
        <div className="rounded-2xl bg-gradient-welcome p-10 text-center text-primary-foreground shadow-elevated">
          <h1 className="text-4xl md:text-5xl font-bold tracking-widest text-bancamiga-lima">
            ¡BIENVENIDO!
          </h1>
          <p className="mt-4 text-base md:text-lg font-light">
            Gestión de procesos operativos sobre IBM i (Power Systems)
          </p>
          <div className="mx-auto my-6 h-0.5 w-16 bg-bancamiga-lima" />
          <h3 className="text-sm font-light tracking-[0.3em] uppercase opacity-90">
            Sistema de Gestión Core
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Abonos registrados" value={stats.abonos.toLocaleString()} />
          <StatCard label="Lotes en sistema" value={stats.lotes.toLocaleString()} />
          <StatCard
            label="Monto procesado hoy"
            value={`Bs. ${stats.montoHoy.toLocaleString("es-VE", { minimumFractionDigits: 2 })}`}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <ModuleCard to="/abonos" icon={Banknote} title="Realizar Abono" desc="Registrar un nuevo abono a un cliente." />
          <ModuleCard to="/lotes" icon={ListChecks} title="Gestión de Lotes" desc="Consultar y administrar lotes del día." />
          <ModuleCard to="/core" icon={Boxes} title="Sistemas Core" desc="Consulta de clientes y configuración IWS." />
        </div>
      </div>
    </AppShell>
  );
};

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl bg-card p-6 shadow-card">
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
    <p className="mt-2 text-2xl font-bold text-bancamiga-azul">{value}</p>
  </div>
);

const ModuleCard = ({
  to,
  icon: Icon,
  title,
  desc,
}: {
  to: string;
  icon: any;
  title: string;
  desc: string;
}) => (
  <Link
    to={to}
    className="group rounded-xl border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
  >
    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-bancamiga-azul/10 text-bancamiga-azul group-hover:bg-bancamiga-verde group-hover:text-primary-foreground transition-colors">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base font-bold text-bancamiga-azul">{title}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
  </Link>
);

export default Home;
