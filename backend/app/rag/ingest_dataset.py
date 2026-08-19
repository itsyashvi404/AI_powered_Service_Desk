import os
import json
from pathlib import Path
from datasets import load_dataset

from app.config import settings
from app.rag.document_builder import build_ticket_document
from app.rag.vector_store import get_ticket_vector_store
from app.utils.logger import get_logger

logger = get_logger("rag.ingest_dataset")

# Fallback dataset records in case network is disconnected or dataset schema shifts
FALLBACK_HUGGINGFACE_TICKETS = [
    {
        "ticket_id": 101,
        "title": "VPN connection fails after corporate password reset",
        "description": "User changed domain password yesterday. Now Cisco AnyConnect fails authentication with invalid credentials error.",
        "category": "Network & VPN",
        "service": "VPN",
        "comments": "User attempted re-entering password 5 times.",
        "resolution": "Cleared saved credentials in Cisco AnyConnect profile and re-authenticated with updated AD password."
    },
    {
        "ticket_id": 102,
        "title": "Laptop running extremely slow during Teams video calls",
        "description": "Lenovo ThinkPad CPU throttles to 100% when screen sharing in Microsoft Teams.",
        "category": "Endpoint Hardware & OS",
        "service": "Laptop Performance",
        "comments": "Multiple browser tabs open simultaneously.",
        "resolution": "Disabled hardware acceleration in Teams settings and closed background Chrome instances."
    },
    {
        "ticket_id": 103,
        "title": "Outlook disconnected and emails stuck in Outbox",
        "description": "Microsoft Outlook desktop app shows Disconnected in status bar.",
        "category": "Email & Collaboration",
        "service": "Outlook",
        "comments": "User verified internet connection is active.",
        "resolution": "Toggled Work Offline setting under Send/Receive tab and restarted Outlook."
    },
    {
        "ticket_id": 104,
        "title": "Unable to access internal SharePoint finance portal",
        "description": "HTTP 403 Forbidden error when opening finance report site.",
        "category": "Identity & Access",
        "service": "Access Permission",
        "comments": "User joined finance team last week.",
        "resolution": "Added user account to AD Security Group 'SG-Finance-ReadAccess' and refreshed Kerberos token."
    },
    {
        "ticket_id": 105,
        "title": "Corporate Wi-Fi network keeps disconnecting every 5 minutes",
        "description": "Dell XPS laptop drops connection to Corp-Secure SSID continuously.",
        "category": "Network & VPN",
        "service": "WiFi",
        "comments": "Other colleagues in same room have stable connection.",
        "resolution": "Updated Intel Wi-Fi 6E driver to latest version via Device Manager."
    }
]

def ingest_huggingface_dataset(sample_size: int = 400) -> int:
    """Load, normalize, embed, and index Hugging Face help desk ticket dataset into FAISS."""
    logger.info("Starting Hugging Face dataset ingestion process...")
    raw_dir = settings.DATA_DIR / "raw" / "huggingface"
    os.makedirs(raw_dir, exist_ok=True)
    
    ticket_store = get_ticket_vector_store()
    records = []

    try:
        logger.info("Attempting to load 'mindweave/help-desk-tickets' from Hugging Face Hub...")
        dataset = load_dataset("mindweave/help-desk-tickets", split="train")
        logger.info(f"Loaded Hugging Face dataset with {len(dataset)} records.")
        
        # Save raw snapshot to disk
        raw_cache_file = raw_dir / "raw_tickets.json"
        raw_data = [dict(item) for item in list(dataset)[:sample_size]]
        raw_cache_file.write_text(json.dumps(raw_data, indent=2), encoding="utf-8")
        
        for idx, row in enumerate(raw_data):
            t_id = row.get("ticket_id") or row.get("id") or (idx + 1000)
            title = row.get("title") or row.get("subject") or row.get("issue") or "Technical Issue"
            description = row.get("description") or row.get("body") or row.get("text") or ""
            category = row.get("category") or row.get("topic") or "General Support"
            service = row.get("service") or row.get("sub_category") or "IT Desk"
            comments = row.get("comments") or row.get("notes") or ""
            resolution = row.get("resolution") or row.get("solution") or row.get("answer") or ""

            records.append({
                "ticket_id": str(t_id),
                "title": str(title),
                "description": str(description),
                "category": str(category),
                "service": str(service),
                "comments": str(comments),
                "resolution": str(resolution)
            })

    except Exception as e:
        logger.warning(f"Could not load Hugging Face dataset online: {e}. Falling back to default curated ticket dataset.")
        records = FALLBACK_HUGGINGFACE_TICKETS

    documents = []
    metadatas = []
    
    for item in records:
        doc_str = build_ticket_document(
            ticket_id=item["ticket_id"],
            title=item["title"],
            description=item["description"],
            category=item["category"],
            service=item["service"],
            resolution=item.get("resolution"),
            comments=item.get("comments")
        )
        documents.append(doc_str)
        metadatas.append({
            "type": "HISTORICAL_TICKET",
            "ticket_id": item["ticket_id"],
            "title": item["title"],
            "category": item["category"],
            "service": item["service"],
            "description": item["description"][:200],
            "resolution": item.get("resolution", "")
        })

    if documents:
        ticket_store.add_documents(documents, metadatas)
        logger.info(f"Successfully ingested and indexed {len(documents)} historical support tickets.")

    return len(documents)

if __name__ == "__main__":
    ingest_huggingface_dataset()
