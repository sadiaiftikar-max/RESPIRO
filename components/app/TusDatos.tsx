"use client";

// Tus datos en tu poder (C9): descargarlos y borrar la cuenta. El borrado pide escribir una palabra porque no se puede deshacer.
import { useState } from "react";
import { borrarCuenta, exportarDatos } from "@/lib/app-store";

const ENLACE = "flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 disabled:text-[var(--text-tertiary)] [touch-action:manipulation]";
const PALABRA = "BORRAR";

export function TusDatos() {
  const [ocupado, setOcupado] = useState<"descarga" | "borrado" | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");

  async function descargar() {
    setOcupado("descarga");
    setAviso("");
    try {
      const url = URL.createObjectURL(new Blob([await exportarDatos()], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "mis-datos-respiro.json";
      a.click();
      URL.revokeObjectURL(url);
      setAviso("Descarga lista.");
    } catch {
      setAviso("No pude preparar la descarga. Revisa tu conexión y vuelve a intentarlo.");
    }
    setOcupado(null);
  }

  async function borrar() {
    if (texto.trim().toUpperCase() !== PALABRA) {
      setAviso(`Escribe ${PALABRA} para confirmar.`);
      return;
    }
    setOcupado("borrado");
    setAviso("");
    try {
      await borrarCuenta();
    } catch {
      setAviso("No pude borrar la cuenta. No se ha borrado nada; vuelve a intentarlo.");
      setOcupado(null);
    }
  }

  return (
    <section aria-label="Tus datos en tu poder" className="mt-6 rounded-[var(--radius-card)] border-2 border-[var(--surface-2)] bg-[var(--surface)] p-5">
      <h2 className="text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Tus datos</h2>
      <button type="button" onClick={descargar} disabled={ocupado !== null} className={`mt-2 ${ENLACE}`}>
        {ocupado === "descarga" ? "Preparando…" : "Descargar mis datos"}
      </button>
      {!abierto ? (
        <button type="button" onClick={() => setAbierto(true)} className={ENLACE}>
          Borrar mi cuenta
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void borrar();
          }}
          className="mt-2"
        >
          <p className="text-lg leading-snug">Se borran tu cuenta, tus tareas y tu historial. No se puede deshacer. Escribe {PALABRA} para confirmar.</p>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label={`Escribe ${PALABRA} para confirmar`}
            autoCapitalize="characters"
            autoComplete="off"
            className="mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--bg)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
          <div className="flex flex-wrap gap-x-6">
            <button type="submit" disabled={ocupado !== null} className={ENLACE}>
              {ocupado === "borrado" ? "Borrando…" : "Borrar definitivamente"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAbierto(false);
                setTexto("");
                setAviso("");
              }}
              className={ENLACE}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
      <p role="status" className="min-h-6 text-base text-[var(--aviso)]">{aviso}</p>
    </section>
  );
}
