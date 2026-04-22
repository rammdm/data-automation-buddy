import { ReactNode, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ListChecks,
  Banknote,
  Settings,
  LogOut,
  ChevronDown,
  Boxes,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/auth";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Inicio", icon: LayoutDashboard },
  { to: "/abonos", label: "Realizar Abono", icon: Banknote },
];

const operacionesItems = [
  { to: "/lotes", label: "Gestión de Lotes", icon: ListChecks },
  { to: "/core", label: "Sistemas Core", icon: Boxes },
];

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export const AppShell = ({ title, subtitle, children }: Props) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [opsOpen, setOpsOpen] = useState(true);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
      isActive
        ? "bg-bancamiga-azul text-primary-foreground shadow-sm"
        : "text-bancamiga-azul-oscuro hover:bg-muted",
    );

  return (
    <div className="flex h-screen overflow-hidden bg-bancamiga-gris font-sans">
      {/* Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r bg-card shadow-sm z-10">
        <div className="px-6 py-8 text-center border-b">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-bancamiga text-primary-foreground font-bold text-2xl shadow-card">
            B
          </div>
          <h1 className="text-lg font-bold text-bancamiga-azul">Bancamiga</h1>
          <p className="text-xs font-medium text-muted-foreground mt-1">Sistemas Core</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={linkClass}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}

          <button
            onClick={() => setOpsOpen((v) => !v)}
            className="mt-2 flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium text-bancamiga-azul-oscuro hover:bg-muted"
          >
            <span className="flex items-center gap-3">
              <ListChecks className="h-4 w-4" /> Operaciones
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform", opsOpen && "rotate-180")} />
          </button>
          {opsOpen && (
            <div className="ml-4 border-l-2 border-muted pl-3 space-y-1">
              {operacionesItems.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={linkClass}>
                  <Icon className="h-4 w-4" /> {label}
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        <div className="border-t p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-bancamiga-azul-oscuro hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
          <div>
            <h2 className="text-base font-semibold text-bancamiga-azul">{title}</h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-bancamiga-verde leading-tight uppercase">
                {profile?.full_name || profile?.username || "Usuario"}
              </p>
              <p className="text-[0.65rem] text-muted-foreground uppercase">
                {profile?.cargo || "Operador"}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bancamiga-azul text-primary-foreground border-2 border-bancamiga-verde">
              <UserCircle2 className="h-6 w-6" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
};
