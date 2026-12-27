from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase_auth.errors import AuthApiError

from use_supabase import use_supabase

supabase = use_supabase()
bearer = HTTPBearer()

def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    """Verifies the Supabase access token and returns the user's id (same as profiles.id)."""
    try:
        response = supabase.auth.get_user(credentials.credentials)
    except AuthApiError:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return response.user.id
