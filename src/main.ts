import {bootstrapApplication} from '@angular/platform-browser';
import {App} from './app/app';
import {appConfig} from './app/app.config';

/** Arranca la aplicación Angular en el navegador y registra cualquier error de inicio. */
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
