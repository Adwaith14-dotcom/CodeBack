from runner import run_python

print("1. Normal program")
print(run_python("print(max(map(int, input().split())))", "3 7 2"))

print("2. Program with an error")
print(run_python("print(1 / 0)"))

print("3. Infinite loop")
print(run_python("while True:\n    pass"))