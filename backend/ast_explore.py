import ast


def find_places(source):
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if isinstance(node, ast.Compare):
            print(f"Comparison  line {node.lineno}, column {node.col_offset}: {type(node.ops[0]).__name__}")
        elif isinstance(node, ast.BinOp):
            print(f"Arithmetic  line {node.lineno}, column {node.col_offset}: {type(node.op).__name__}")
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "range":
            print(f"range call  line {node.lineno}, column {node.col_offset}")


program_one = """nums = list(map(int, input().split()))
largest = nums[0]
for x in nums:
    if x > largest:
        largest = x
print(largest)
"""

program_two = """total = 0
for i in range(5):
    total = total + i
print(total)
"""

print("Program one")
find_places(program_one)

print("Program two")
find_places(program_two)