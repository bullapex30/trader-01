"""Symbol mapping: find the customer's symbol for a master symbol, and check it can be traded."""

from __future__ import annotations

import re

from .lots import SkipTrade
from .models import SymbolSpec

# Names some brokers use instead of the usual code.
ALIASES = {
    "GOLD": "XAUUSD",
    "SILVER": "XAGUSD",
}

_SEPARATORS = re.compile(r"[._\-#!]")


def canonical(name: str) -> str:
    """'XAUUSDm' / 'XAUUSD.pro' / 'xauusd_a' / 'GOLD' -> 'XAUUSD'."""
    core = _SEPARATORS.split(name.strip(), maxsplit=1)[0]
    # Strip a lowercase broker suffix after an upper-case code: 'XAUUSDm', 'EURUSDpro'.
    m = re.match(r"^([A-Z0-9]{3,})([a-z]+)$", core)
    if m:
        core = m.group(1)
    core = core.upper()
    return ALIASES.get(core, core)


def resolve(master_symbol: str, customer_specs: list[SymbolSpec], override: str | None = None) -> SymbolSpec:
    """The customer's symbol for ``master_symbol``.

    A customer override wins. Otherwise the canonical names must match, and if several match,
    the exact name is preferred; anything still ambiguous is refused rather than guessed.
    """
    by_name = {s.name: s for s in customer_specs}
    if override:
        spec = by_name.get(override)
        if spec is None:
            raise SkipTrade(f"override symbol {override} not found at the customer's broker")
        return _check(spec)

    want = canonical(master_symbol)
    matches = [s for s in customer_specs if canonical(s.name) == want]
    if not matches:
        raise SkipTrade(f"no symbol for {master_symbol} at the customer's broker")
    exact = [s for s in matches if s.name == master_symbol]
    if exact:
        return _check(exact[0])
    tradable = [s for s in matches if s.trade_allowed]
    if len(tradable) == 1:
        return tradable[0]
    if not tradable:
        raise SkipTrade(f"{matches[0].name} is not tradable at the customer's broker")
    names = ", ".join(s.name for s in tradable)
    raise SkipTrade(f"several symbols match {master_symbol} ({names}); set a symbol override")


def _check(spec: SymbolSpec) -> SymbolSpec:
    if not spec.trade_allowed:
        raise SkipTrade(f"{spec.name} is not tradable at the customer's broker")
    if spec.contract_size <= 0 or spec.volume_step <= 0:
        raise SkipTrade(f"{spec.name} has an invalid contract specification")
    return spec
