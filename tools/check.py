"""Check references, progress-free course data and the complete audio inventory."""
import base64
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read_course():
    return json.loads((ROOT / "data/course.json").read_text(encoding="utf-8"))


def required_clips(book):
    clips = set()

    def add(*items):
        clips.update(x for x in items if x)

    for day in book["days"]:
        for word, _, forms in day["w"] + day["e"]:
            add(word, *forms)
        for grammar in day["g"]:
            add(grammar["k"])
        for pair in day["p"]:
            add(pair["k"], pair["cue"])
    for task in book["days"] + book["exams"]:
        for speaker, line, _ in task["l"]["r"]:
            add(speaker + "|" + line)
        for _, line, _ in task["r"]["r"]:
            add(line)
        for section in ("l", "r"):
            for prompt in task[section]["q"]:
                add(prompt["k"])
    for x in book["units"] + book["combos"]:
        add(x[3])
    for x in book["abc"]:
        add(x[1], x[2])
    for x in book["pairs"]:
        add(*x)
    for x in book["rules"]:
        add(x[1])
    return clips


def load_audio(book):
    clips = {}
    index = book["audio"]
    assert required_clips(book) == set(index), "incomplete audio index"
    for path in sorted((ROOT / "audio").glob("*.json")):
        pack = json.loads(path.read_text(encoding="utf-8"))
        for text, data in pack.items():
            assert index[text] == path.stem and text not in clips, path
            assert len(base64.b64decode(data, validate=True)) > 200, text
        clips.update(pack)
    assert set(clips) == set(index), "missing voice files"
    for d in book["days"]:
        key = "day%02d" % d["n"]
        track = (ROOT / "lectures" / (key + ".mp3")).read_bytes()
        assert len(track) > 10000, key
        clips[key] = base64.b64encode(track).decode("ascii")
    return clips


def validate(book):
    assert set(book) == {"days", "units", "exams", "abc", "combos", "pairs", "rules", "z", "unique", "audio"}
    assert len(book["units"]) == 34 and len(book["days"]) == 68
    assert [e["v"] for e in book["exams"]] == ["1A", "1B", "2A", "2B"]
    cards = (ROOT / "vocabulary.tsv").read_text("utf-8-sig").splitlines()
    assert len(cards) == 1361 and all(len(row.split("\t")) == 11 for row in cards)
    words = set()
    for n, d in enumerate(book["days"], 1):
        assert d["n"] == n and len(d["w"]) == 20 and 3 <= len(d["e"]) <= 5, n
        assert d["u"] == (n + 1) // 2 - (16 if n > 32 else 0), n
        assert d["v"] == ("1A" if n <= 16 else "1B" if n <= 32 else "2A" if n <= 50 else "2B")
        assert len(d["p"]) == 10 and len(d["q"]) == 30, n
        assert Counter(q["t"] for q in d["q"]) == dict(h=6, p=10, g=2, s=4, l=4, r=4)
        assert [i for q in d["q"] if q["t"] == "p" for i in q["w"]] == list(range(20)), n
        for q in d["q"]:
            if q["t"] == "s":
                assert sorted(q["a"].split()) == sorted(q["o"]), (n, q)
            else:
                assert 0 <= q["a"] < len(q["o"]) and len(q["o"]) == len(set(q["o"])), (n, q)
        for i, (k, z, forms) in enumerate(d["w"]):
            assert k and z
            words.add(k)
            row = cards[(n - 1) * 20 + 1 + i].split("\t")
            assert row[:5] == [d["v"], str(d["u"]), str(n), k, z], (n, i)
            assert [x for x in row[5:9] if x] == [x for x in forms if x], (n, i)
            pair = d["p"][i // 2]
            assert row[9:] == [(pair["cue"] + " " + pair["k"]).strip(), pair["z"]], (n, i)
        talk = d["talk"]
        assert len(talk["m"]) == len(talk["k"]) == len(talk["z"]) == 7
        assert talk["m"][5][0] - talk["m"][4][1] >= 4, n
    assert len(words) == book["unique"]
    for d in book["days"] + book["exams"]:
        assert {line[0] for line in d["l"]["r"]} == {"남", "여"}
        for part in ("l", "r"):
            assert len(d[part]["q"]) == (4 if "w" in d else 5)
            assert all(k and z for _, k, z in d[part]["r"])
            for q in d[part]["q"]:
                assert q["k"] and q["z"]
                if "w" not in d:
                    assert 0 <= q["a"] < len(q["o"]) == len(q["cn"]) and q["tip"]


if __name__ == "__main__":
    course = read_course()
    validate(course)
    audio = load_audio(course)
    print("OK: 34 lessons, 68 days, 1,360 cards, 2,040 exercises, 40 checkpoint questions,", len(audio), "audio clips")
