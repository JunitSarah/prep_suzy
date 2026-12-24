import uuid

from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.db.models import User
from app.repositories import concepts_repo, preferences_repo, resumes_repo, topics_repo
from app.schemas.preferences import PreferencesIn, PreferencesOut


def _dedupe(items: list) -> list:
    return list(dict.fromkeys(items))


def save(db: Session, user: User, payload: PreferencesIn) -> None:
    topic_ids = _dedupe(payload.topic_ids)
    concept_ids = _dedupe(payload.concept_ids)

    if topic_ids and topics_repo.count_active(db, topic_ids) != len(topic_ids):
        raise AppError(422, "INVALID_SELECTION", "One or more selected topics do not exist.")
    if concept_ids and len(concepts_repo.owned_ids(db, user.id, concept_ids)) != len(concept_ids):
        raise AppError(422, "INVALID_SELECTION", "One or more selected concepts were not found.")

    resume_id = payload.resume_id
    excluded = _dedupe(payload.excluded_skills)

    if payload.source in ("resume", "both"):
        if resume_id is None:
            raise AppError(422, "RESUME_REQUIRED", "Choose a resume for this source.")
        resume = resumes_repo.get(db, user.id, resume_id)
        if resume is None or resume.status != "completed":
            raise AppError(
                422,
                "RESUME_NOT_CONFIRMED",
                "Choose a resume whose details you have confirmed.",
            )
    else:
        resume_id = None
        excluded = []

    if payload.source == "custom" and not topic_ids and not concept_ids:
        raise AppError(422, "NO_TOPICS_SELECTED", "Select at least one topic or custom concept.")

    preferences_repo.upsert(
        db,
        user.id,
        {
            "source": payload.source,
            "category": payload.category,
            "resume_id": resume_id,
            "topic_ids": [str(i) for i in topic_ids],
            "concept_ids": [str(i) for i in concept_ids],
            "excluded_skills": excluded,
            "difficulty": payload.difficulty,
            "question_style": payload.question_style,
            "question_count": payload.question_count,
            "answer_mode": payload.answer_mode,
        },
    )


def load(db: Session, user: User) -> PreferencesOut:
    row = preferences_repo.get(db, user.id)
    if row is None:
        return PreferencesOut(**PreferencesIn().model_dump(), is_saved=False)

    # Drop anything that was deleted since the setup was saved.
    topic_ids = [uuid.UUID(i) for i in row.topic_ids]
    concept_ids = [uuid.UUID(i) for i in row.concept_ids]
    live_topics = topics_repo.active_ids(db, topic_ids)
    live_concepts = concepts_repo.owned_ids(db, user.id, concept_ids)

    return PreferencesOut(
        source=row.source,
        category=row.category,
        resume_id=row.resume_id,
        topic_ids=[i for i in topic_ids if i in live_topics],
        concept_ids=[i for i in concept_ids if i in live_concepts],
        excluded_skills=row.excluded_skills,
        difficulty=row.difficulty,
        question_style=row.question_style,
        question_count=row.question_count,
        answer_mode=row.answer_mode,
        is_saved=True,
    )