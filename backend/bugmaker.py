import random

from mutator import apply_mutation, find_mutations
from runner import run_python
from submissions import same_output

MAX_ATTEMPTS = 5


def breaks_a_test(code, test_cases):
    for input_data, expected_output in test_cases:
        outcome = run_python(code, input_data)

        if outcome["status"] != "ok":
            return False

        if not same_output(outcome["stdout"], expected_output):
            return True

    return False


def make_bug(source, test_cases):
    mutations = find_mutations(source)
    random.shuffle(mutations)

    for mutation in mutations[:MAX_ATTEMPTS]:
        broken = apply_mutation(source, mutation)

        if broken is not None and breaks_a_test(broken, test_cases):
            return {"code": broken, "mutation": mutation}

    return None