// main.ts
import 'zone.js';  // Asegúrate que tenga esto al inicio

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';  // Asegúrate que coincida con tu exportación

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));