import type { Format, Outcome, Skill } from '../shared/model.ts'

export type Question = {
  prompt: string
  options: string[]
  correct: number
  explanation: string
  hint: string
}
type Topic = {
  title: string
  intro: string
  example: string
  drills: Record<'check' | 'guided' | 'stretch', Question>
}

// Answers and marking stay on the server. Scenarios and products are fictional.
export const topics: Record<Skill, Topic> = {
  listen: {
    title: 'Listen for the opening',
    intro:
      'A customer may want help exploring, or simply want to get on with their day. Listen for one detail that tells you which. Ask a question only if it helps.',
    example: '“You mentioned wearing it every morning. What do you enjoy most about that ritual?”',
    drills: {
      check: {
        prompt:
          '“I love this perfume. I wish I could use the same scent in the shower.” What would you say?',
        options: [
          '“I’ll wrap the bottle for you.”',
          '“Would you like to try the matching shower gel?”',
          '“Our biggest bottle is better value.”',
        ],
        correct: 1,
        hint: 'Start with the routine the customer mentioned.',
        explanation:
          'The shower is a specific clue. A low-pressure invitation makes it easy to explore a relevant product or decline.',
      },
      guided: {
        prompt: '“My train leaves in ten minutes. Just the usual bottle, please.” How do you respond?',
        options: [
          '“Of course. I’ll get that wrapped straight away.”',
          '“Could I show you the travel size first?”',
          '“Tell me what other perfumes you wear.”',
        ],
        correct: 0,
        hint: 'Notice both the time limit and the word “just”.',
        explanation:
          'Speed is the service this customer asked for. Respecting that is a successful outcome.',
      },
      stretch: {
        prompt:
          '“I loved that shower gel last time. Today I only have time to pick up the bottle.” What would you do?',
        options: [
          'Ask if they would like to try the new body cream.',
          'Add the shower gel to the order.',
          'Wrap the bottle and offer to show them the range on their next visit.',
        ],
        correct: 2,
        hint: 'Which part of the request matters most today?',
        explanation:
          'Remembering the shower gel shows you listened. Respecting today’s time limit lets the customer decide when to explore it.',
      },
    },
  },
  pair: {
    title: 'Make the second scent count',
    intro:
      'First establish what the customer likes about the perfume on its own. Offer one contrast that answers a specific wish and let the customer compare.',
    example:
      '“You like the rose but want a warmer finish. Would you enjoy comparing it with a touch of amber?”',
    drills: {
      check: {
        prompt: '“I love this rose, but I’d like a little more warmth for evenings.” What next?',
        options: [
          'Offer a second bottle of the same perfume.',
          'Pick the most expensive gift set.',
          'Ask if they would like to compare the rose with a soft amber.',
        ],
        correct: 2,
        hint: 'The customer has already named the change they want.',
        explanation:
          'A specific comparison lets them decide whether the warmer pairing improves their favourite.',
      },
      guided: {
        prompt:
          'A customer likes a citrus scent but says it disappears too quickly. What should you do before suggesting a pairing?',
        options: [
          'Promise a full day of wear.',
          'Ask when and how they usually wear it.',
          'Add a body cream to their basket.',
        ],
        correct: 1,
        hint: 'Understand the need before offering a product.',
        explanation:
          'Learning about their routine gives you a reason for a suggestion without promising performance.',
      },
      stretch: {
        prompt: 'The customer tries two scents together and prefers the original. What is a good close?',
        options: [
          'Confirm the original and offer to wrap it.',
          'Bring three more combinations.',
          'Offer a discount on the second scent.',
        ],
        correct: 0,
        hint: 'Let their preference direct the next step.',
        explanation: 'The comparison did its job. A clear preference is a good reason to stop exploring.',
      },
    },
  },
  sample: {
    title: 'Invite a scent trial',
    intro:
      'Explain what the customer can learn from a trial. Offer paper first and ask before any skin application. A polite refusal is a complete answer.',
    example:
      '“Would you prefer to take a scented strip, try it on your wrist or leave it for another day?”',
    drills: {
      check: {
        prompt:
          'A customer smells a strip and says, “I don’t want perfume on my skin today.” How do you respond?',
        options: [
          'Offer a labelled strip to take away.',
          'Spray their sleeve instead.',
          'Insist that one small spray is necessary.',
        ],
        correct: 0,
        hint: 'The customer has already set a boundary.',
        explanation: 'A labelled strip lets them revisit the scent on their own terms.',
      },
      guided: {
        prompt: 'Someone is curious about how a scent develops. What is a good first invitation?',
        options: [
          'Reach for their wrist.',
          'Spray the air around them.',
          'Explain the options and ask if they prefer paper or skin.',
        ],
        correct: 2,
        hint: 'Keep the choice with the customer.',
        explanation: 'Give a clear choice and wait for permission before spraying.',
      },
      stretch: {
        prompt: 'Two strips have started to smell alike to the customer. What would help?',
        options: [
          'Add a third fragrance.',
          'Label the strips and offer time to revisit them separately.',
          'Spray both again at once.',
        ],
        correct: 1,
        hint: 'Reduce the number of stimuli.',
        explanation: 'Time and clear labels help someone compare without adding more scents.',
      },
    },
  },
  close: {
    title: 'Leave the door open',
    intro:
      'At the end of a consultation, summarise the customer’s own preference. Agree on a next step that suits their timing, even when they leave without buying.',
    example:
      '“You preferred the quieter cedar. Would you like the name on a card so you can come back to it?”',
    drills: {
      check: {
        prompt: '“I want to see how this wears before I decide.” What is a useful close?',
        options: [
          'Tell them the price may change.',
          'Write down the scent and invite them to come back later.',
          'Start wrapping the bottle.',
        ],
        correct: 1,
        hint: 'Make it easy to return.',
        explanation:
          'A simple reference protects the customer’s decision time and makes it easy to find the scent again.',
      },
      guided: {
        prompt: 'The customer has chosen a gift and asks for the final price. What do you do?',
        options: [
          'Give the price clearly and ask about wrapping.',
          'Introduce another range.',
          'Start collecting their contact details.',
        ],
        correct: 0,
        hint: 'Answer the question first.',
        explanation: 'A clear price and relevant service help them conclude the visit comfortably.',
      },
      stretch: {
        prompt: '“I may already have something similar at home.” What would you suggest?',
        options: [
          'Guarantee that this is completely unique.',
          'Suggest buying both sizes.',
          'Offer a labelled sample to compare at home, if available.',
        ],
        correct: 2,
        hint: 'Offer a way to check the concern.',
        explanation: 'A comparison at home can resolve uncertainty without pushing a purchase.',
      },
    },
  },
}

export type Plan = { skill: Skill; format: Exclude<Format, 'lesson'>; reason: string }
export type Evidence = { skill: Skill; outcome: Outcome | null; errors: number; passed: boolean }

// Never infer individual behaviour from the store’s revenue or the number of items sold.
export const practiceTitles = {
  guided: 'Guided practice',
  stretch: 'A harder call',
  refresh: 'Quick refresher',
}
export function recommend(e: Evidence): Plan {
  const { skill, outcome, errors, passed } = e
  if (outcome === 'coach')
    return {
      skill,
      format: 'guided',
      reason:
        'Your manager suggested another try. Rehearse two moments with hints before your next conversation.',
    }
  if (outcome === 'seen')
    return {
      skill,
      format: 'stretch',
      reason: 'Your manager saw this skill in action. Try one trickier decision without a hint.',
    }
  if (errors && !passed)
    return {
      skill,
      format: 'guided',
      reason:
        'You left a question open last shift. Try a guided example first, then revisit the decision.',
    }
  return {
    skill,
    format: 'refresh',
    reason:
      outcome === 'later'
        ? 'Your observation was postponed. This short refresher is optional and the observation stays open.'
        : 'There is no observation yet. Revisit a familiar situation at your own pace.',
  }
}
