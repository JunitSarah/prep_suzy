from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.models import User
from app.db.session import get_db
from app.repositories import topics_repo
from app.schemas.topic import TopicOut

router = APIRouter(prefix="/topics", tags=["topics"])


@router.get("", response_model=list[TopicOut])
def list_topics(
    category: Literal["hr", "technical", "project"] | None = None,
    q: str | None = Query(default=None, max_length=50),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return topics_repo.list_active(db, category, q)