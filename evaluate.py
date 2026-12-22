import csv
from spans import load_corpus, compare
from preprocess import extract_text


def load_pairs(path="data/pairs.csv"):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def score_pairs(pairs, corpus):
    out = []
    for p in pairs:
        query = extract_text(f"data/queries/{p['query_file']}")
        results = compare(query, corpus, top_k=len(corpus))
        score = next(r["overall_score"] for r in results
                     if r["source"] == p["ref_file"])
        out.append((score, int(p["label"])))
    return out


def prf(scored, cutoff):
    tp = sum(1 for s, y in scored if s >= cutoff and y == 1)
    fp = sum(1 for s, y in scored if s >= cutoff and y == 0)
    fn = sum(1 for s, y in scored if s < cutoff and y == 1)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = (2 * precision * recall / (precision + recall)
          if precision + recall else 0.0)
    return precision, recall, f1


if __name__ == "__main__":
    from collections import Counter

    pairs = load_pairs()
    scored = score_pairs(pairs, load_corpus())

    print("pairs:", len(scored), "labels:", Counter(y for _, y in scored))
    print("max score:", max(s for s, _ in scored))

    print("\nlabel-1 pairs (asli copy):")
    for pair, (s, y) in zip(pairs, scored):
        if y == 1:
            print(pair["query_file"], pair["ref_file"], round(s, 3))

    print("\ncutoff  precision  recall  f1")
    for i in range(1, 20):
        c = i * 0.05
        prec, rec, f1 = prf(scored, c)
        print(f"{c:.2f}    {prec:.2f}       {rec:.2f}    {f1:.2f}")