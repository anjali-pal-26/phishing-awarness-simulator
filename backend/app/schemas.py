"""Pydantic request/response schemas (they also drive the OpenAPI docs at /docs)."""
import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


# ---------- Auth ----------
class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=120)
    password: str = Field(min_length=8, max_length=128)
    department: str = Field(default="General", max_length=60)

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.strip().lower()
        if not EMAIL_RE.match(v):
            raise ValueError("Enter a valid email address")
        return v

    @field_validator("password")
    @classmethod
    def _password(cls, v: str) -> str:
        if not (re.search(r"[A-Za-z]", v) and re.search(r"\d", v)):
            raise ValueError("Password must contain letters and numbers")
        return v


class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str
    department: str
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Scenarios ----------
class Flag(BaseModel):
    id: str = Field(min_length=1, max_length=40)
    title: str = Field(min_length=1, max_length=120)
    detail: str = Field(default="", max_length=600)
    kind: Literal["red", "green"] = "red"
    target: Literal["body", "sender", "reply_to", "subject", "attachment"] = "body"


class Attachment(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    size: str = Field(default="12 KB", max_length=20)
    malicious: bool = False


class ScenarioIn(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    category: str = Field(min_length=2, max_length=60)
    difficulty: int = Field(default=1, ge=1, le=3)
    is_phishing: bool
    sender_name: str = Field(min_length=1, max_length=120)
    sender_email: str = Field(min_length=3, max_length=160)
    reply_to: str | None = Field(default=None, max_length=160)
    subject: str = Field(min_length=1, max_length=200)
    preview: str = Field(default="", max_length=240)
    body_html: str = Field(min_length=1, max_length=20000)
    received_at: str = Field(default="9:00 AM", max_length=30)
    attachments: list[Attachment] = []
    red_flags: list[Flag] = []
    explanation: str = Field(default="", max_length=2000)
    landing_type: Literal["credential", "payment", "download", "none"] = "none"
    landing_brand: str | None = Field(default=None, max_length=80)
    landing_color: str = Field(default="#2563eb", pattern=r"^#[0-9a-fA-F]{6}$")
    active: bool = True


class ScenarioAdminOut(ScenarioIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


class InboxItem(BaseModel):
    id: int
    sender_name: str
    sender_email: str
    subject: str
    preview: str
    received_at: str
    difficulty: int
    has_attachments: bool
    status: Literal["new", "opened", "answered"]
    result: dict | None = None


class EventIn(BaseModel):
    type: Literal["open", "link_click", "attachment_open"]
    meta: dict = {}


class AttemptIn(BaseModel):
    decision: Literal["report", "safe"]
    time_ms: int = Field(default=0, ge=0, le=3_600_000)


class SimSubmitIn(BaseModel):
    # Only the NAMES of fields the learner filled in. Values are never sent or stored.
    fields_filled: list[Literal["email", "password", "name", "card", "expiry", "cvv", "otp"]] = []


class UrlIn(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


class SenderIn(BaseModel):
    display_name: str = Field(default="", max_length=160)
    from_email: str = Field(min_length=3, max_length=200)
    reply_to: str | None = Field(default=None, max_length=200)
    trusted_domain: str = Field(default="brightwave.tech", max_length=120)


class RoleIn(BaseModel):
    role: Literal["learner", "admin"]
