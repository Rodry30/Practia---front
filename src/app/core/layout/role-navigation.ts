import type { IconName } from '../../shared/components/icon.component';

export interface WorkspaceLink {
  path: string;
  label: string;
  description: string;
  icon: IconName;
}

const password: WorkspaceLink = {path:'/cambiar-clave',label:'Cambiar contraseña',description:'Actualiza tu contraseña de acceso.',icon:'lock'};
const links: Readonly<Record<string, readonly WorkspaceLink[]>> = {
  ESTUDIANTE: [
    {path:'/requisitos',label:'Requisitos y formatos',description:'Consulta los requisitos y la estructura del informe antes de presentar tu solicitud.',icon:'book'},
    {path:'/solicitudes/nueva',label:'Presentar solicitud',description:'Adjunta los documentos y el primer entregable de tu informe de prácticas.',icon:'upload'},
    {path:'/mis-solicitudes',label:'Mis solicitudes',description:'Consulta el estado del trámite y los documentos de tus solicitudes.',icon:'folder'},
    {path:'/mis-observaciones',label:'Mis observaciones',description:'Consulta las observaciones comunicadas y presenta una nueva versión de tu informe.',icon:'review'},
    {path:'/constancias',label:'Mis constancias',description:'Consulta y descarga tus constancias emitidas.',icon:'certificate'},
    {path:'/chat',label:'Conversaciones',description:'Comunícate con el docente asignado a tu informe.',icon:'chat'}
  ],
  SECRETARIA: [
    {path:'/secretaria/expedientes',label:'Expedientes recibidos',description:'Revisa requisitos y deriva los expedientes conformes a la Comisión.',icon:'folder'},
    {path:'/secretaria/observaciones',label:'Comunicar observaciones',description:'Comunica al estudiante las observaciones formalizadas por la Comisión.',icon:'bell'},
    {path:'/secretaria/subsanaciones',label:'Correcciones pendientes',description:'Recibe las nuevas versiones y remítelas a la Comisión.',icon:'upload'},
    {path:'/secretaria/validaciones',label:'Informes validados',description:'Consulta los informes validados por la Comisión para emitir su constancia.',icon:'review'},
    {path:'/secretaria/constancias',label:'Constancias emitidas',description:'Registra y consulta el número oficial y el PDF de las constancias.',icon:'certificate'}
  ],
  COMISION: [
    {path:'/comision/expedientes',label:'Expedientes derivados',description:'Asigna docentes, deriva informes y formaliza las observaciones de su revisión.',icon:'folder'},
    {path:'/comision/subsanaciones',label:'Correcciones pendientes',description:'Remite las nuevas versiones al docente asignado.',icon:'upload'},
    {path:'/comision/validaciones',label:'Validar informes',description:'Valida la versión conforme y adjunta el informe firmado por la Comisión.',icon:'review'}
  ],
  DOCENTE: [
    {path:'/docente/informes',label:'Informes recibidos',description:'Revisa los informes asignados, adjunta observaciones firmadas o registra su conformidad.',icon:'review'},
    {path:'/chat',label:'Conversaciones',description:'Comunícate con los estudiantes de tus informes asignados.',icon:'chat'},
    {path:'/revision-ia',label:'Asistente de revisión',description:'Consulta el análisis por versión y selecciona sugerencias para tu revisión.',icon:'spark'}
  ],
  ADMINISTRADOR: [
    {path:'/admin/operar',label:'Operar en todos los casos',description:'Selecciona un usuario y Escuela para operar con sus funciones y auditoría de Administrador.',icon:'review'},
    {path:'/admin/escuelas',label:'Gestionar Escuelas',description:'Registra Escuelas y administra su disponibilidad para nuevas cuentas.',icon:'book'},
    {path:'/admin/usuarios',label:'Gestionar usuarios',description:'Administra las cuentas de estudiantes y personal, su Escuela y habilitación.',icon:'folder'}
  ]
};

/** Menú e Inicio comparten la misma política. El backend conserva la autorización. */
export function workspaceLinks(role: string | undefined, forcePassword = false): WorkspaceLink[] {
  if (forcePassword) return [password];
  return links[role || ''] ? [...links[role!], {path:'/notificaciones',label:'Notificaciones',description:'Consulta los avisos y abre el trámite correspondiente.',icon:'bell'}] : [];
}

export function navigationLinks(role: string | undefined, forcePassword = false): WorkspaceLink[] {
  if (forcePassword) return [password];
  if (!role || !links[role]) return [];
  return [{path:'/inicio',label:'Inicio',description:'Accede a tus funciones.',icon:'home'}, ...workspaceLinks(role), password];
}
