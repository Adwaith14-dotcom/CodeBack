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

BOOL_SWAPS = {
    ast.And: ("and", "or"),
    ast.Or: ("or", "and"),
}


def operator_mutation(lines, left, right, swap):
    if swap is None or left.end_lineno != right.lineno:
        return []

    old, new = swap
    line_number = left.end_lineno
    line_bytes = lines[line_number - 1].encode("utf-8")
    gap = line_bytes[left.end_col_offset:right.col_offset]
    offset = gap.find(old.encode())
    if offset == -1:
        return []

    start = left.end_col_offset + offset
    return [
        {"line": line_number, "start": start, "end": start + len(old), "old": old, "new": new}
    ]


def number_mutation(lines, node):
    if node.lineno != node.end_lineno or node.value > 1000000:
        return []

    line_bytes = lines[node.lineno - 1].encode("utf-8")
    text = line_bytes[node.col_offset:node.end_col_offset].decode("utf-8")
    if not text.isdigit():
        return []

    return [
        {
            "line": node.lineno,
            "start": node.col_offset,
            "end": node.end_col_offset,
            "old": text,
            "new": str(node.value + 1),
        }
    ]


def find_mutations(source):
    lines = source.splitlines()
    tree = ast.parse(source)
    found = []

    for node in ast.walk(tree):
        if isinstance(node, ast.Compare) and len(node.ops) == 1:
            swap = COMPARE_SWAPS.get(type(node.ops[0]))
            found += operator_mutation(lines, node.left, node.comparators[0], swap)
        elif isinstance(node, ast.BinOp):
            swap = ARITHMETIC_SWAPS.get(type(node.op))
            found += operator_mutation(lines, node.left, node.right, swap)
        elif isinstance(node, ast.BoolOp) and len(node.values) == 2:
            swap = BOOL_SWAPS.get(type(node.op))
            found += operator_mutation(lines, node.values[0], node.values[1], swap)
        elif isinstance(node, ast.Constant) and type(node.value) is int:
            found += number_mutation(lines, node)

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
    program = """n = int(input())
total = 0
for i in range(1, n + 1):
    total = total + i
print(total)
"""

    for mutation in find_mutations(program):
        print(f"Line {mutation['line']}: change '{mutation['old']}' to '{mutation['new']}'")