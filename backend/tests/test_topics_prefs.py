import pytest
from pydantic import ValidationError

from app.db.topic_data import TOPICS
from app.schemas.concept import ConceptIn
from app.schemas.preferences import PreferencesIn

CATEGORIES = {"hr", "technical", "project"}


def test_topic_catalogue_is_consistent():
    assert 40 <= len(TOPICS) <= 80
    slugs = [t[0] for t in TOPICS]
    assert len(slugs) == len(set(slugs)), "duplicate slug"

    seen: dict[str, str] = {}
    for slug, name, category, parent, _notes in TOPICS:
        assert name.strip() and category in CATEGORIES
        if parent is not None:
            assert parent in seen, f"{slug}: parent must appear earlier in the list"
            assert seen[parent] == category, f"{slug}: category must match its group"
        seen[slug] = category


def test_every_group_has_topics():
    groups = {t[0] for t in TOPICS if t[3] is None}
    used = {t[3] for t in TOPICS if t[3] is not None}
    assert groups <= used


def test_preferences_defaults():
    p = PreferencesIn()
    assert (p.source, p.category, p.difficulty, p.question_count, p.answer_mode) == (
        "custom", "mixed", "medium", 5, "mcq",
    )


@pytest.mark.parametrize(
    "bad",
    [
        {"source": "everything"},
        {"question_count": 0},
        {"question_count": 16},
        {"answer_mode": "voice"},
        {"difficulty": "impossible"},
        {"role": "admin"},  # unknown fields are rejected
    ],
)
def test_preferences_reject_bad_values(bad):
    with pytest.raises(ValidationError):
        PreferencesIn(**bad)


def test_concept_name_is_trimmed_and_cannot_be_blank():
    assert ConceptIn(name="  Event loop  ").name == "Event loop"
    with pytest.raises(ValidationError):
        ConceptIn(name="   ")
    with pytest.raises(ValidationError):
        ConceptIn(name="x" * 101)