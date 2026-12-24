import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import CustomConcept


def list_for_user(db: Session, user_id: uuid.UUID) -> list[CustomConcept]:
    return list(
        db.scalars(
            select(CustomConcept)
            .where(CustomConcept.user_id == user_id)
            .order_by(CustomConcept.created_at)
        )
    )


def get(db: Session, user_id: uuid.UUID, concept_id: uuid.UUID) -> CustomConcept | None:
    return db.scalar(
        select(CustomConcept).where(CustomConcept.id == concept_id, CustomConcept.user_id == user_id)
    )


def count_for_user(db: Session, user_id: uuid.UUID) -> int:
    return (
        db.scalar(
            select(func.count()).select_from(CustomConcept).where(CustomConcept.user_id == user_id)
        )
        or 0
    )


def find_by_name(
    db: Session, user_id: uuid.UUID, name: str, exclude_id: uuid.UUID | None = None
) -> CustomConcept | None:
    stmt = select(CustomConcept).where(
        CustomConcept.user_id == user_id, func.lower(CustomConcept.name) == name.lower()
    )
    if exclude_id is not None:
        stmt = stmt.where(CustomConcept.id != exclude_id)
    return db.scalar(stmt)


def create(db: Session, user_id: uuid.UUID, name: str, description: str) -> CustomConcept:
    concept = CustomConcept(user_id=user_id, name=name, description=description)
    db.add(concept)
    db.commit()
    db.refresh(concept)
    return concept


def update(db: Session, concept: CustomConcept, data: dict) -> CustomConcept:
    for field, value in data.items():
        setattr(concept, field, value)
    db.commit()
    db.refresh(concept)
    return concept


def delete_row(db: Session, concept: CustomConcept) -> None:
    db.delete(concept)
    db.commit()


def owned_ids(db: Session, user_id: uuid.UUID, ids: list[uuid.UUID]) -> set[uuid.UUID]:
    if not ids:
        return set()
    return set(
        db.scalars(
            select(CustomConcept.id).where(CustomConcept.user_id == user_id, CustomConcept.id.in_(ids))
        )
    )