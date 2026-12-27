"""tiny number speller: cardinals, ordinals and years up to 9999"""
A = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); B = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
O = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth"}
def card(n):
    if n < 20: return A[n]
    if n < 100: return B[n // 10] + (" " + A[n % 10] if n % 10 else "")
    if n < 1000: return A[n // 100] + " hundred" + (" " + card(n % 100) if n % 100 else "")
    if 1100 <= n < 2000 and n % 100: return card(n // 100) + " hundred and " + card(n % 100)
    return card(n // 1000) + " thousand" + (" " + card(n % 1000) if n % 1000 else "")
def num2words(n, to="cardinal"):
    if to == "year" and not 2000 <= n < 2010: return card(n // 100) + " " + (card(n % 100) if n % 100 else "hundred")
    s = card(n)
    if to == "ordinal": w = s.split(); w[-1] = O.get(w[-1], w[-1][:-1] + "ieth" if w[-1].endswith("y") else w[-1] + "th"); s = " ".join(w)
    return s
