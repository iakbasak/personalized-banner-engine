# QuizQuestion

One question on a page of its own, with two to four short answers.

**Also called:** quiz step, wizard step, product finder, questionnaire
**Belongs to:** storefront

## Use it when

- A shopper doesn't know what to choose, and a few easy questions can narrow it down: the shade quiz.

## Use something else

| When you need | Use |
|---|---|
| To invite people to the quiz | QuizPanel |
| One choice among shades they can see | ShadePicker |
| Values in an admin form | FormField |

## In code

```tsx
<QuizQuestion
  step="Question 2 of 4"
  progress={0.25}
  title="Which jewellery looks best on you?"
  options={[
    { id: 'warm', label: 'Gold' },
    { id: 'cool', label: 'Silver' },
  ]}
  value={answer}
  onAnswer={setAnswer}
  back={{ label: 'Back', onClick: goBack }}
/>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
QuizQuestion
  step: string // "Question 2 of 4".
  progress: number // How much is behind, from 0 to 1.
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  options: { id: string; label: string }[] // Two to four short answers. A press answers and goes on.
  value?: string // The answer given before, when the shopper comes back.
  onAnswer: (id: string) => void
  back?: { label: string; onClick: () => void }
```
<!-- /Props -->

## Rules

- **Ask only what changes the result.** A test checks that each question of the shade quiz does.
- **Ask about what people know:** which jewellery suits them, not their undertone.
- **Four questions at most.** Say how many there are.
- **Keep the answers on the page.** They choose products and are not stored.

## How it looks and behaves

- `surface-blush`, `radius-lg`, most of the window tall, everything centred: the step, a thin progress bar, the question in `text-8xl` (`text-6xl` under 820px), the answers.
- **Answers:** pills on `surface`, `control-2xl` tall, `text-lg`; inverse on hover, and when it is the answer given before. Under each other on a phone.
- A press answers and goes on: there is no Next button. *Back* keeps the answers.
- **Keyboard:** each new question takes the focus, so that a screen reader reads it. Tab and Enter answer.

## Do and don't

### Do

- Write answers of one or two words.
- Say *Question 2 of 4* in words, not only with the bar.

### Don't

- Ask for an email before the result.
- Add a Next button.
- Ask two things in one question.
