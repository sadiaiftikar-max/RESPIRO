"use client";

// ENTRADA (login/registro): el último paso del funnel, después del paywall (50 §E).
// Método primario: correo con enlace de un solo uso Y código de 6 dígitos, sin contraseñas (26).
// El código existe porque el enlace solo funciona si se abre en el mismo navegador donde se pidió: con el código se entra donde empezaste.
// Estados: reposo, enviando, enviado (con código), verificando, error de correo, error de envío, límite, código incorrecto.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Loader2, MailCheck } from "lucide-react";
import { Logo } from "@/components/brand/Isotipo";
import { BarraSuperior, BORDE_DEGRADE, BotonPrimario, BotonSecundario, Marco, Titular } from "@/components/funnel/ui";
import { Amanecer } from "@/components/landing/Ilustraciones";
import { PRECIOS, guardarRespuestas, leerRespuestas, planDesdeTexto, type Plan } from "@/lib/funnel";
import { registrar } from "@/lib/events";
import { salirDeDemo } from "@/lib/app-store";
import { supabaseNavegador } from "@/lib/supabase/cliente";

const ES_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ES_CODIGO = /^\d{6,8}$/;
const CLASE_INPUT =
  "mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] aria-[invalid=true]:border-[var(--aviso)]";

export function Contenido() {
  const router = useRouter();
  const params = useSearchParams();
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [trabajando, setTrabajando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(params.get("error") === "enlace" ? "Ese enlace no se pudo abrir aquí. Pide uno nuevo y ábrelo en el mismo navegador donde lo pediste." : null);
  const [plan] = useState<Plan>(() => planDesdeTexto(params.get("plan")) ?? leerRespuestas().plan);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    guardarRespuestas({ plan });
  }, [plan]);

  // Si ya hay una sesión abierta, no hace falta volver a entrar.
  useEffect(() => {
    let vivo = true;
    supabaseNavegador()
      .auth.getSession()
      .then(({ data }) => {
        if (vivo && data.session) router.replace("/app");
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [router]);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((e) => e - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  async function enviar() {
    if (trabajando) return;
    const email = correo.trim();
    if (!ES_CORREO.test(email)) {
      setAviso("Ese correo parece incompleto. Ejemplo: tu@correo.com");
      return;
    }
    setAviso(null);
    setTrabajando(true);
    registrar("login_enlace_solicitado", { plan });
    const { error } = await supabaseNavegador().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback`, shouldCreateUser: true },
    });
    setTrabajando(false);
    if (error) {
      const limite = error.status === 429 || /rate|seconds|after/i.test(error.message);
      setAviso(limite ? "Pediste varios correos seguidos. Espera un minuto y vuelve a intentarlo." : "No pudimos enviar el correo. Revisa tu conexión y vuelve a intentarlo.");
      return;
    }
    setEnviado(true);
    setEspera(60);
  }

  async function entrarConCodigo() {
    if (trabajando) return;
    const token = codigo.replace(/\s/g, "");
    if (!ES_CODIGO.test(token)) {
      setAviso("El código tiene 6 números. Escríbelo tal como llegó al correo.");
      return;
    }
    setAviso(null);
    setTrabajando(true);
    const { error } = await supabaseNavegador().auth.verifyOtp({ email: correo.trim(), token, type: "email" });
    if (error) {
      setTrabajando(false);
      setAviso("Ese código no es correcto o ya caducó. Revisa el correo o pide uno nuevo.");
      return;
    }
    salirDeDemo();
    registrar("login_completado", { plan });
    router.replace("/app");
  }

  const d = PRECIOS[plan];

  return (
    <Marco>
      <BarraSuperior cerrarHref="/paywall" />
      <Link href="/" className="flex w-fit items-center" aria-label="RESPIRO, ir al inicio">
        <Logo alto={30} />
      </Link>

      {enviado ? (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onSubmit={(e) => {
            e.preventDefault();
            void entrarConCodigo();
          }}
          noValidate
          className="flex flex-1 flex-col"
        >
          <div className="mt-8 flex size-16 items-center justify-center rounded-full bg-[var(--chip-bg)]">
            <MailCheck size={32} color="var(--accent)" aria-hidden="true" />
          </div>
          <Titular marcado="Revisa tu [acento]correo[/acento]" sub={`Te enviamos tu acceso a ${correo.trim()}.`} />
          <p className="mt-4 text-xl leading-snug text-[var(--text-secondary)]">Abre el enlace desde este mismo navegador. Si tu correo trae un código, escríbelo aquí.</p>

          <div className="mt-6 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
            <label htmlFor="codigo" className="block text-lg font-semibold">
              Código del correo
            </label>
            <input
              id="codigo"
              name="codigo"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={9}
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value.replace(/[^\d\s]/g, ""));
                setAviso(null);
              }}
              aria-invalid={aviso !== null}
              aria-describedby="aviso-entrar"
              placeholder="123456"
              className={`${CLASE_INPUT} tracking-[0.3em] tabular-nums`}
            />
            <p id="aviso-entrar" role={aviso ? "alert" : undefined} className="mt-2 min-h-8 text-base leading-snug text-[var(--aviso)]">
              {aviso ?? ""}
            </p>
            <BotonPrimario onClick={() => void entrarConCodigo()} deshabilitado={trabajando}>
              {trabajando ? (
                <>
                  <Loader2 size={22} className="animate-spin" aria-hidden="true" /> Entrando…
                </>
              ) : (
                "Entrar"
              )}
            </BotonPrimario>
          </div>

          <p className="mt-6 text-base text-[var(--text-secondary)]">Si no lo ves, mira en spam o en promociones.</p>
          <button
            type="button"
            onClick={() => {
              setEnviado(false);
              setCodigo("");
              setAviso(null);
            }}
            className="mt-2 flex min-h-11 w-fit items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Usar otro correo
          </button>
          <button
            type="button"
            disabled={espera > 0 || trabajando}
            onClick={() => void enviar()}
            className="mt-2 flex min-h-11 w-fit items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 disabled:text-[var(--text-tertiary)] disabled:no-underline"
          >
            {espera > 0 ? `Reenviar en ${espera}s` : "Reenviar correo"}
          </button>
        </motion.form>
      ) : (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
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

          <div className="mt-6 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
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
                setAviso(null);
              }}
              aria-invalid={aviso !== null}
              aria-describedby="aviso-entrar"
              placeholder="tu@correo.com"
              className={CLASE_INPUT}
            />
            <p id="aviso-entrar" role={aviso ? "alert" : undefined} className="mt-2 min-h-8 text-base leading-snug text-[var(--aviso)]">
              {aviso ?? ""}
            </p>

            <div className="flex flex-col gap-4">
              <BotonPrimario onClick={() => void enviar()} deshabilitado={trabajando}>
                {trabajando ? (
                  <>
                    <Loader2 size={22} className="animate-spin" aria-hidden="true" /> Enviando…
                  </>
                ) : (
                  "Enviarme mi acceso"
                )}
              </BotonPrimario>
              <BotonSecundario pronto>Google · pronto</BotonSecundario>
            </div>

            <p className="mt-6 text-center text-base text-[var(--text-secondary)]">Sin contraseñas: te llegará un enlace de un solo uso.</p>
            <p className="mt-2 text-center text-base leading-loose text-[var(--text-secondary)]">
              Al continuar aceptas los{" "}
              <Link href="/terminos" className="inline-block py-2 underline underline-offset-4">
                Términos
              </Link>{" "}
              y la{" "}
              <Link href="/privacidad" className="inline-block py-2 underline underline-offset-4">
                Política de Privacidad
              </Link>
              .
            </p>
          </div>
        </motion.form>
      )}
    </Marco>
  );
}
