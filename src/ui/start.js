import { App } from './App.js';

/** Browser-Speicher, der auch dann funktioniert, wenn localStorage gesperrt ist (dann ohne Merken). */
function browserspeicher() {
  try {
    return window.localStorage;
  } catch {
    const arbeitsspeicher = new Map();
    return {
      getItem: (schluessel) => arbeitsspeicher.get(schluessel) ?? null,
      setItem: (schluessel, wert) => arbeitsspeicher.set(schluessel, String(wert)),
      removeItem: (schluessel) => arbeitsspeicher.delete(schluessel),
    };
  }
}

new App(document.getElementById('app'), browserspeicher()).starten();
