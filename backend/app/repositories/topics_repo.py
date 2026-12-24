import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import Topic


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def list_active(db: Session, category: str | None = None, query: str | None = None) -> list[Topic]:
    stmt = select(Topic).where(Topic.is_active.is_(True))
    if category:
        stmt = stmt.where(Topic.category == category)
    if query and query.strip():
        pattern = f"%{_escape_like(query.strip())}%"
        stmt = stmt.where(Topic.name.ilike(pattern, escape="\\"))
    return list(db.scalars(stmt.order_by(Topic.sort_order)))


def count_active(db: Session, ids: list[uuid.UUID]) -> int:
    if not ids:
        return 0
    return (
        db.scalar(
            select(func.count()).select_from(Topic).where(Topic.id.in_(ids), Topic.is_active.is_(True))
        )
        or 0
    )


def active_ids(db: Session, ids: list[uuid.UUID]) -> set[uuid.UUID]:
    if not ids:
        return set()
    return set(db.scalars(select(Topic.id).where(Topic.id.in_(ids), Topic.is_active.is_(True))))