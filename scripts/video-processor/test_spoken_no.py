"""python3 test_spoken_no.py — cases come from real digest scripts of December 2026."""
from spoken_no import spoken, spoken_groups

CASES = {
    "Minst 35 000 pakker": "Minst trettifem tusen pakker",
    "på 100 000 dollar.": "på hundre tusen dollar.",
    "rundt 50\u00a0000 dollar": "rundt femti tusen dollar",
    "15.000 kroner tilbake": "femten tusen kroner tilbake",
    "1 250 000 brukere": "en million to hundre og femti tusen brukere",
    "blant 1234 institusjonelle": "blant tusen to hundre og trettifire institusjonelle",
    "Vi har 10 saker": "Vi har ti saker",
    "1,1 millioner pakker": "en komma en millioner pakker",
    "falt med 8,5 milliarder": "falt med åtte komma fem milliarder",
    "0,206 prosent": "null komma to null seks prosent",
    "Betaler 75 millioner": "Betaler syttifem millioner",
    "dagens tek-nytt, 26. desember.": "dagens tek-nytt, tjuesjette desember.",
    "toppsjef 11. november etter": "toppsjef ellevte november etter",
    "i 3. kvartal 2027. Nå": "i tredje kvartal tjue tjuesju. Nå",
    "siden 2007. Dette": "siden to tusen og sju. Dette",
    "siden 1948. Nå": "siden nitten førtiåtte. Nå",
    "hele 2026. Først": "hele tjue tjueseks. Først",
    "over 2000 ansatte": "over to tusen ansatte",
    "I 2026 500 nye": "I tjue tjueseks fem hundre nye",
    "27.12.2026": "tjuesjuende desember tjue tjueseks",
    "kl. 14:30": "kl. fjorten tretti",
    "GPT 5.5, Gemini 3.1 Pro og Claude Opus 4.7.": "GPT fem punkt fem, Gemini tre punkt en Pro og Claude Opus fire punkt sju.",
    "$75 millioner i forlik": "syttifem millioner dollar i forlik",
    "$75 mill. dollar": "syttifem millioner dollar",
    "€5,5 millioner euro": "fem komma fem millioner euro",
    "$200": "to hundre dollar",
    "98% av": "nittiåtte prosent av",
    "under 98 prosent": "under nittiåtte prosent",
    "10-15 prosent": "ti til femten prosent",
    "fra 2025–2026": "fra tjue tjuefem til tjue tjueseks",
    "1 land og 21 land": "ett land og tjueett land",
    "5G, 3D, n8n og 9to5Mac": "5G, 3D, n8n og 9to5Mac",
    "GPT-5.5 og Slush 100.": "GPT-5.5 og Slush hundre.",
    "(35 000)": "(trettifem tusen)",
}
bad = 0
for src, want in CASES.items():
    got = spoken(src)
    if got != want:
        bad += 1
        print(f"FAIL {src!r}\n  got  {got!r}\n  want {want!r}")
    g = spoken_groups(src.split())
    assert [k for a, b, _ in g for k in range(a, b)] == list(range(len(src.split()))), src
print(f"{len(CASES) - bad}/{len(CASES)} ok")
raise SystemExit(bool(bad))
