from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole
from app.schemas.auth import UserCreate, UserLogin, Token, UserResponse
from app.security.password import hash_password, verify_password
from app.security.jwt import create_access_token
from app.utils.logger import get_logger

logger = get_logger("services.auth")

def register_user(db: Session, payload: UserCreate) -> UserResponse:
    """Register a new user with hashed password."""
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    logger.info(f"Registered new user: {user.email} with role {user.role.value}")
    return UserResponse.model_validate(user)

def authenticate_user(db: Session, payload: UserLogin) -> Token:
    """Authenticate email and password, returning JWT access token."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user.email, "role": user.role.value})
    user_resp = UserResponse.model_validate(user)
    logger.info(f"Authenticated user: {user.email}")
    return Token(access_token=access_token, token_type="bearer", user=user_resp)
