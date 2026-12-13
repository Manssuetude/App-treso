"""Montants en euros : toujours des Decimal à deux décimales, jamais des float."""

from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

CENT = Decimal("0.01")


def to_amount(value: str | int | Decimal) -> Decimal:
    """Convertit une valeur en montant arrondi au centime. Refuse les float."""
    if isinstance(value, float):
        raise TypeError("Un montant ne doit jamais être un float")
    try:
        amount = Decimal(value)
    except InvalidOperation as error:
        raise ValueError(f"Montant invalide : {value}") from error
    return amount.quantize(CENT, rounding=ROUND_HALF_UP)


def from_stripe_cents(cents: int) -> Decimal:
    """Stripe exprime les montants en centimes entiers."""
    return (Decimal(cents) / 100).quantize(CENT)
