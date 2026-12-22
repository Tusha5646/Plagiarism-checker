import os
import tempfile

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from preprocess import extract_text
from spans import load_corpus, compare

app = FastAPI(title="Plagiarism Checker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://plagiarism-checker-tusha.netlify.app",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

CORPUS = load_corpus()

HIGH = 0.45    # chosen from evaluate.py results
MEDIUM = 0.15  # best F1 cutoff on the labeled test set


def risk_level(score):
    if score >= HIGH:
        return "high"
    if score >= MEDIUM:
        return "medium"
    return "low"


@app.get("/")
def home():
    return {"message": "Plagiarism Checker API. Open /docs to test."}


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