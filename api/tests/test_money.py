from decimal import Decimal

import pytest

from app.utils.money import from_stripe_cents, to_amount


def test_to_amount_arrondit_au_centime():
    assert to_amount("10") == Decimal("10.00")
    assert to_amount("0.125") == Decimal("0.13")


def test_to_amount_refuse_les_float():
    with pytest.raises(TypeError):
        to_amount(0.1)


def test_from_stripe_cents():
    assert from_stripe_cents(1040) == Decimal("10.40")
