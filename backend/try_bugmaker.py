from bugmaker import make_bug

program = """nums = list(map(int, input().split()))
largest = nums[0]
for x in nums:
    if x > largest:
        largest = x
print(largest)
"""

good_tests = [("3 7 2", "7"), ("-5 -2 -10", "-2")]
weak_tests = [("5", "5")]

print("With good test cases")
result = make_bug(program, good_tests)
print(result["code"] if result else "No valid bug found")

print("With a weak test case")
result = make_bug(program, weak_tests)
print(result["code"] if result else "No valid bug found")