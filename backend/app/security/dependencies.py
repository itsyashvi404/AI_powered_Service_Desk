from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User, UserRole
from app.security.jwt import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

def get_current_user_optional(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User | None:
    """Extract user if JWT is present; returns None if unauthenticated."""
    if not token:
        return None
    token_data = decode_access_token(token)
    if not token_data or not token_data.email:
        return None
    return db.query(User).filter(User.email == token_data.email).first()

def get_current_user(
    user: User | None = Depends(get_current_user_optional)
) -> User:
    """Enforce mandatory authentication."""
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials or missing authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

def require_role(allowed_roles: list[UserRole]):
    """Role-Based Access Control (RBAC) dependency wrapper."""
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"User role '{current_user.role.value}' is not authorized for this operation."
            )
        return current_user
    return role_checker
