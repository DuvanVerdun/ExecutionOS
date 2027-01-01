# ExecutionOS — Engineering Standards

The bar for the code. It is a target: where the code falls short, that is work to do, not a new standard.

ExecutionOS is also Product Engineering training. Code that its owner cannot explain is not finished.

## Design

- Choose the simplest solution that solves the problem in front of us.
- Follow the existing pattern. To change a pattern, change it everywhere and say why.
- One module, one responsibility. If its name needs "and", consider splitting it.
- Logic does not know how it is drawn. Screens do not decide how data works.
- Dependencies point one way, as `architecture.md` draws them. The lint fails when they do not: extend the rule when a
  folder is added, and never switch it off.
- Shared code knows nothing about features. What only one feature uses lives in that feature.
- When a lower layer needs something from a higher one, the higher one passes it in.
- Add an abstraction or a dependency only for a need we have today.

## Code

- Names say what a thing is. Code that needs explaining gets clearer before it gets a comment.
- Each fact has one owner. Do not copy logic inside an app. The copies between web and Android are deliberate, and
  they change together.
- Make wrong states impossible to write: prefer a type with the valid cases over loose flags.
- A flow with several outcomes returns them as a type, and each step of a long flow is a function with a name.
- Data in the code has the code's own shape and types, such as `camelCase` and `Date`. Convert only where outside data
  enters or leaves, and never keep the shape of a server that is gone.
- A check or a condition written twice gets a name and one home.
- A screen file composes its parts. A part with its own state or effects gets its own file.
- No `any`. `as` only where outside data enters. Zero type errors.
- Every failed read or write is handled and the user learns about it. Do not swallow errors.
- Delete dead code, unused styles and unused texts. Removing a feature removes all of them, and their tests. Code that
  only a test uses is dead.
- Styles live in the file of their area, in `styles/`. A file needs no section headings: if it does, split it.

## Testing

- Test behavior that would hurt if it broke: sign-in, ownership, sessions, the timer, the numbers of the Dashboard and
  the streak, and their edge cases.
- Test what the user or the caller can observe, not how it is built.
- A fixed bug gets a test that fails without the fix.
- Tests do not replace trying the change in the app.

## Debugging

1. Reproduce it.
2. Observe what actually happens.
3. Narrow down where it fails.
4. Form a hypothesis and test it.
5. Change the smallest thing, one at a time.
6. Verify.

## Refactoring

- Refactor for real friction: repeated bugs, hard testing, mixed responsibilities, duplication, changes that touch too
  much, or a pattern that drifted.
- Behavior stays the same. Tests keep checking the same things.
- Prove it when you can. A change that only moves styles builds the same CSS, byte for byte.
- Small steps that each pass the checks, apart from feature work.

## Working With AI

Define → Delegate → Review → Understand → Verify → Ship → Learn

AI can write, review and explain. The owner defines the problem, decides the trade-offs, understands the important
mechanisms and answers for what ships. Plausible is not the same as correct.

Learn from the problem in front of you: understand the mechanism, then apply it.
