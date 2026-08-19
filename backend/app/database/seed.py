from sqlalchemy.orm import Session

from app.database.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.ticket import Ticket, TicketStatus, TicketPriority
from app.security.password import hash_password
from app.rag.ingest_knowledge_base import ingest_knowledge_base_articles
from app.utils.logger import get_logger

logger = get_logger("database.seed")

DEFAULT_USERS = [
    {
        "name": "Standard Support User",
        "email": "user@digiplus.com",
        "password": "user123",
        "role": UserRole.USER
    },
    {
        "name": "Alex Tech - Support Engineer",
        "email": "engineer@digiplus.com",
        "password": "engineer123",
        "role": UserRole.SUPPORT_ENGINEER
    },
    {
        "name": "System Administrator",
        "email": "admin@digiplus.com",
        "password": "admin123",
        "role": UserRole.ADMIN
    }
]

DEFAULT_SEED_TICKETS = [
    {
        "ticket_number": "INC-1001",
        "title": "Cannot connect to VPN after password change",
        "description": "I updated my corporate password 20 minutes ago. Now Cisco AnyConnect VPN fails to authenticate with an invalid credentials error.",
        "status": TicketStatus.WAITING_FOR_ENGINEER,
        "priority": TicketPriority.P2,
        "category": "Network & VPN",
        "service": "VPN",
        "ai_summary": "User experiencing VPN authentication failure following domain password update.",
        "ai_confidence": 0.91
    },
    {
        "ticket_number": "INC-1002",
        "title": "Microsoft Outlook desktop client stuck on Disconnected status",
        "description": "My Outlook emails are stuck in the Outbox folder. The bottom bar says Disconnected.",
        "status": TicketStatus.NEW,
        "priority": TicketPriority.P3,
        "category": "Email & Collaboration",
        "service": "Outlook",
        "ai_summary": "Outlook desktop client disconnectivity and Outbox sync lock.",
        "ai_confidence": 0.85
    },
    {
        "ticket_number": "INC-1003",
        "title": "Permission Denied when opening internal SharePoint Finance report",
        "description": "HTTP 403 Forbidden error when accessing the Q3 quarterly financial report site.",
        "status": TicketStatus.WAITING_FOR_ENGINEER,
        "priority": TicketPriority.P2,
        "category": "Identity & Access",
        "service": "Access Permission",
        "ai_summary": "Access permission error for internal intranet portal.",
        "ai_confidence": 0.88
    }
]

def seed_database():
    """Seed initial users, default tickets, and ingest knowledge base articles if empty."""
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    # Check if users already exist
    user_count = db.query(User).count()
    if user_count == 0:
        logger.info("Seeding default user accounts...")
        for user_data in DEFAULT_USERS:
            user = User(
                name=user_data["name"],
                email=user_data["email"],
                password_hash=hash_password(user_data["password"]),
                role=user_data["role"]
            )
            db.add(user)
        db.commit()

    # Check if tickets already exist
    ticket_count = db.query(Ticket).count()
    if ticket_count == 0:
        logger.info("Seeding default incident tickets...")
        user_obj = db.query(User).filter(User.email == "user@digiplus.com").first()
        user_id = user_obj.id if user_obj else None
        
        for t_data in DEFAULT_SEED_TICKETS:
            ticket = Ticket(
                ticket_number=t_data["ticket_number"],
                title=t_data["title"],
                description=t_data["description"],
                status=t_data["status"],
                priority=t_data["priority"],
                category=t_data["category"],
                service=t_data["service"],
                ai_summary=t_data["ai_summary"],
                ai_confidence=t_data["ai_confidence"],
                created_by=user_id
            )
            db.add(ticket)
        db.commit()

    db.close()
