# Modified by ShareMyMemo (2026): new module: request-scoped interface language for server messages (English by default).
"""Interface language for messages the server builds (ShareMyMemo 2026).

The panel sends its active interface language on every API call (``X-OpenMyMemo-Lang``); messages built in
Python — client setup guides, memory safety hints, brief lines, notices — follow it. English is the default,
so the CLI, MCP tools and every existing test keep their original wording.
"""

from __future__ import annotations

from contextvars import ContextVar, Token

_LANG: ContextVar[str] = ContextVar("sharemymemo_lang", default="en")

EN = "en"
ZH = "zh-CN"


def normalize(value: str | None) -> str:
    """Map a language tag (``zh``, ``zh-CN``, ``zh-Hans``, ``en-US`` …) to one of the two supported languages."""
    return ZH if (value or "").strip().lower().startswith("zh") else EN


def get_lang() -> str:
    return _LANG.get()


def set_lang(value: str | None) -> Token:
    return _LANG.set(normalize(value))


def reset_lang(token: Token) -> None:
    _LANG.reset(token)


def is_zh() -> bool:
    return _LANG.get() == ZH


def msg(en: str, zh: str) -> str:
    """``zh`` when the current request asks for Chinese, ``en`` otherwise."""
    return zh if is_zh() else en


def pick(en: str | None, zh: str | None) -> str:
    """Like ``msg`` for optional pairs: Chinese only when it is set and active, else the English one."""
    if is_zh() and zh:
        return zh
    return en or ""
