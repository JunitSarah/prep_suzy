import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import InterviewPreference


def get(db: Session, user_id: uuid.UUID) -> InterviewPreference | None:
    return db.scalar(select(InterviewPreference).where(InterviewPreference.user_id == user_id))


def upsert(db: Session, user_id: uuid.UUID, values: dict) -> InterviewPreference:
    row = get(db, user_id)
    if row is None:
        row = InterviewPreference(user_id=user_id, **values)
        db.add(row)
    else:
        for key, value in values.items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row