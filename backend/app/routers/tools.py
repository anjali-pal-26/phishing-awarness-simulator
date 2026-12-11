from fastapi import APIRouter, Depends

from ..models import User
from ..schemas import SenderIn, UrlIn
from ..security import get_current_user
from ..services.analyzers import analyze_sender, analyze_url

router = APIRouter(prefix="/tools", tags=["Tools"])


@router.post("/analyze-url", summary="Explain the risk indicators in a URL")
def analyze_url_endpoint(body: UrlIn, user: User = Depends(get_current_user)):
    return analyze_url(body.url)


@router.post("/analyze-sender", summary="Check a sender address for spoofing signs")
def analyze_sender_endpoint(body: SenderIn, user: User = Depends(get_current_user)):
    return analyze_sender(body.display_name, body.from_email, body.reply_to, body.trusted_domain)
