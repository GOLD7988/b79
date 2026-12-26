# narration text for the voice model: numbers and names spelled as spoken, with the silences written in
import re, sys; sys.path.insert(0, "."); src = open("script.py").read(); S = {}
exec(src[src.index("S = ["):src.index("RATE, GAP")], S); S = S["S"]
R = [("fourteen hundred and twenty megahertz", "fourteen hundred and twenty mega hertz"), ("1977", "nineteen seventy-seven"), ("1972", "nineteen seventy-two"), ("1959", "nineteen fifty-nine"), ("1995", "nineteen ninety-five"), ("1996", "nineteen ninety-six"), ("1998", "nineteen ninety-eight"),
     ("2021", "twenty twenty-one"), ("2017", "twenty seventeen"), ("2012", "twenty twelve"), ("2020", "twenty twenty"), ("2026", "twenty twenty-six"), ("Méndez", "Mendez"), ("Abel", "Ahbel"),
     ("he wrote a single word. Wow.", "he wrote a single word. [pause 1.4] Wow. [pause 1.0]"), ("Nothing. Nothing. Nothing.", "Nothing. [pause 0.6] Nothing. [pause 0.7] Nothing."), ("The signal never comes back.", "[pause 0.7] The signal never comes back."),
     ("It was not there. One receiver", "[pause 0.9] It was not there. [pause 0.8] One receiver"), ("There was nothing there.", "[pause 0.9] There was nothing there."), ("But on that night, it was not silent.", "[pause 0.7] But on that night... it was not silent."), ("They never did.", "[pause 0.7] They never did."),
     ("A single flash, near", "[pause 0.5] A single flash, near"), ("And then, darkness.", "[pause 0.6] And then... darkness."), ("Silence. One. Silence. Two. One... Six.", "[pause 0.8] Silence. [pause 0.7] One. [pause 0.8] Silence. [pause 0.7] Two. [pause 0.8] One. [pause 1.8] Six."),
     ("Six. E. Q. U. J. Five.", "Six. [pause 0.3] E. [pause 0.3] Q. [pause 0.3] U. [pause 0.3] J. [pause 0.3] Five."), ("Only the question is left.", "[pause 0.6] Only the question is left."), ("And never know.", "[pause 0.5] And never know.")]
out = []
for i, (_, _, _, P) in enumerate(S):
    for j, (e, _, _) in enumerate(P):
        for a, b in R: e = e.replace(a, b)
        assert not re.search(r"\d{4}", e), e
        out.append(("[pause 1.6]\n" if i and not j else "") + e)
open("voice/tts.txt", "w").write("\n\n".join(out) + "\n"); print(len(out))
