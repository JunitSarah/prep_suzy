from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.models import User
from app.db.session import get_db
from app.schemas.preferences import PreferencesIn, PreferencesOut
from app.services import preference_service

router = APIRouter(prefix="/preferences", tags=["preferences"])


@router.get("", response_model=PreferencesOut)
def get_preferences(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return preference_service.load(db, user)


@router.put("", response_model=PreferencesOut)
def save_preferences(
    payload: PreferencesIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    preference_service.save(db, user, payload)
    return preference_service.load(db, user)