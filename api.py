import os
import tempfile
from fastapi import FastAPI, UploadFile, File, HTTPException
from preprocess import extract_text
from spans import load_corpus, compare
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Plagiarism Checker")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
CORPUS = load_corpus()

HIGH = 0.45    # placeholder: evaluate.py ke table se tay karo
MEDIUM = 0.15  # placeholder


def risk_level(score):
    if score >= HIGH:
        return "high"
    if score >= MEDIUM:
        return "medium"
    return "low"


@app.get("/health")
def health():
    return {"status": "ok", "reference_docs": len(CORPUS)}


@app.post("/check")
async def check(file: UploadFile = File(...)):
    suffix = os.path.splitext(file.filename)[1].lower()
    if suffix not in (".txt", ".pdf", ".docx"):
        raise HTTPException(400, "Only .txt, .pdf, .docx allowed")

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(await file.read())
        path = tmp.name
    try:
        query = extract_text(path)
    finally:
        os.remove(path)

    if not query.strip():
        raise HTTPException(422, "No text found in file")

    results = compare(query, CORPUS, top_k=3)
    overall = results[0]["overall_score"] if results else 0.0
    return {
        "overall_score": overall,
        "risk_level": risk_level(overall),
        "top_sources": results,
    }