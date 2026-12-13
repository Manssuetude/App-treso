/**
 * Montants : toujours manipulés en centimes entiers côté client.
 * La base stocke des numeric(12,2) ; on ne fait jamais de calcul en nombre à virgule.
 */

const EURO = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

/** Convertit un montant venu de la base ("12.50" ou 12.5) en centimes entiers. */
export function toCents(amount: string | number): number {
  const text = typeof amount === "number" ? amount.toFixed(2) : amount.trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error(`Montant invalide : ${text}`);
  }
  const negative = text.startsWith("-");
  const [units, decimals = ""] = text.replace("-", "").split(".");
  const cents = Number(units) * 100 + Number(decimals.padEnd(2, "0"));
  return negative ? -cents : cents;
}

/** Affiche des centimes en euros, format français : 1 234,50 €. */
export function formatCents(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new Error("Les montants doivent être en centimes entiers");
  }
  return EURO.format(cents / 100);
}
