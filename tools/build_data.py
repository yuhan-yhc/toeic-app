"""Build the word data the app ships with.

Inputs (tools/raw/, see tools/README.md for download URLs):
  NGSL_12_stats.csv, TSL_12_stats.csv   word lists (CC BY-SA 4.0)
  ecdict.csv                             English-Chinese dictionary (MIT)
  cmudict.dict                           American pronunciations (BSD)
  cmn.txt                                Tatoeba EN-ZH sentence pairs (CC BY 2.0 FR)

Outputs (public/data/):
  words.json   study list: NGSL + TSL, with Chinese, stress, respelling, example
  dict.json    larger lookup dictionary for the "add your own word" feature

Run:  python3 tools/build_data.py
"""
import csv
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import opencc
import pyphen

sys.path.insert(0, str(Path(__file__).parent))
from toeic_meanings import TOEIC_MEANINGS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "tools" / "raw"
OUT = ROOT / "public" / "data"

MANUAL_DEFS = {  # ECDICT has no usable entry for these
    "mister": [["n.", "先生（Mr. 的全寫）"]],
    "fax": [["n.", "傳真"], ["v.", "傳真"]],
    "résumé": [["n.", "履歷（表）"]],
    "reschedule": [["v.", "重新安排時間、改期"]],
    "laptop": [["n.", "筆記型電腦"]],
    "attendee": [["n.", "出席者、參加者"]],
    "café": [["n.", "咖啡廳、小餐館"]],
    "download": [["v.", "下載"], ["n.", "下載（的檔案）"]],
    "affordable": [["adj.", "（價格）負擔得起的"]],
    "login": [["n.", "登入"]],
    "north": [["n.", "北方"], ["adj.", "北方的"], ["adv.", "向北"]],
    "internet": [["n.", "網際網路"]],
    "polish": [["v.", "擦亮、潤飾"], ["n.", "亮光劑"]],
    "entrée": [["n.", "主菜"]],
    "distractor": [["n.", "（選擇題中的）誘答選項"]],
    "vend": [["v.", "販賣（vending machine 販賣機）"]],
    "fundraise": [["v.", "募款"]],
    "repairperson": [["n.", "修理人員"]],
    "housekeep": [["v.", "管理家務"]],
    "by-law": [["n.", "（公司、組織的）章程、細則"]],
}

MANUAL_PRON = {  # not in CMUdict
    "e-book": {"r": "EE-buuk", "n": 2, "st": 0},
    "résumé": {"r": "REZ-oo-may", "n": 3, "st": 0},
    "café": {"r": "ka-FAY", "n": 2, "st": 1},
    "entrée": {"r": "ON-tray", "n": 2, "st": 0},
    "ice cream": {"r": "EYESS kreem", "n": 2, "st": 0},
    "distractor": {"r": "di-STRAK-tər", "n": 3, "st": 1},
    "vend": {"r": "VEND", "n": 1, "st": 0},
    "fundraise": {"r": "FUND-rayz", "n": 2, "st": 0},
    "repairperson": {"r": "ri-PAIR-pur-sən", "n": 4, "st": 1},
    "housekeep": {"r": "HOWSS-keep", "n": 2, "st": 0},
    "by-law": {"r": "BY-law", "n": 2, "st": 0},
}

SKIP_TOP_NGSL = 100  # the, be, and, of ... function words nobody needs a card for
DICT_FREQ_LIMIT = 30000
EXAM_TAGS = {"cet4", "cet6", "ky", "toefl", "ielts", "gre"}

cc = opencc.OpenCC("s2twp")
hyph = pyphen.Pyphen(lang="en_US", left=1, right=1)

# ---------------------------------------------------------------- Chinese ---

POS_MAP = {
    "n": "n.", "v": "v.", "vt": "v.", "vi": "v.", "a": "adj.", "adj": "adj.",
    "ad": "adv.", "adv": "adv.", "prep": "prep.", "conj": "conj.", "pron": "pron.",
    "art": "art.", "num": "num.", "int": "int.", "interj": "int.", "aux": "aux.",
    "abbr": "abbr.", "pl": "n.",
}
KEEP_DOMAINS = {"经": "商", "商": "商", "法": "法"}
FORM_NOTE = re.compile(r"(过去式|过去分词|现在分词|复数|第三人称|比较级|最高级)")
LINE_RE = re.compile(r"^([a-z]+)\.\s*(.*)$")
DOMAIN_RE = re.compile(r"^\[(.+?)\]\s*(.*)$")


def zh(s: str) -> str:
    s = cc.convert(s)
    return s.replace("質量", "品質")


def split_meanings(s: str) -> list[str]:
    parts = re.split(r"\s*[,，;；]\s*", s)
    return [p.strip() for p in parts if p.strip()]


def clean_defs(word: str, translation: str, max_per_pos: int = 5) -> list[list[str]]:
    """'n. 地址, 演说\\nvt. 发表' -> [['n.', '地址、演說'], ['v.', '發表']]"""
    by_pos: dict[str, list[str]] = {}
    fallback: list[str] = []
    for raw_line in translation.replace("\\n", "\n").split("\n"):
        line = raw_line.strip()
        if not line or FORM_NOTE.search(line):
            continue
        m = LINE_RE.match(line)
        if m and m.group(1) in POS_MAP:
            pos, body = POS_MAP[m.group(1)], m.group(2)
        else:
            d = DOMAIN_RE.match(line)
            if not d or d.group(1) not in KEEP_DOMAINS:
                if d and d.group(1) not in ("网络",):
                    fallback.extend(split_meanings(d.group(2)))
                if m or d:
                    continue
                pos, body = "", line  # untagged line (common for phrases)
            else:
                pos, body = KEEP_DOMAINS[d.group(1)], d.group(2)
        items = by_pos.setdefault(pos, [])
        for it in split_meanings(body):
            if it not in items:
                items.append(it)
    if not by_pos and fallback:
        by_pos[""] = list(dict.fromkeys(fallback))
    out = []
    for pos, items in by_pos.items():
        items = items[:max_per_pos]
        if items:
            text = zh("、".join(items))
            if word != "mass":
                text = text.replace("質量", "品質")
            out.append([pos, text])
    return out


FORM_LABELS = {"d": "過去式", "p": "過去分詞", "i": "現在分詞", "3": "第三人稱",
               "s": "複數", "r": "比較級", "t": "最高級"}


def parse_exchange(ex: str) -> dict[str, str]:
    out = {}
    for part in ex.split("/"):
        if ":" in part:
            k, v = part.split(":", 1)
            out[k] = v
    return out


def filter_forms(ex: dict[str, str], pos_set: set[str]) -> dict[str, str]:
    keep = set()
    if "n." in pos_set:
        keep |= {"s"}
    if "v." in pos_set:
        keep |= {"d", "p", "i", "3"}
    if "adj." in pos_set or "adv." in pos_set:
        keep |= {"r", "t"}
    return {k: v for k, v in ex.items() if k in keep}


def forms_list(ex: dict[str, str]) -> list[list[str]]:
    seen, out = set(), []
    for k in ["s", "d", "p", "i", "3", "r", "t"]:
        v = ex.get(k)
        if v and (k, v) not in seen:
            seen.add((k, v))
            out.append([FORM_LABELS[k], v])
    return out


# ---------------------------------------------------------- pronunciation ---

VOWELS = {"AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"}
SHORT = {"AE", "EH", "IH", "AH", "UH"}
ONSETS = {tuple(o.split()) for o in [
    "P R", "P L", "B R", "B L", "T R", "D R", "K R", "K L", "G R", "G L", "F R", "F L",
    "TH R", "SH R", "S P", "S T", "S K", "S M", "S N", "S L", "S W", "S F", "T W", "D W",
    "K W", "G W", "TH W", "P Y", "B Y", "F Y", "V Y", "K Y", "M Y", "HH Y",
    "S P R", "S P L", "S T R", "S K R", "S K W", "S K Y",
]}
CONS = {"B": "b", "CH": "ch", "D": "d", "DH": "dh", "F": "f", "G": "g", "HH": "h", "JH": "j",
        "K": "k", "L": "l", "M": "m", "N": "n", "NG": "ng", "P": "p", "R": "r", "S": "s",
        "SH": "sh", "T": "t", "TH": "th", "V": "v", "W": "w", "Y": "y", "Z": "z", "ZH": "zh"}
R_VOWEL = {"AA": "ar", "AO": "or", "OW": "or", "EH": "air", "EY": "air", "IH": "eer", "IY": "eer",
           "UH": "oor", "UW": "oor", "AY": "yr", "AW": "owr", "AH": "ur", "AE": "arr"}


def legal_onset(c: list[str]) -> bool:
    if not c:
        return True
    if len(c) == 1:
        return c[0] != "NG"
    return tuple(c) in ONSETS


def syllabify(phones: list[str]):
    """Return list of syllables: dict(onset, vowel, stress, coda, closed_by_rule)."""
    base = [p.rstrip("012") for p in phones]
    vidx = [i for i, p in enumerate(base) if p in VOWELS]
    if not vidx:
        return []
    sylls = []
    for n, vi in enumerate(vidx):
        sylls.append({"onset": [], "vowel": base[vi], "stress": int(phones[vi][-1]),
                      "coda": [], "amb": False})
    sylls[0]["onset"] = base[: vidx[0]]
    for n in range(len(vidx) - 1):
        cluster = base[vidx[n] + 1: vidx[n + 1]]
        k = 0
        while not legal_onset(cluster[k:]):
            k += 1
        coda, onset = cluster[:k], cluster[k:]
        left = sylls[n]
        # Close a stressed short vowel so a phonics reader reads it short: SIT-ee, not SI-tee.
        if left["stress"] == 1 and left["vowel"] in SHORT and not coda and onset:
            coda, onset = [onset[0]], onset[1:]
            left["amb"] = True
        left["coda"] = coda
        sylls[n + 1]["onset"] = onset
    sylls[-1]["coda"] = base[vidx[-1] + 1:]
    return sylls


def respell_syllable(s) -> str:
    onset, v, stress, coda = s["onset"], s["vowel"], s["stress"], list(s["coda"])
    out = "".join(CONS[c] for c in onset)
    closed = bool(coda)
    if coda and coda[0] == "R" and v in R_VOWEL and not (s["amb"] and v in SHORT and v != "AH"):
        nuc = R_VOWEL[v]
        coda = coda[1:]
    elif coda and coda[0] == "R" and s["amb"]:
        nuc = {"AE": "a", "EH": "e", "IH": "i", "UH": "uu"}.get(v, "u") + "r"
        coda = coda[1:]
    elif v == "ER":
        nuc = "ər" if stress == 0 else "ur"
    elif v == "AH":
        nuc = "ə" if stress == 0 else ("u" if closed else "uh")
    elif v == "AA":
        nuc = "o" if closed else "ah"
    elif v == "AY":
        nuc = "eye" if not onset else "y"
    elif v == "IH":
        nuc = "i" if (stress == 0 or closed) else "ih"
    elif v == "EH":
        nuc = "e" if closed else "eh"
    else:
        nuc = {"AE": "a", "AO": "aw", "AW": "ow", "EY": "ay", "IY": "ee", "OW": "oh",
               "OY": "oy", "UH": "uu" if stress else "oo", "UW": "oo"}[v]
    out += nuc
    tail = "".join(CONS[c] for c in coda)
    if coda and coda[-1] == "S" and len(coda) == 1:
        tail = "ss"
    if v == "AY" and onset and len(coda) == 1 and tail != "ss":
        tail += "e"  # TYME, PRYZE; but CHYLD, not CHYLDE
    out += tail
    return out.upper() if stress == 1 else out


def pron_variant(phones: list[str]):
    # A few CMUdict entries mark two primary stresses (engineer); keep the last one.
    primaries = [i for i, p in enumerate(phones) if p.endswith("1")]
    if len(primaries) > 1:
        phones = [p[:-1] + "2" if i in primaries[:-1] else p for i, p in enumerate(phones)]
    sylls = syllabify(phones)
    if not sylls:
        return None
    parts = [respell_syllable(s) for s in sylls]
    stress = next((i for i, s in enumerate(sylls) if s["stress"] == 1), 0)
    return {"r": "-".join(parts), "n": len(sylls), "st": stress}


def spelled_syllables(word: str, n: int):
    if n <= 1 or not word.isalpha():
        return None
    parts = hyph.inserted(word).split("-")
    if len(parts) != n or not all(re.search(r"[aeiouy]", p) for p in parts):
        return None
    return parts


def build_pron(word: str, cmu: dict, pos_set: set[str]):
    variants = cmu.get(word.lower(), [])
    seen, out = set(), []
    for ph in variants:
        pv = pron_variant(ph)
        if pv and pv["st"] not in seen:
            seen.add(pv["st"])
            out.append(pv)
        if len(out) == 2:
            break
    if not out:
        return None
    first = out[0]
    res = {"r": first["r"], "n": first["n"], "st": first["st"]}
    sy = spelled_syllables(word, first["n"])
    if sy:
        res["sy"] = sy
    if len(out) == 2:
        a, b = out
        if (a["n"] == b["n"] == 2 and {a["st"], b["st"]} == {0, 1}
                and "n." in pos_set and "v." in pos_set):
            noun = a if a["st"] == 0 else b
            verb = b if noun is a else a
            res = {"r": noun["r"], "n": 2, "st": 0, "alt": {"r": verb["r"], "st": 1, "label": "動詞"},
                   "label": "名詞"}
            if sy:
                res["sy"] = sy
        else:
            res["alt"] = {"r": b["r"], "st": b["st"]}
    return res


# --------------------------------------------------------------- examples ---

TOKEN_RE = re.compile(r"[a-z]+(?:[-'][a-z]+)*")


def load_examples(path: Path):
    pairs = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            cols = line.rstrip("\n").split("\t")
            if len(cols) < 2:
                continue
            en, zh_s = cols[0].strip(), cols[1].strip()
            toks = TOKEN_RE.findall(en.lower())
            if 5 <= len(toks) <= 14:
                pairs.append((en, zh_s, toks))
    index = defaultdict(list)
    for i, (_, _, toks) in enumerate(pairs):
        for t in set(toks):
            index[t].append(i)
    return pairs, index


def pick_example(word: str, forms: set[str], pairs, index, used: dict):
    cands = set()
    for f in forms:
        cands.update(index.get(f, []))
    if " " in word:
        cands = {i for i in range(len(pairs)) if word in pairs[i][0].lower()}
    best, best_score = None, None
    for i in cands:
        en, _, toks = pairs[i]
        score = abs(len(toks) - 9) + 3 * used.get(i, 0)
        if en.startswith("Tom ") or " Tom " in en or "Mary" in en:
            score += 2  # Tatoeba overuses Tom/Mary; mildly prefer other sentences
        if best_score is None or score < best_score or (score == best_score and i < best):
            best, best_score = i, score
    if best is None:
        return None
    used[best] = used.get(best, 0) + 1
    en, zh_s, _ = pairs[best]
    return [en, zh(zh_s)]


# ------------------------------------------------------------------- main ---

def main():
    ngsl = [r["Lemma"].strip() for r in csv.DictReader(open(RAW / "NGSL_12_stats.csv", encoding="utf-8-sig"))]
    tsl = [r["Word"].strip() for r in csv.DictReader(open(RAW / "TSL_12_stats.csv", encoding="latin-1"))]
    ngsl = [w.lower() if w in ("TRUE", "FALSE") else w for w in ngsl]

    ngsl_use = ngsl[SKIP_TOP_NGSL:]
    order, src = [], {}
    ni = ti = 0
    while ni < len(ngsl_use) or ti < len(tsl):  # interleave 2 NGSL : 1 TSL
        for _ in range(2):
            if ni < len(ngsl_use):
                w = ngsl_use[ni]; ni += 1
                if w not in src:
                    order.append(w); src[w] = "n"
        if ti < len(tsl):
            w = tsl[ti]; ti += 1
            if w not in src:
                order.append(w); src[w] = "t"
    for w in TOEIC_MEANINGS:
        if w not in src:
            order.append(w); src[w] = "x"
    study = set(order)

    cmu = defaultdict(list)
    with open(RAW / "cmudict.dict", encoding="utf-8") as f:
        for line in f:
            line = line.split("#")[0].strip()
            if not line:
                continue
            head, *ph = line.split()
            cmu[head.split("(")[0]].append(ph)

    ec, lemma_of, dict_rows = {}, {}, []
    with open(RAW / "ecdict.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            w = r["word"]
            ex = parse_exchange(r["exchange"])
            if w in study:
                ec[w] = r
            elif w.lower() in study:
                ec.setdefault(w.lower(), r)
            if not re.fullmatch(r"[a-z]+(-[a-z]+)?", w):
                continue
            if "0" in ex and ex["0"] != w:
                lemma_of[w] = ex["0"]
            frq, bnc = int(r["frq"] or 0), int(r["bnc"] or 0)
            tags = set(r["tag"].split())
            common = (0 < frq <= DICT_FREQ_LIMIT) or (0 < bnc <= DICT_FREQ_LIMIT) or (tags & EXAM_TAGS)
            if common and "0" not in ex:
                dict_rows.append(r)

    pairs, index = load_examples(RAW / "cmn.txt")
    used = {}
    words, missing_def, missing_pron, no_example = [], [], [], 0
    for rank, w in enumerate(order):
        r = ec.get(w) or ec.get(w.lower())
        defs = MANUAL_DEFS.get(w) or (clean_defs(w, r["translation"]) if r else [])
        if not defs:
            missing_def.append(w)
            continue
        ex = parse_exchange(r["exchange"]) if r else {}
        pos_set = {p for p, _ in defs}
        ex = filter_forms(ex, pos_set)
        item = {"w": w, "i": rank, "s": src[w], "d": defs}
        if w in TOEIC_MEANINGS:
            item["t"] = TOEIC_MEANINGS[w]
        pron = MANUAL_PRON.get(w) or build_pron(w, cmu, pos_set)
        if pron:
            item["p"] = pron
        else:
            missing_pron.append(w)
        fl = forms_list(ex)
        if fl:
            item["f"] = fl
        forms = {w.lower()} | {v.lower() for v in ex.values() if v and v.isalpha() and len(v) > 1}
        e = pick_example(w.lower(), forms, pairs, index, used)
        if e:
            item["e"] = e
        else:
            no_example += 1
        words.append(item)

    lookup = {}
    for r in dict_rows:
        w = r["word"]
        if w in lookup:
            continue
        defs = clean_defs(w, r["translation"], max_per_pos=4)
        if not defs:
            continue
        entry = {"d": defs}
        pron = build_pron(w, cmu, {p for p, _ in defs})
        if pron:
            entry["p"] = pron
        lookup[w] = entry
    lemmas = {k: v for k, v in lemma_of.items() if v in lookup and k not in lookup}

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "words.json").write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "dict.json").write_text(json.dumps({"words": lookup, "lemma": lemmas}, ensure_ascii=False,
                                              separators=(",", ":")), encoding="utf-8")

    with_sy = sum(1 for x in words if x.get("p", {}).get("sy"))
    multi = sum(1 for x in words if x.get("p", {}).get("n", 1) > 1)
    print(f"study words: {len(words)} (skipped, no definition: {len(missing_def)} {missing_def[:15]})")
    print(f"  no pronunciation: {len(missing_pron)} {missing_pron[:15]}")
    print(f"  multi-syllable: {multi}, with spelled syllables: {with_sy}")
    print(f"  no example: {no_example}")
    print(f"lookup dict: {len(lookup)} words, {len(lemmas)} inflection links")
    for f in ["words.json", "dict.json"]:
        print(f, (OUT / f).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
