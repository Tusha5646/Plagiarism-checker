from difflib import SequenceMatcher
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from preprocess import extract_text, clean, split_sentences


# Signal 1: TF-IDF cosine similarity
def tfidf_scores(query, references):
    docs = [clean(query)] + [clean(r) for r in references]
    matrix = TfidfVectorizer().fit_transform(docs)
    return cosine_similarity(matrix[0:1], matrix[1:])[0]


# Signal 2: n-gram (shingle) overlap
def shingles(text, n=3):
    words = clean(text).split()
    return {" ".join(words[i:i+n]) for i in range(len(words) - n + 1)}

def shingle_scores(query, references, n=3):
    q = shingles(query, n)
    scores = []
    for r in references:
        ref = shingles(r, n)
        scores.append(len(q & ref) / len(q) if q else 0.0)
    return scores


# Signal 3: sentence matching
def sentence_matches(query, reference, threshold=0.75):
    q_sents = split_sentences(query)
    r_sents = split_sentences(reference)
    r_clean = [clean(s) for s in r_sents]
    matches = []
    for qs in q_sents:
        qc = clean(qs)
        best_score, best_idx = 0.0, -1
        for i, rc in enumerate(r_clean):
            score = SequenceMatcher(None, qc, rc).ratio()
            if score > best_score:
                best_score, best_idx = score, i
        if best_score >= threshold:
            matches.append({
                "query_sentence": qs,
                "ref_sentence": r_sents[best_idx],
                "score": round(best_score, 3),
            })
    return matches

def span_score(query, reference, threshold=0.75):
    n = len(split_sentences(query))
    return len(sentence_matches(query, reference, threshold)) / n if n else 0.0


# Test
if __name__ == "__main__":
    files = sorted(Path("data/reference").glob("*.txt"))
    refs = [extract_text(f) for f in files]
    query = "Computers can learn from data using machine learning."

    print("tfidf:")
    for f, score in zip(files, tfidf_scores(query, refs)):
        print(f.name, round(float(score), 3))

    print("shingle:")
    for f, score in zip(files, shingle_scores(query, refs)):
        print(f.name, round(score, 3))

    print("sentence matches:")
    for f, r in zip(files, refs):
        print(f.name, round(span_score(query, r), 3))
        for m in sentence_matches(query, r):
            print("  ", m)
