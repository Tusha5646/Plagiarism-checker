from pathlib import Path
from preprocess import extract_text, split_sentences
from similarity import tfidf_scores, shingle_scores, sentence_matches

WEIGHTS = {"tfidf": 0.3, "shingle": 0.3, "span": 0.4}


def load_corpus(folder="data/reference"):
    corpus = {}
    for f in sorted(Path(folder).iterdir()):
        if f.suffix.lower() in (".txt", ".pdf", ".docx"):
            corpus[f.name] = extract_text(f)
    return corpus


def compare(query, corpus, top_k=3):
    names = list(corpus)
    texts = [corpus[n] for n in names]
    tf = tfidf_scores(query, texts)
    sh = shingle_scores(query, texts)
    n_query = len(split_sentences(query))

    results = []
    for i, name in enumerate(names):
        spans = sentence_matches(query, texts[i])
        sp = len(spans) / n_query if n_query else 0.0
        overall = (WEIGHTS["tfidf"] * tf[i]
                   + WEIGHTS["shingle"] * sh[i]
                   + WEIGHTS["span"] * sp)
        results.append({
            "source": name,
            "overall_score": round(float(overall), 3),
            "metrics": {
                "tfidf": round(float(tf[i]), 3),
                "shingle": round(float(sh[i]), 3),
                "span": round(sp, 3),
            },
            "matched_spans": spans,
        })
    results.sort(key=lambda r: r["overall_score"], reverse=True)
    return results[:top_k]


if __name__ == "__main__":
    query = ("Machine learning lets computers learn from data. "
             "I went to the market yesterday.")
    for r in compare(query, load_corpus()):
        print(r["source"], r["overall_score"], r["metrics"])
        for m in r["matched_spans"]:
            print("   ", m)