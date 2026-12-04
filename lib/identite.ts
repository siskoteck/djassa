export function normaliserNumeroCI(saisie: string): string {
  const chiffres = saisie.replace(/\D/g, "");
  if (chiffres.startsWith("225") && chiffres.length >= 13) return chiffres;
  if (chiffres.length === 10) return "225" + chiffres;
  return chiffres;
}

export function resoudreEmailIdentifiantDjassa(saisie: string): string {
  const val = saisie.trim();
  if (val.includes("@")) return val.toLowerCase();
  const norm = normaliserNumeroCI(val);
  return `${norm}@whatsapp.djassa.ci`;
}