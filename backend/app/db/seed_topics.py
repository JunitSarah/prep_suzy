from sqlalchemy import select

from app.db.models import Topic
from app.db.session import SessionLocal
from app.db.topic_data import TOPICS


def seed_topics() -> None:
    created = updated = 0
    ids: dict[str, object] = {}
    with SessionLocal() as db:
        for order, (slug, name, category, parent_slug, notes) in enumerate(TOPICS):
            parent_id = ids[parent_slug] if parent_slug else None
            topic = db.scalar(select(Topic).where(Topic.slug == slug))
            if topic is None:
                topic = Topic(slug=slug)
                db.add(topic)
                created += 1
            else:
                updated += 1
            topic.name = name
            topic.category = category
            topic.parent_id = parent_id
            topic.notes = notes
            topic.sort_order = order
            topic.is_active = True
            db.flush()
            ids[slug] = topic.id
        db.commit()
    print(f"Topics seeded: {created} created, {updated} updated.")


if __name__ == "__main__":
    seed_topics()