"""Text clean-up applied before classification (FYP-14).

Personal details (emails, phone numbers, CNIC numbers, links) are replaced with placeholders,
so they never reach the model and are never stored by this service.
"""
import re

_URL = re.compile(r"https?://\S+|www\.\S+", re.I)
_EMAIL = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b")
_CNIC = re.compile(r"\b\d{5}-?\d{7}-?\d\b")
_PHONE = re.compile(r"(?:\+92|0)3\d{2}[- ]?\d{7}\b")
_SPACE = re.compile(r"\s+")


def normalise(text: str) -> str:
    """Lower-case the text, mask personal details and collapse whitespace."""
    text = _URL.sub(" link ", text)
    text = _EMAIL.sub(" email ", text)
    text = _CNIC.sub(" cnic ", text)
    text = _PHONE.sub(" phone ", text)
    return _SPACE.sub(" ", text.lower()).strip()
