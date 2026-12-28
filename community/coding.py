"""Run only our reference implementations. Corpus entries are plain JSON data."""
import inspect
import json
from pathlib import Path


def leapYear(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)


def isPangram(sentence):
    return set("abcdefghijklmnopqrstuvwxyz") <= set(sentence.lower())


def isIsogram(phrase):
    letters = [c for c in phrase.lower() if c.isalpha()]
    return len(letters) == len(set(letters))


def reverse(value):
    import regex
    return "".join(reversed(regex.findall(r"\X", value)))


def distance(strand1, strand2):
    if len(strand1) != len(strand2):
        raise ValueError("strands must be of equal length")
    return sum(a != b for a, b in zip(strand1, strand2))


def squareOfSum(number):
    return (number * (number + 1) // 2) ** 2


def sumOfSquares(number):
    return number * (number + 1) * (2 * number + 1) // 6


def differenceOfSquares(number):
    return (number * (number + 1) // 2) ** 2 - number * (number + 1) * (2 * number + 1) // 6


tasks = {
    leapYear: ("identify a Gregorian leap year", "A test for multiples of four alone fails for 1900."),
    isPangram: ("check for all 26 English letters ignoring case", "Counting distinct characters can include punctuation."),
    isIsogram: ("detect a phrase without repeated letters ignoring case", "Ignore repeated spaces and hyphens."),
    reverse: ("reverse text by grapheme clusters using the regex package", "A slice with step -1 splits combining marks."),
    distance: ("compute Hamming distance and reject unequal lengths", "zip silently truncates unequal inputs."),
    squareOfSum: ("square the sum from 1 through n", "Square the total only after summing."),
    sumOfSquares: ("sum the squares from 1 through n", "Squaring the total introduces cross terms."),
    differenceOfSquares: ("subtract the sum of squares from the square of the sum for 1 through n", "Reversing the subtraction flips the sign."),
}


def cases(doc):
    for case in doc["cases"]:
        if "cases" in case:
            yield from cases(case)
        else:
            yield case


def build():
    root = Path(__file__).parent
    funcs = {f.__name__: f for f in tasks}
    covered = set()
    count = 0
    for path in sorted((root / "exercism").glob("*.json")):
        for case in cases(json.loads(path.read_text(encoding="utf-8"))):
            f = funcs[case["property"]]
            expected = case["expected"]
            try:
                result = f(**case["input"])
            except ValueError:
                if f != distance or not isinstance(expected, dict) or "error" not in expected:
                    raise
            else:
                if type(result) != type(expected) or result != expected:
                    raise ValueError(case["uuid"])
            covered.add(f)
            count += 1
    if covered != set(tasks) or count != 67:
        raise ValueError("Incomplete exercise coverage")
    print("Exercism cases:", count)
    return [{"messages": [{"role":"user","content":"Write a Python function to "+task+"."},
                           {"role":"assistant","content":warning+"\n\n"+inspect.getsource(f).strip()}]}
            for f,(task,warning) in tasks.items()]


if __name__ == "__main__":
    print("\n".join(json.dumps(row,ensure_ascii=False) for row in build()))
