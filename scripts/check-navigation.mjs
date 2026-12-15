import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const code = ts.transpileModule(readFileSync(new URL('../src/app/core/layout/role-navigation.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {workspaceLinks,navigationLinks} = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const expected = {
  DOCENTE: ['/docente/informes','/chat','/revision-ia'],
  ESTUDIANTE: ['/requisitos','/solicitudes/nueva','/mis-solicitudes','/mis-observaciones','/constancias','/chat'],
  SECRETARIA: ['/secretaria/expedientes','/secretaria/observaciones','/secretaria/subsanaciones','/secretaria/validaciones','/secretaria/constancias'],
  COMISION: ['/comision/expedientes','/comision/subsanaciones','/comision/validaciones'],
  ADMINISTRADOR: ['/admin/operar','/admin/escuelas','/admin/usuarios']
};
for (const [role,paths] of Object.entries(expected)) {
  assert.deepEqual(workspaceLinks(role).map(x=>x.path),[...paths,'/notificaciones'],`Inicio: funciones de ${role}`);
  const menu=navigationLinks(role).map(x=>x.path);
  assert.deepEqual(menu,['/inicio',...paths,'/notificaciones','/cambiar-clave'],`Menú: funciones de ${role}`);
  assert.equal(new Set(menu).size,menu.length,`Sin destinos duplicados: ${role}`);
  assert.deepEqual(navigationLinks(role,true).map(x=>x.path),['/cambiar-clave']);
}
assert.deepEqual(navigationLinks(undefined),[]);
assert.deepEqual(workspaceLinks('ROL_NO_VALIDO'),[]);
console.log('Navegación: cinco roles correctos, menú e Inicio coherentes, sin duplicados y cambio de contraseña respetado.');
