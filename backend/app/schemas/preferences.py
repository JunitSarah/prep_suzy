import uuid
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

SkillName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class PreferencesIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: Literal["resume", "custom", "both"] = "custom"
    category: Literal["hr", "technical", "project", "mixed"] = "mixed"
    resume_id: uuid.UUID | None = None
    topic_ids: list[uuid.UUID] = Field(default_factory=list, max_length=20)
    concept_ids: list[uuid.UUID] = Field(default_factory=list, max_length=20)
    excluded_skills: list[SkillName] = Field(default_factory=list, max_length=60)
    difficulty: Literal["easy", "medium", "hard", "mixed"] = "medium"
    question_style: Literal[
        "conceptual", "scenario", "project_deep_dive", "behavioural", "mixed"
    ] = "mixed"
    question_count: int = Field(default=5, ge=1, le=15)
    answer_mode: Literal["mcq", "text"] = "mcq"  # "voice" is added in Phase 8


class PreferencesOut(PreferencesIn):
    is_saved: bool