import re
from pathlib import Path
import pdfplumber
from docx import Document

def extract_text(path):
    ext = Path(path).suffix.lower()
    if ext == ".pdf":
        with pdfplumber.open(path) as pdf:
            return "\n".join(p.extract_text() or "" for p in pdf.pages)
    if ext == ".docx":
        return "\n".join(p.text for p in Document(path).paragraphs)
    if ext == ".txt":
        return Path(path).read_text(encoding="utf-8")
    raise ValueError(f"Unsupported file: {ext}")

def clean(text):
    text = re.sub(r"[^\w\s]", " ", text.lower())
    return re.sub(r"\s+", " ", text).strip()

def split_sentences(text):
    text = re.sub(r"\s+", " ", text)
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
if __name__ == "__main__":
    text = extract_text("data/reference/source1.txt")
    for s in split_sentences(text):
        print(s, "->", clean(s))