/** Brand and project names stay English on the Turkish pages. Marking them stops the browser from writing "AI" as "Aİ" in capitals. */
export const nameLang = (text: string) => (/^(Zahra|DermaCare|FocusTrack|ZED |WaiterMind|Art Bank|Frice|Espergas|The Business|Computer Engineer,|Numanufacturing$|TrairX|Milano Alfa|Belleva|Synergy|FINRIX|MaleVis$|International|French|Putting|Future AI|ICCSDFAI( 2|$))/.test(text) && !/[’'](in|e|i|te|ye|ı|a)\b/.test(text) ? "en" : undefined);

/** Remembered for the next visit; "/" opens this language (see next.config.ts). */
export const rememberLang = (lang: string) => { document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`; };
