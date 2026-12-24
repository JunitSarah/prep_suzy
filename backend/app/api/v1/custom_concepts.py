import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.models import User
from app.db.session import get_db
from app.repositories import concepts_repo
from app.schemas.concept import ConceptIn, ConceptOut, ConceptUpdate
from app.services import concept_service

router = APIRouter(prefix="/custom-concepts", tags=["custom concepts"])


@router.get("", response_model=list[ConceptOut])
def list_concepts(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return concepts_repo.list_for_user(db, user.id)


@router.post("", response_model=ConceptOut, status_code=201)
def create_concept(
    payload: ConceptIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return concept_service.create(db, user, payload)


@router.patch("/{concept_id}", response_model=ConceptOut)
def update_concept(
    concept_id: uuid.UUID,
    payload: ConceptUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return concept_service.update(db, user, concept_id, payload)


@router.delete("/{concept_id}", status_code=204)
def delete_concept(
    concept_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    concept_service.delete(db, user, concept_id)