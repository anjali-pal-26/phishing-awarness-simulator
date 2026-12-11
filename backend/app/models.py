from datetime import datetime, timezone

from sqlalchemy import (JSON, Boolean, DateTime, ForeignKey, Integer, String, Text,
                        UniqueConstraint)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(200))
    role: Mapped[str] = mapped_column(String(20), default="learner")  # learner | admin
    department: Mapped[str] = mapped_column(String(60), default="General")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    attempts: Mapped[list["Attempt"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    events: Mapped[list["Event"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Scenario(Base):
    """A simulated email. Phishing or legitimate."""
    __tablename__ = "scenarios"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(60))
    difficulty: Mapped[int] = mapped_column(Integer, default=1)  # 1 easy, 2 medium, 3 hard
    is_phishing: Mapped[bool] = mapped_column(Boolean)

    sender_name: Mapped[str] = mapped_column(String(120))
    sender_email: Mapped[str] = mapped_column(String(160))
    reply_to: Mapped[str | None] = mapped_column(String(160), nullable=True)
    subject: Mapped[str] = mapped_column(String(200))
    preview: Mapped[str] = mapped_column(String(240))
    body_html: Mapped[str] = mapped_column(Text)
    received_at: Mapped[str] = mapped_column(String(30), default="9:00 AM")

    attachments: Mapped[list] = mapped_column(JSON, default=list)   # [{name,size,malicious}]
    red_flags: Mapped[list] = mapped_column(JSON, default=list)     # [{id,title,detail,kind,target}]
    explanation: Mapped[str] = mapped_column(Text, default="")

    landing_type: Mapped[str] = mapped_column(String(20), default="none")  # credential|payment|download|none
    landing_brand: Mapped[str | None] = mapped_column(String(80), nullable=True)
    landing_color: Mapped[str] = mapped_column(String(20), default="#2563eb")

    active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Attempt(Base):
    """A learner's final verdict on a scenario (one per user per scenario)."""
    __tablename__ = "attempts"
    __table_args__ = (UniqueConstraint("user_id", "scenario_id", name="uq_attempt_user_scenario"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    scenario_id: Mapped[int] = mapped_column(ForeignKey("scenarios.id", ondelete="CASCADE"), index=True)
    decision: Mapped[str] = mapped_column(String(20))  # report | safe | compromised
    correct: Mapped[bool] = mapped_column(Boolean)
    clicked_link: Mapped[bool] = mapped_column(Boolean, default=False)
    opened_attachment: Mapped[bool] = mapped_column(Boolean, default=False)
    submitted_data: Mapped[bool] = mapped_column(Boolean, default=False)
    time_ms: Mapped[int] = mapped_column(Integer, default=0)
    points: Mapped[int] = mapped_column(Integer, default=0)
    breakdown: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    user: Mapped[User] = relationship(back_populates="attempts")
    scenario: Mapped[Scenario] = relationship()


class Event(Base):
    """Behavioural telemetry: opens, link clicks, attachment opens, data submissions."""
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    scenario_id: Mapped[int] = mapped_column(ForeignKey("scenarios.id", ondelete="CASCADE"), index=True)
    type: Mapped[str] = mapped_column(String(30))  # open | link_click | attachment_open | data_submit | report | mark_safe
    meta: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    user: Mapped[User] = relationship(back_populates="events")
    scenario: Mapped[Scenario] = relationship()
