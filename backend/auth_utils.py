import os
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status, Request
from sqlmodel import Session as SQLSession, select
from datetime import datetime
from database import get_session
from models import User, Session as AuthSession

# Better Auth secret should be shared here
SECRET_KEY = os.getenv("BETTER_AUTH_SECRET", "change_me_in_production")
ALGORITHM = "HS256"

async def get_current_user(request: Request, session: SQLSession = Depends(get_session)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Try to get token from Authorization header (Bearer) or Cookie
    token = None
    auth_header = request.headers.get("Authorization")
    print(f"DEBUG: Auth Header: {auth_header}")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
    
    if not token:
        token = request.cookies.get("better-auth.session_token")
        print(f"DEBUG: Cookie 'better-auth.session_token': {token}")
        
    if not token:
        # Better Auth sometimes uses different cookie names or prefixes
        for cookie_name in request.cookies:
            if "session_token" in cookie_name:
                token = request.cookies.get(cookie_name)
                print(f"DEBUG: Found alternative cookie '{cookie_name}': {token}")
                break
        
    if not token:
        print("DEBUG: No token found in headers or cookies")
        raise credentials_exception

    print(f"DEBUG: Validating token: {token[:10]}...")

    # Better Auth cookie tokens are often signed and formatted as "token.signature"
    # We need only the raw token for the database lookup
    raw_token = token.split(".")[0]
    if raw_token != token:
        print(f"DEBUG: Extracted raw token: {raw_token[:10]}...")

    # Better Auth sessions are opaque tokens stored in the DB by default
    # Verify the token against the Session table
    db_session = session.exec(select(AuthSession).where(AuthSession.token == raw_token)).first()
    
    if not db_session:
        print(f"DEBUG: No session found in DB for token {raw_token[:10]}...")
        raise credentials_exception
        
    # Check if session is expired
    if db_session.expiresAt < datetime.utcnow():
        print(f"DEBUG: Session expired at {db_session.expiresAt}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    user_id = db_session.userId
        
    # Check if this user exists in our FastAPI database
    user = session.exec(select(User).where(User.id == user_id)).first()
    
    # If not, auto-provision them to satisfy the ForeignKey constraint for tasks
    if not user:
        # We don't have the email from the opaque token session lookup easily
        # but we can try to guess it or just use a placeholder
        provision_email = f"{user_id}@placeholder.com"
        print(f"DEBUG: User {user_id} not found, provisioning with {provision_email}")
        user = User(
            id=user_id, 
            name=user_id, 
            email=provision_email,
            emailVerified=True,
            createdAt=datetime.utcnow(),
            updatedAt=datetime.utcnow()
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        
    print(f"DEBUG: Returning user: {user.id} ({user.email})")
    return user
