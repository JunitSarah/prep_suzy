import uuid

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import AppError, not_found
from app.db.models import CustomConcept, User
from app.repositories import concepts_repo
from app.schemas.concept import ConceptIn, ConceptUpdate

MAX_CONCEPTS = 50
DUPLICATE = AppError(409, "DUPLICATE_RESOURCE", "You already have a concept with this name.")


def create(db: Session, user: User, data: ConceptIn) -> CustomConcept:
    if concepts_repo.count_for_user(db, user.id) >= MAX_CONCEPTS:
        raise AppError(
            409, "CONCEPT_LIMIT_REACHED", f"You can keep up to {MAX_CONCEPTS} custom concepts."
        )
    if concepts_repo.find_by_name(db, user.id, data.name):
        raise DUPLICATE
    try:
        return concepts_repo.create(db, user.id, data.name, data.description)
    except IntegrityError:  # two requests at once
        db.rollback()
        raise DUPLICATE


def update(db: Session, user: User, concept_id: uuid.UUID, data: ConceptUpdate) -> CustomConcept:
    concept = concepts_repo.get(db, user.id, concept_id)
    if concept is None:
        raise not_found("Concept not found")
    changes = data.model_dump(exclude_unset=True)
    if changes.get("name") is None:
        changes.pop("name", None)
    if changes.get("description") is None:
        changes.pop("description", None)
    new_name = changes.get("name")
    if new_name and concepts_repo.find_by_name(db, user.id, new_name, exclude_id=concept.id):
        raise DUPLICATE
    try:
        return concepts_repo.update(db, concept, changes)
    except IntegrityError:
        db.rollback()
        raise DUPLICATE


def delete(db: Session, user: User, concept_id: uuid.UUID) -> None:
    concept = concepts_repo.get(db, user.id, concept_id)
    if concept is None:
        raise not_found("Concept not found")
    concepts_repo.delete_row(db, concept)