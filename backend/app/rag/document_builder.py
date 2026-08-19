"""
Document Builders for standardizing text format before vector embedding.
"""

def build_ticket_document(
    ticket_id: int | str,
    title: str,
    description: str,
    category: str = "General",
    service: str = "General Support",
    resolution: str | None = None,
    comments: str | None = None
) -> str:
    """Build a normalized searchable text document representation of a support ticket."""
    doc_parts = [
        f"Ticket ID: {ticket_id}",
        f"Category: {category or 'General'}",
        f"Service: {service or 'General Support'}",
        f"Issue Title: {title}",
        f"Description: {description}"
    ]
    if comments:
        doc_parts.append(f"Comments: {comments}")
    if resolution:
        doc_parts.append(f"Resolution: {resolution}")
    
    return "\n".join(doc_parts)

def build_kb_document(
    article_id: int | str,
    title: str,
    content: str,
    category: str,
    service: str
) -> str:
    """Build a normalized searchable text document representation of a Knowledge Article."""
    return (
        f"Article ID: {article_id}\n"
        f"Title: {title}\n"
        f"Category: {category}\n"
        f"Service: {service}\n"
        f"Content:\n{content}"
    )
