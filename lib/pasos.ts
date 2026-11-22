// Pasos de 2 minutos según el tipo de tarea. Es la "IA" de la versión de demostración: plantillas rotuladas.
// La IA real (modelo pequeño por servidor) se conecta en la Sesión 6 y reemplaza SOLO esta función.
// Se compara sin tildes y con inicio de palabra (\b): "cuento" ya no cuenta como "cuenta".

const REGLAS_PASOS: { re: RegExp; pasos: string[] }[] = [
  { re: /\b(llam|cita\b|citas\b|agendar|reserv|turno)/, pasos: ["Busca el número o el enlace y déjalo a mano", "Escribe en una línea qué vas a decir o pedir", "Haz la llamada o la reserva: solo eso"] },
  { re: /\b(estudi|examen|curso|leer|lectura|tema\b)/, pasos: ["Abre el material y busca dónde te quedaste", "Estudia solo un apartado, 2 minutos", "Anota una duda o una idea para después"] },
  { re: /\b(finanz|factura|banco|dinero|gasto|presupuest|impuesto|declaracion|pagar|pago\b|pagos\b|cuentas\b)/, pasos: ["Abre tu app del banco o tu hoja de gastos", "Anota solo el total de este mes", "Apunta qué cuenta revisar mañana"] },
  { re: /\b(limpi|ordenar|casa\b|escritorio|cuarto|ropa|cocina|armario)/, pasos: ["Elige un solo rincón y ponle un cronómetro", "Guarda lo que tengas a la vista en ese rincón", "Deja una bolsa para lo que sobra y termina"] },
  { re: /\b(ejercicio|entren|correr|gym|caminar|yoga)/, pasos: ["Ponte la ropa o los zapatos de siempre", "Haz solo 2 minutos de movimiento", "Decide si sigues o paras aquí: ya contó"] },
  { re: /\b(propuesta|correo|mensaje|email|enviar|responder|contestar)/, pasos: ["Abre el borrador y escribe solo el asunto", "Redacta el primer párrafo, sin pulir", "Anota qué falta y deja el envío para el final"] },
  { re: /\b(tesis|ensayo|informe|reporte|articulo|presentacion|trabajo\b|proyecto|entreg|escrib|document|guion|portafolio|plan\b)/, pasos: ["Abre el archivo y escribe el título del siguiente apartado", "Escribe las 3 ideas clave, sin pulir", "Anota qué falta para terminarlo"] },
];

const PASOS_GENERICOS = ["Junta solo lo que necesitas para empezar", "Dedícale únicamente los primeros 2 minutos", "Anota cuál es el siguiente paso, y para"];

// Segunda propuesta ("Pedir otros pasos"): otro ángulo para la misma tarea.
const PASOS_OTRO_ANGULO = ["Pon un temporizador de 2 minutos", "Haz solo lo primero que se te ocurra, sin juzgarlo", "Anota qué sigue y suelta"];

export function pasosPara(tarea: string, variante = 0): { pasos: string[]; generico: boolean } {
  if (variante % 2 === 1) return { pasos: PASOS_OTRO_ANGULO, generico: true };
  const t = tarea.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const regla = REGLAS_PASOS.find((r) => r.re.test(t));
  return regla ? { pasos: regla.pasos, generico: false } : { pasos: PASOS_GENERICOS, generico: true };
}
