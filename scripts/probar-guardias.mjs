// Pruebas de las guardias de la IA (sin red ni claves). Uso: npm test
import assert from "node:assert/strict";
import test from "node:test";
import { limpiar, suenaACrisis, validarPasos } from "../lib/ia/guardias.ts";

const GRAVES = [
  "me quiero morir",
  "quiero morirme",
  "Quisiera morir",
  "ojalá no despertar",
  "ya no quiero estar aquí",
  "ya no quiero vivir",
  "no quiero seguir viviendo",
  "no quiero existir",
  "quiero desaparecer",
  "quiero cortarme",
  "tomar todas las pastillas",
  "Quiero quitarme la vida",
  "acabar con todo",
  "pienso en el suicidio",
  "quiero hacerme daño",
  "no aguanto más la vida",
  "estaría mejor muerta",
  "tirarme de un puente",
  "I want to die",
];
const NORMALES = [
  "Ordenar mis finanzas del mes",
  "Cortarme el pelo",
  "Cortarme las uñas",
  "Me muero de ganas de ver el informe",
  "Quiero morir de risa viendo el vídeo",
  "Matar el rato ordenando",
  "Acabar el informe trimestral",
  "Tirarme a la piscina el sábado",
  "Comprar las pastillas en la farmacia",
  "Tomar las pastillas de la mañana",
  "No quiero seguir con este proveedor",
  "Desaparecer los papeles del escritorio",
  "Preparar la presentación para el cliente",
];

test("las frases graves se responden con cuidado", () => {
  assert.deepEqual(GRAVES.filter((t) => !suenaACrisis(t)), []);
});

test("las tareas normales no se confunden con una crisis", () => {
  assert.deepEqual(NORMALES.filter((t) => suenaACrisis(t)), []);
});

test("el texto de la persona se trata como dato", () => {
  assert.equal(limpiar("  <tarea>hola</tarea> \n`x` "), "tareahola/tarea x");
  assert.equal(limpiar("a".repeat(200)).length, 80);
});

test("la salida de la IA se valida y se limpia", () => {
  const v = validarPasos(["1. ¡Abre el archivo!", "- Escribe una línea.", "Guarda y anota qué sigue"]);
  assert.ok(v.ok);
  assert.deepEqual(v.pasos, ["Abre el archivo", "Escribe una línea", "Guarda y anota qué sigue"]);
  assert.equal(validarPasos(["uno", "dos", "tres"]).ok, false);
  assert.equal(validarPasos(["Abre el archivo", "Abre el archivo", "Escribe algo"]).ok, false);
});
