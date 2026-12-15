// Textos sugeridos para responder solicitudes. Provisionales: la versión final la decide Gus.
// Van solo en español porque se mandan a proveedores de Monterrey, sin importar el idioma del panel.
export const DEFAULT_APPROVAL = {
  approved: "Hola, {contacto}. Revisamos {negocio} y tu perfil ya fue aprobado en Planneo. Entra a tu panel para completar fotos y disponibilidad.",
  rejected: "Hola, {contacto}. Revisamos {negocio} y por ahora no podemos publicarlo. Motivo: {motivo}. Si lo corriges, respóndenos y lo volvemos a revisar.",
  reasons: ["Faltan fotos o se ven borrosas", "Falta información del servicio", "No da servicio en el área de Monterrey", "No es un servicio para eventos", "El negocio ya tiene un perfil"],
};
export type Approval = typeof DEFAULT_APPROVAL;

export const fillApproval = (template: string, v: { business: string; contact: string; reason?: string }) =>
  template.replaceAll("{contacto}", v.contact).replaceAll("{negocio}", v.business).replaceAll("{motivo}", (v.reason ?? "").replace(/\.$/, ""));
