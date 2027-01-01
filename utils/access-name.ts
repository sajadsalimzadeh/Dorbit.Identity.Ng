import type { TranslateService } from '@ngx-translate/core';

export function translateAccessName(name: string, translate: Pick<TranslateService, 'instant'>): string {
  const key = `accesses.${name}`;
  const translated = translate.instant(key);
  return typeof translated === 'string' && translated.trim() && translated !== key ? translated : name;
}
