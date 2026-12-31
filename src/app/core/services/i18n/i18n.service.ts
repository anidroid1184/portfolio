import { Injectable, computed, effect, signal } from '@angular/core';
import type { Lang, Text } from '../../../content/projects';

const STORAGE_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly _lang = signal<Lang>(detectLang());

  readonly lang = this._lang.asReadonly();
  readonly isEs = computed(() => this._lang() === 'es');

  constructor() {
    effect(() => {
      document.documentElement.lang = this._lang();
    });
  }

  t(text: Text): string {
    return text[this._lang()];
  }

  toggle(): void {
    this._lang.update((lang) => (lang === 'es' ? 'en' : 'es'));
    try {
      localStorage.setItem(STORAGE_KEY, this._lang());
    } catch {
      // El idioma elegido no se guarda si el navegador bloquea el almacenamiento.
    }
  }
}

function detectLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {
    // Sin almacenamiento se usa el idioma del navegador.
  }
  return navigator.language?.startsWith('en') ? 'en' : 'es';
}
