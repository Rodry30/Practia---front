import { Injectable } from '@angular/core';
@Injectable({providedIn:'root'})
export class RuntimeConfigService {
  apiBaseUrl = '';
  async load(): Promise<void> {
    const response = await fetch('/config.json', {cache:'no-store'});
    if (!response.ok) throw new Error('No se pudo leer config.json');
    const config: {apiBaseUrl?:unknown} = await response.json();
    if (typeof config.apiBaseUrl !== 'string' || !/^https?:\/\//.test(config.apiBaseUrl)) throw new Error('apiBaseUrl debe ser una URL HTTP(S)');
    this.apiBaseUrl = config.apiBaseUrl.replace(/\/+$/, '');
  }
}
