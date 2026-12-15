import ast

COMPARE_SWAPS = {
    ast.Gt: (">", "<"),
    ast.Lt: ("<", ">"),
    ast.GtE: (">=", "<="),
    ast.LtE: ("<=", ">="),
    ast.Eq: ("==", "!="),
    ast.NotEq: ("!=", "=="),
}

ARITHMETIC_SWAPS = {
    ast.Add: ("+", "-"),
    ast.Sub: ("-", "+"),
}


def find_mutations(source):
    lines = source.splitlines()
    tree = ast.parse(source)
    found = []

    for node in ast.walk(tree):
        if isinstance(node, ast.Compare) and len(node.ops) == 1:
            swap = COMPARE_SWAPS.get(type(node.ops[0]))
            left, right = node.left, node.comparators[0]
        elif isinstance(node, ast.BinOp):
            swap = ARITHMETIC_SWAPS.get(type(node.op))
            left, right = node.left, node.right
        else:
            continue

        if swap is None or left.end_lineno != right.lineno:
            continue

        old, new = swap
        line_number = left.end_lineno
        line_bytes = lines[line_number - 1].encode("utf-8")
        gap = line_bytes[left.end_col_offset:right.col_offset]
        offset = gap.find(old.encode())
        if offset == -1:
            continue

        start = left.end_col_offset + offset
        found.append(
            {"line": line_number, "start": start, "end": start + len(old), "old": old, "new": new}
        )

    return found


def apply_mutation(source, mutation):
    lines = source.splitlines(keepends=True)
    index = mutation["line"] - 1
    line_bytes = lines[index].encode("utf-8")

    changed = (
        line_bytes[: mutation["start"]]
        + mutation["new"].encode("utf-8")
        + line_bytes[mutation["end"]:]
    )
    lines[index] = changed.decode("utf-8")
    result = "".join(lines)

    try:
        ast.parse(result)
    except SyntaxError:
        return None

    return result


if __name__ == "__main__":
    program = """nums = list(map(int, input().split()))
largest = nums[0]
for x in nums:
    if x > largest:
        largest = x
print(largest)
"""

    for mutation in find_mutations(program):
        print(f"Line {mutation['line']}: change '{mutation['old']}' to '{mutation['new']}'")
        print(apply_mutation(program, mutation))