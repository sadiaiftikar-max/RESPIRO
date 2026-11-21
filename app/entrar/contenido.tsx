"use client";

// ENTRADA (login/registro): el último paso del funnel, después del paywall (50 §E).
// Método primario: enlace de acceso por correo, sin contraseñas (26). Estados: reposo, enviando, enviado, error.
// MODO DEMOSTRACIÓN: todavía no se envían correos ni se crea cuenta; el aviso se quita al conectar Supabase (Sesión 6).

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Leaf, Loader2, MailCheck, Info } from "lucide-react";
import { BarraSuperior, BORDE_DEGRADE, BotonPrimario, BotonSecundario, Marco, Titular } from "@/components/funnel/ui";
import { Amanecer } from "@/components/landing/Ilustraciones";
import { PRECIOS, guardarRespuestas, leerRespuestas, planDesdeTexto, type Plan } from "@/lib/funnel";
import { registrar } from "@/lib/events";

type Estado = "reposo" | "enviando" | "enviado" | "error";
const ES_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contenido() {
  const params = useSearchParams();
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<Estado>("reposo");
  const [plan] = useState<Plan>(() => planDesdeTexto(params.get("plan")) ?? leerRespuestas().plan);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    guardarRespuestas({ plan });
  }, [plan]);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((e) => e - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  function enviar() {
    if (estado === "enviando") return;
    if (!ES_CORREO.test(correo.trim())) {
      setEstado("error");
      return;
    }
    setEstado("enviando");
    registrar("login_enlace_solicitado", { plan });
    setTimeout(() => {
      setEstado("enviado");
      setEspera(60);
    }, 900);
  }

  const d = PRECIOS[plan];

  return (
    <Marco>
      <BarraSuperior cerrarHref="/paywall" />
      <Link href="/" className="flex items-center gap-2 text-xl font-semibold" aria-label="RESPIRO, ir al inicio">
        <Leaf size={24} color="var(--accent)" aria-hidden="true" /> RESPIRO
      </Link>

      {estado === "enviado" ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="flex flex-1 flex-col">
          <div className="mt-8 flex size-16 items-center justify-center rounded-full bg-[var(--chip-bg)]">
            <MailCheck size={32} color="var(--accent)" aria-hidden="true" />
          </div>
          <Titular marcado="Revisa tu [acento]correo[/acento]" sub={`Te enviamos el enlace a ${correo.trim()}. Ábrelo desde este dispositivo para entrar.`} />
          <p className="mt-4 text-base text-[var(--text-secondary)]">Si no lo ves, mira en spam o en promociones.</p>
          <button
            type="button"
            onClick={() => setEstado("reposo")}
            className="mt-2 flex min-h-11 w-fit items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Usar otro correo
          </button>
          <button
            type="button"
            disabled={espera > 0}
            onClick={() => {
              setEstado("enviando");
              setTimeout(() => {
                setEstado("enviado");
                setEspera(60);
              }, 700);
            }}
            className="mt-4 flex min-h-11 w-fit items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 disabled:text-[var(--text-tertiary)] disabled:no-underline"
          >
            {espera > 0 ? `Reenviar en ${espera}s` : "Reenviar enlace"}
          </button>
          <Aviso />
          <div className="mt-auto pt-6">
            <BotonPrimario href="/app">Entrar a la app (demostración)</BotonPrimario>
          </div>
        </motion.div>
      ) : (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onSubmit={(e) => {
            e.preventDefault();
            enviar();
          }}
          noValidate
          className="flex flex-1 flex-col"
        >
          <div className="mt-2 flex justify-center">
            <Amanecer />
          </div>
          <Titular marcado="Entra a tu [acento]primer día[/acento]" sub="Para guardarlo y verlo en cualquier dispositivo." />
          <p className="mt-3 w-fit rounded-full bg-[var(--chip-bg)] px-3 py-1 text-base font-semibold text-[var(--accent)]">
            Plan {d.nombre.toLowerCase()} · 7 días gratis
          </p>

          <div className="mt-4 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
          <label htmlFor="correo" className="block text-lg font-semibold">
            Tu correo
          </label>
          <input
            id="correo"
            name="correo"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value);
              if (estado === "error") setEstado("reposo");
            }}
            aria-invalid={estado === "error"}
            aria-describedby={estado === "error" ? "error-correo" : undefined}
            placeholder="tu@correo.com"
            className="mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] aria-[invalid=true]:border-[var(--aviso)]"
          />
          <p id="error-correo" role={estado === "error" ? "alert" : undefined} className="mt-2 min-h-8 text-base leading-snug text-[var(--aviso)]">
            {estado === "error" ? "Ese correo parece incompleto. Ejemplo: tu@correo.com" : ""}
          </p>

          <div className="flex flex-col gap-3">
            <BotonPrimario onClick={enviar} deshabilitado={estado === "enviando"}>
              {estado === "enviando" ? (
                <>
                  <Loader2 size={22} className="animate-spin" aria-hidden="true" /> Enviando…
                </>
              ) : (
                "Enviarme mi enlace de acceso"
              )}
            </BotonPrimario>
            <BotonSecundario pronto>Google · pronto</BotonSecundario>
          </div>

          <p className="mt-4 text-center text-base text-[var(--text-secondary)]">Sin contraseñas: te llegará un enlace de un solo uso.</p>
          <p className="mt-2 text-center text-sm text-[var(--text-tertiary)]">
            Al continuar aceptas los <Link href="/terminos" className="underline underline-offset-4">Términos</Link> y la{" "}
            <Link href="/privacidad" className="underline underline-offset-4">Política de Privacidad</Link>.
          </p>
          </div>
          <Aviso />
        </motion.form>
      )}
    </Marco>
  );
}

function Aviso() {
  return (
    <p className="mt-6 flex items-start gap-2 rounded-[var(--radius-button)] border border-dashed border-[var(--text-tertiary)] p-3 text-base text-[var(--text-secondary)]">
      <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>
        <strong className="text-[var(--text-primary)]">Modo demostración:</strong> todavía no se envían correos ni se crea tu cuenta. Es solo para ver cómo será.
      </span>
    </p>
  );
}
