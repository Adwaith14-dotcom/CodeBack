const lessons = [
  {
    id: 'variables',
    title: 'Variables and data types',
    text: [
      'A variable is a name that holds a value. You create one with the = sign.',
      'Python has a few basic types: whole numbers (int), decimals (float), text (str) and True or False (bool).',
      'The input() function always gives you text. Wrap it in int() when you need a number.',
    ],
    code: `name = "Asha"
age = int("17")
price = 4.5
is_student = True

print(name, age, price, is_student)
print(type(age))
`,
    exercise: 'Change the values, then print the sum of age and price.',
  },
  {
    id: 'conditions',
    title: 'Conditions',
    text: [
      'A condition lets your program choose what to do. It uses if, elif and else.',
      'You compare values with ==, !=, <, >, <= and >=. You can combine conditions with and, or and not.',
      'Indentation matters in Python. The lines inside an if must be indented the same amount.',
    ],
    code: `score = 72

if score >= 90:
    print("Grade A")
elif score >= 60:
    print("Grade B")
else:
    print("Keep practising")
`,
    exercise: 'Change score to 95, then to 40. Then change >= to > and try score = 60. What changes?',
  },
  {
    id: 'loops',
    title: 'Loops',
    text: [
      'A for loop repeats code. range(1, 6) gives the numbers 1, 2, 3, 4, 5. It stops before 6.',
      'A while loop repeats for as long as its condition is true. Make sure something inside the loop can make it stop.',
      'Off-by-one mistakes happen when a loop starts or stops one step too early or too late.',
    ],
    code: `total = 0
for i in range(1, 6):
    total = total + i
print(total)
`,
    exercise: 'Change range(1, 6) to range(1, 5). What is the total now, and why?',
  },
  {
    id: 'functions',
    title: 'Functions',
    text: [
      'A function is a named block of code that you can reuse. You define it with def and send a result back with return.',
      'The values you pass in are called parameters. Here, numbers is a parameter.',
      'This function finds the largest number in a list. Notice how it starts with the first item, not with 0.',
    ],
    code: `def largest(numbers):
    best = numbers[0]
    for x in numbers:
        if x > best:
            best = x
    return best

print(largest([3, 7, 2]))
print(largest([-5, -2, -10]))
`,
    exercise: 'Change best = numbers[0] to best = 0 and run it again. Which result goes wrong, and why?',
  },
]

export default lessons