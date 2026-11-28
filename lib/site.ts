// Datos del responsable y del sitio. PENDIENTE: los completa el dueño (ESTADO.md > Pendientes del usuario).
// Las páginas legales muestran "pendiente" mientras un campo esté vacío, para que no se publique un borrador incompleto sin verlo.
export const SITE = {
  nombre: "RESPIRO",
  responsable: "", // nombre o razón social del dueño
  pais: "", // país desde el que opera
  emailLegal: "", // email real que alguien lee
  ultimaActualizacion: "28 de noviembre de 2026",
};

export const pendiente = (valor: string) => (valor ? valor : "[pendiente: lo completa el dueño]");
