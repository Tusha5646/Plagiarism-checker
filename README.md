# Plagiarism Checker

A multi-signal plagiarism detection system. It compares an uploaded document
(.txt, .pdf, .docx) against a reference corpus and shows which sources and
which sentences matched. The NLP and scoring logic is written in Python
(FastAPI backend); the React frontend is only the user interface.

## How it works
Three signals are combined into one score:
1. **TF-IDF cosine similarity**: overall term overlap with each reference document.
2. **N-gram (shingle) overlap**: exact copied phrases (3-word shingles, containment score).
3. **Sentence matching**: copied sentences inside longer text, with the matching
   source sentence shown side by side.

Weights: 0.3 / 0.3 / 0.4 (not tuned yet).

Modules: `preprocess.py` (text extraction, cleaning, sentence split),
`similarity.py` (the three signals), `spans.py` (combines signals, returns top
sources and matched sentences), `evaluate.py` (precision / recall / F1 over
cutoffs), `api.py` (FastAPI).

## Evaluation
Tested on 72 labeled pairs (16 copied, 56 not copied) over 8 topics.
Best cutoff: **0.15** -> precision 1.00, recall 0.94, F1 0.97.
Risk bands: high >= 0.45, medium >= 0.15, low below 0.15.

Run it yourself: `python evaluate.py`

## Limitations
- The test set is small and was written by me, and the cutoff was chosen on the
  same data, so these numbers are optimistic.
- Heavily reworded text is detected poorly (one edited query scored only 0.11).
  Embedding-based similarity would be the next step.
- It only compares against the documents in `data/reference/`, not the internet.
- The score is not a percentage of copied text. A similarity score is a signal
  for human review, not a final judgment.

## Run
Backend:
```
pip install scikit-learn pdfplumber python-docx fastapi uvicorn python-multipart
uvicorn api:app --reload
```
Frontend (in a second terminal):
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. API docs: http://127.0.0.1:8000/docs

## Screenshot
![UI](screenshot.png)
