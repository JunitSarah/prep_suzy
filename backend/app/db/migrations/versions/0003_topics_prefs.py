"""topics, custom concepts, interview preferences

Revision ID: 0003
Revises: 0002
Create Date: 2026-11-26
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

EMPTY_LIST = sa.text("'[]'::jsonb")


def upgrade() -> None:
    op.create_table(
        "topics",
        sa.Column("id", sa.Uuid(), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("slug", sa.String(80), nullable=False, unique=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("category", sa.String(20), nullable=False),
        sa.Column("parent_id", sa.Uuid(), sa.ForeignKey("topics.id", ondelete="SET NULL")),
        sa.Column("notes", sa.String(300)),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_topics_parent_id", "topics", ["parent_id"])

    op.create_table(
        "custom_concepts",
        sa.Column("id", sa.Uuid(), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("description", sa.String(500), nullable=False, server_default=""),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_custom_concepts_user_id", "custom_concepts", ["user_id"])
    # one concept name per user, ignoring upper/lower case
    op.create_index(
        "uq_custom_concepts_user_name",
        "custom_concepts",
        ["user_id", sa.text("lower(name)")],
        unique=True,
    )

    op.create_table(
        "interview_preferences",
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("source", sa.String(10), nullable=False, server_default="custom"),
        sa.Column("category", sa.String(10), nullable=False, server_default="mixed"),
        sa.Column("resume_id", sa.Uuid(), sa.ForeignKey("resumes.id", ondelete="SET NULL")),
        sa.Column("topic_ids", postgresql.JSONB(), nullable=False, server_default=EMPTY_LIST),
        sa.Column("concept_ids", postgresql.JSONB(), nullable=False, server_default=EMPTY_LIST),
        sa.Column("excluded_skills", postgresql.JSONB(), nullable=False, server_default=EMPTY_LIST),
        sa.Column("difficulty", sa.String(10), nullable=False, server_default="medium"),
        sa.Column("question_style", sa.String(20), nullable=False, server_default="mixed"),
        sa.Column("question_count", sa.Integer(), nullable=False, server_default="5"),
        sa.Column("answer_mode", sa.String(10), nullable=False, server_default="mcq"),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )

    for table in ("topics", "custom_concepts", "interview_preferences"):
        op.execute(f"ALTER TABLE public.{table} ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("interview_preferences")
    op.drop_table("custom_concepts")
    op.drop_table("topics")