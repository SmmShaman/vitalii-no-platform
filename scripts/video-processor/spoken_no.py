"""How a Norwegian news reader says digits: numbers, dates, years, money, versions.

Why (2026-12-27): google-tts-voice.py puts an SSML mark before every
whitespace-separated word, so "35 000" reached the voice as "35" <mark/> "000" and
was read as two numbers. Nothing told the voice how to read years, dates or "$75"
either. Here the digits are spelled out before the voice sees them; the caption
keeps the original text.

spoken_groups(words) -> [(first, last_exclusive, spoken_text)], covering every input
word exactly once and in order, so the caller can keep one timing per original word.
"""
import re

ONES = ["null", "en", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve",
        "tolv", "tretten", "fjorten", "femten", "seksten", "sytten", "atten", "nitten"]
TENS = ["", "", "tjue", "tretti", "førti", "femti", "seksti", "sytti", "åtti", "nitti"]
ORDINALS = ["", "første", "andre", "tredje", "fjerde", "femte", "sjette", "sjuende", "åttende",
            "niende", "tiende", "ellevte", "tolvte", "trettende", "fjortende", "femtende",
            "sekstende", "syttende", "attende", "nittende"]
TENS_ORD = {20: "tjuende", 30: "trettiende", 40: "førtiende", 50: "femtiende", 60: "sekstiende",
            70: "syttiende", 80: "åttiende", 90: "nittiende"}
MONTHS = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september",
          "oktober", "november", "desember"]
SCALES = {"mill": "millioner", "mrd": "milliarder", "k": "tusen"}
CURRENCY = {"$": "dollar", "€": "euro", "£": "pund", "kr": "kroner", "USD": "dollar",
            "EUR": "euro", "NOK": "kroner"}
SCALE_WORDS = {"tusen", "million", "millioner", "milliard", "milliarder", "billion", "billioner"}
UNITS = {"%": "prosent", "km": "kilometer", "kg": "kilo", "GB": "gigabyte", "TB": "terabyte",
         "MB": "megabyte", "GW": "gigawatt", "MW": "megawatt", "kW": "kilowatt",
         "kWh": "kilowattimer", "TWh": "terawattimer", "°C": "grader", "°": "grader"}
NEUTER = {"land", "år", "selskap", "tilfelle", "sted", "barn", "poeng", "kvartal", "minutt",
          "sekund", "døgn", "prosjekt", "produkt", "spill", "kort", "tonn", "pund"}
# before a four-digit number these mean "how many", not "which year"
AMOUNT_CUES = {"over", "rundt", "nesten", "minst", "omtrent", "cirka", "ca", "ca.", "drøyt",
               "opptil", "totalt", "hele", "bare", "kun"}

GROUP = r"\d{1,3}(?:[ .]\d{3})+(?!\d)"
NUMBER = rf"(?:{GROUP}|\d+)(?:,\d+)?"


def cardinal(n, neuter=False):
    if n < 20:
        return "ett" if n == 1 and neuter else ONES[n]
    if n < 100:
        t, o = divmod(n, 10)
        return TENS[t] + (("ett" if neuter and o == 1 else ONES[o]) if o else "")
    if n < 1000:
        h, r = divmod(n, 100)
        head = "hundre" if h == 1 else ONES[h] + " hundre"
        return head + (" og " + cardinal(r, neuter) if r else "")
    if n < 1_000_000:
        t, r = divmod(n, 1000)
        head = "tusen" if t == 1 else cardinal(t, True) + " tusen"
        if not r:
            return head
        return head + (" og " if r < 100 else " ") + cardinal(r, neuter)
    for size, one, many in ((10**9, "milliard", "milliarder"), (10**6, "million", "millioner")):
        if n >= size:
            q, r = divmod(n, size)
            head = f"{cardinal(q)} {one if q == 1 else many}"
            if not r:
                return head
            return head + (" og " if r < 100 else " ") + cardinal(r, neuter)


def ordinal(n):
    if n < 20:
        return ORDINALS[n]
    if n in TENS_ORD:
        return TENS_ORD[n]
    return TENS[n // 10] + ORDINALS[n % 10] if n < 100 else cardinal(n)


def year(n):
    if 2000 <= n <= 2009:
        return "to tusen" + (f" og {ONES[n - 2000]}" if n > 2000 else "")
    head, tail = divmod(n, 100)
    if head == 20:
        return f"tjue {cardinal(tail)}"
    if tail < 10:
        return f"{ONES[head]} hundre" + (f" og {cardinal(tail)}" if tail else "")
    return f"{ONES[head]} {cardinal(tail)}"


def number(text, neuter=False):
    """'35 000' / '1,1' / '40.000' -> words."""
    whole, _, dec = text.partition(",")
    whole = re.sub(r"[ .]", "", whole)
    if len(whole) > 12:
        return " ".join(ONES[int(d)] for d in whole)
    out = cardinal(int(whole), neuter and not dec)
    if dec:
        # two decimals read as one number ("tolv komma sekstiseks"), longer ones digit by digit
        out += " komma " + (cardinal(int(dec)) if len(dec) <= 2 and dec[0] != "0"
                            else " ".join(ONES[int(d)] for d in dec))
    return out


def _version(text):
    return " punkt ".join(cardinal(int(p)) for p in text.split("."))


def _is_year(text, before, after):
    return (re.fullmatch(r"(1[5-9]|20)\d\d", text) is not None
            and before.lower() not in AMOUNT_CUES - {"hele"}
            and after.lower().strip(".,;:!?") not in SCALE_WORDS | {"kroner", "dollar", "euro", "prosent"})


def _speak(core, before, after, after_is_lower):
    """Spoken form of one digit expression, or None to leave it to the voice."""
    m = re.fullmatch(r"(\d{1,2})\.(\d{1,2})\.((?:19|20)\d\d)", core)
    if m and 1 <= int(m[1]) <= 31 and 1 <= int(m[2]) <= 12:
        return f"{ordinal(int(m[1]))} {MONTHS[int(m[2]) - 1]} {year(int(m[3]))}"
    if before.lower().strip(".") in ("kl", "klokken", "klokka"):
        m = re.fullmatch(r"([01]?\d|2[0-3])[:.]([0-5]\d)", core)
        if m:
            h, mi = int(m[1]), int(m[2])
            return cardinal(h) + ("" if not mi else f" null {ONES[mi]}" if mi < 10 else f" {cardinal(mi)}")
    m = re.fullmatch(r"([01]?\d|2[0-3]):([0-5]\d)", core)
    if m:
        h, mi = int(m[1]), int(m[2])
        return cardinal(h) + ("" if not mi else f" null {ONES[mi]}" if mi < 10 else f" {cardinal(mi)}")
    # ranges: 10-15, 2025–2026
    m = re.fullmatch(rf"({NUMBER})[-–—]({NUMBER})(%?)", core)
    if m:
        both_years = all(re.fullmatch(r"(19|20)\d\d", x) for x in (m[1], m[2]))
        say = (lambda x: year(int(x))) if both_years else number
        return f"{say(m[1])} til {say(m[2])}" + (" prosent" if m[3] else "")
    # money and units glued to the number: $75, €5,5, 98%, 512GB, 40kr
    m = re.fullmatch(rf"([$€£])({NUMBER})", core)
    if m:
        word, nxt = CURRENCY[m[1]], after.lower().strip(".,;:!?")
        if nxt in SCALE_WORDS or nxt in SCALES or nxt in CURRENCY.values():
            return number(m[2])  # the currency is said after the scale word by the caller
        return f"{number(m[2])} {word}"
    m = re.fullmatch(rf"({NUMBER})(%|°C?|[A-Za-z]{{1,3}})", core)
    if m and (m[2] in UNITS or m[2] in CURRENCY):
        return f"{number(m[1])} {UNITS.get(m[2]) or CURRENCY[m[2]]}"
    # thousands with a dot come before versions: 40.000 is a number, 5.5 a version
    if re.fullmatch(NUMBER, core):
        if _is_year(core, before, after):
            return year(int(core))
        return number(core, neuter=after.lower().strip(".,;:!?") in NEUTER)
    if re.fullmatch(r"\d{1,3}(\.\d{1,3}){1,3}", core):
        return _version(core)
    # "11. november", "3. kvartal": a dot followed by a lower-case word is an ordinal
    m = re.fullmatch(r"(\d{1,2})\.", core)
    if m and after_is_lower and int(m[1]) > 0:
        return ordinal(int(m[1]))
    return None


def spoken_groups(words):
    out, i, n = [], 0, len(words)
    while i < n:
        w = words[i]
        if not re.search(r"\d", w):
            out.append((i, i + 1, w))
            i += 1
            continue
        lead = re.match(r"[\"'«“”(\[]*", w).group()
        first = w[len(lead):]
        # join "35" "000" (and "$1" "200" "000"); a year next to a number never joins
        j, joined = i + 1, first
        if re.fullmatch(r"[$€£]?\d{1,3}", first):
            while j < n and re.match(r"\d{3}(?!\d)", words[j]) and re.fullmatch(
                    r"[$€£]?\d{1,3}( \d{3})*", joined):
                joined += " " + words[j]
                j += 1
        tail = re.search(r"[\"'»“”)\],;:!?…]*$", joined).group()
        core = joined[:len(joined) - len(tail)] if tail else joined
        before = words[i - 1] if i else ""
        after = words[j] if j < n else ""
        stop = ""
        if core.endswith("."):
            is_ordinal = re.fullmatch(r"\d{1,2}\.", core) and after[:1].islower() and not tail
            if not is_ordinal:
                core, stop = core[:-1], "."
        said = _speak(core, before, after, after[:1].islower())
        if said is None:
            out.append((i, i + 1, w))
            i += 1
            continue
        # "$75 millioner" -> "syttifem millioner dollar"; "75 mill." -> "millioner"
        nxt = after.lower().rstrip(",;:!?")
        plain = nxt.rstrip(".")
        cur = CURRENCY.get(core[:1])
        if not (stop or tail) and (plain in SCALES or (cur and plain in SCALE_WORDS)):
            scale = SCALES.get(plain, plain)
            if scale.endswith("er") and re.fullmatch(r"[$€£]?1", core):
                scale = scale[:-2]
            said += " " + scale
            end = after[len(after.rstrip(".,;:!?")):]
            j += 1
            follow = words[j].lower().strip(".,;:!?") if j < n else ""
            if cur and follow not in CURRENCY.values():
                said += " " + cur
            # the dot of "mill." ends a sentence only when a capital follows
            if plain in SCALES and end.startswith("."):
                end = end[1:] or ("." if j >= n or words[j][:1].isupper() else "")
            out.append((i, j, lead + said + end))
        else:
            out.append((i, j, lead + said + stop + tail))
        i = j
    return out


def spoken(text):
    return " ".join(s for _, _, s in spoken_groups(text.split()))
