"""MetaApi provider: NOT IMPLEMENTED YET.

Plan (to build and test once we have a MetaApi account and a demo login):
- Install the official SDK (``metaapi-cloud-sdk``); read the token from the ``METAAPI_TOKEN``
  environment variable on the VPS. Never put it in code, the website or logs.
- Each customer's MT5 login is added once as a MetaApi account; its id is ``account_id`` here.
- Map each method of ``Provider`` to the SDK's RPC / streaming connection, pass ``client_id``
  as the order's client id so ``find_by_client_id`` can spot an order that was already sent.
- Report the account type the broker gives (demo / live), not the customer's choice.
- Turn timeouts and "not connected" errors into ``ProviderError(retryable=True)``.

Check MetaApi's current pricing and commercial terms before relying on it.
"""

from __future__ import annotations

from .base import Provider


class MetaApiProvider(Provider):  # pragma: no cover
    def __init__(self, token: str) -> None:
        raise NotImplementedError("MetaApi provider is not built yet; see the plan at the top of this file")
