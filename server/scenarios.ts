import { topics, type Question } from './lessons.ts'
import type { Format, Skill } from '../shared/model.ts'

// Correct response first in the authoring format. Rotate its position for the learner.
function q(
  prompt: string,
  best: string,
  other: string,
  alternative: string,
  hint: string,
  explanation: string,
): Question {
  return { prompt, options: [best, other, alternative], correct: 0, hint, explanation }
}

type Chapter = { title: string; card: Question; intro: string; example: string }
const lessons: Record<Skill, Chapter[]> = {
  listen: [
    { ...topics.listen, card: topics.listen.drills.check },
    {
      title: 'A familiar face',
      card: q(
        'A regular arrives with a friend. You remember her last gift purchase. How do you welcome them?',
        'Greet both and ask where they would like to start.',
        'Ask how the surprise gift went.',
        'Set out her usual perfume for both to try.',
        'Let her choose what to share.',
        'Recognition can be warm and discreet. The previous purchase may concern someone present.',
      ),
      intro:
        'A returning guest may be pleased to see you and still want to keep a past purchase private. Let them decide how to introduce the visit.',
      example: '“It’s lovely to see you again. Welcome to you both. Where would you like to start?”',
    },
    {
      title: 'A moment to wait',
      card: q(
        'Two people are waiting for their preferred advisor. Another advisor is free. What do you offer?',
        'Give a realistic wait estimate and offer either a seat or help now.',
        'Send them straight to the available advisor.',
        'Promise the preferred advisor will be free in a minute.',
        'Preserve the choice they made.',
        'Acknowledge their loyalty and give them control of the wait.',
      ),
      intro:
        'A wait feels different when a guest knows what to expect. Check availability before you give a time and let them choose how to spend it.',
      example:
        '“Elena is finishing a consultation. Shall I check how long she’ll be and bring you a seat?”',
    },
    {
      title: 'Translate a feeling',
      card: q(
        '“I want a fragrance that feels expensive, but absolutely quiet.” What would you ask first?',
        '“What would quiet mean to you when you wear it?”',
        '“What is your highest budget?”',
        '“Shall I bring our signature extrait?”',
        'Expensive and quiet can mean several things.',
        'Discover whether the guest means soft projection, discreet packaging or a private ritual.',
      ),
      intro:
        'When a guest uses a word like elegant, ask what that feels like to them before you choose a bottle.',
      example: '“When you imagine something elegant, is there a place or a moment that comes to mind?”',
    },
    {
      title: 'Make space for two',
      card: q(
        'A couple is choosing a wedding scent. One person answers every question for the wearer. What next?',
        'Invite the wearer to describe their favourite moment so far.',
        'Accept the more vocal partner’s favourite.',
        'Split the pair up for separate consultations.',
        'Who will wear this memory?',
        'Bringing the wearer back into the conversation lets both participate without embarrassment.',
      ),
      intro:
        'Notice who is doing the talking and who will wear the fragrance. Give both people space for a first impression.',
      example: '“Let’s try a strip each. I’d love to hear what you each notice first.”',
    },
    {
      title: 'The silent guest',
      card: q(
        'A visitor asks to browse alone but keeps returning to a particular bottle. What is your next move?',
        'Stay available and let them signal when ready.',
        'Start telling the story of the bottle.',
        'Bring the matching candle to the display.',
        'A clear preference has already been expressed.',
        'Interest in a bottle is different from an invitation to intervene.',
      ),
      intro:
        'A guest who wants to browse may still need an easy way to find you. Offer that once, then step back.',
      example: '“Take your time. I’ll be at the counter if you’d like to try anything.”',
    },
    {
      title: 'Start with a memory',
      card: q(
        '“My father used to wear something after shaving. I wish I knew its name.” What is a sensitive opening?',
        '“What do you remember most about the smell?”',
        '“Was it a traditional lavender cologne?”',
        '“Shall we try our best-selling aftershave?”',
        'Avoid supplying the guest’s memory for them.',
        'An open sensory question allows a personal description to guide your search.',
      ),
      intro:
        'A scent memory often comes with a place or texture. Let the guest describe the part they want to recapture.',
      example: '“What do you remember most clearly about that morning ritual?”',
    },
  ],
  pair: [
    { ...topics.pair, card: topics.pair.drills.check },
    {
      title: 'Keep the iris clear',
      card: q(
        '“I love the powder in this iris. I only want to soften the green edge.” Which comparison helps?',
        'The original next to a trace of soft musk with iris.',
        'Two much richer florals beside each other.',
        'A full spray of a dark leather over the only iris strip.',
        'Keep the reference intact.',
        'A measured change and a separate reference help the wearer judge exactly what changed.',
      ),
      intro:
        'Start by naming what the guest wants to keep. Use a small contrast so they can still recognise their favourite detail.',
      example: '“Let’s keep that soft, powdery note in view as we compare the two.”',
    },
    {
      title: 'Work with a routine',
      card: q(
        'The guest owns a scented hair oil and wants a fragrance for it. Where do you start?',
        'Ask what the oil smells like once it settles.',
        'Select a matching hair mist first.',
        'Assume a perfume from the same brand will match.',
        'Find the scent they already live with.',
        'Understanding the existing product is more useful than matching packaging or category.',
      ),
      intro:
        'Another scented product may already be part of the guest’s routine. Ask about it before building a pairing.',
      example: '“What do you usually wear with your hair oil, and how do they smell together?”',
    },
    {
      title: 'Use what they own',
      card: q(
        'A collector wants a twist on a familiar sandalwood without buying two bottles. What would help?',
        'Build around the sandalwood they already own.',
        'Suggest replacing it with the newest launch.',
        'Present two small bottles as a set.',
        'Respect the existing collection.',
        'A recommendation can add value by giving the guest a new way to use a favourite.',
      ),
      intro:
        'A familiar fragrance from home can be one half of the pairing. Establish which bottle the guest already owns.',
      example: '“Which version of the sandalwood do you wear? We can look for a single companion to it.”',
    },
    {
      title: 'A lighter footprint',
      card: q(
        'A guest loves oud but works close to colleagues. They want a daytime variation. Where do you begin?',
        'Explore a lighter application of the original first.',
        'Add a projecting citrus to balance its weight.',
        'Offer the most concentrated version in a travel size.',
        'Is another product necessary?',
        'Changing the way a scent is worn can answer the brief without adding more volume.',
      ),
      intro:
        'Ask where and how the guest plans to wear a blend. In a shared space, a discreet effect may matter more than intensity.',
      example: '“How close would you like someone to be before they notice your fragrance?”',
    },
    {
      title: 'One change at a time',
      card: q(
        'A guest likes a layered combination but cannot tell which note adds sweetness. How do you help?',
        'Compare each component separately with the blend.',
        'Try the combination in a different room.',
        'Introduce a drier third ingredient.',
        'Isolate one variable.',
        'Single-scent references let the guest make an informed choice about the blend.',
      ),
      intro:
        'A useful trial changes one thing at a time. Keep an unaltered strip alongside the blend so the guest can compare.',
      example:
        '“Here is the original on its own. Let’s see what happens to the sweetness when we add the second scent.”',
    },
    {
      title: 'Name the difference',
      card: q(
        '“I can barely tell these two combinations apart.” How do you respond?',
        'Invite a pause and ask whether either improves on the original.',
        'Give a detailed technical explanation of both formulas.',
        'Tell them which version other clients prefer.',
        'Make a simpler choice possible.',
        'If the difference has little value to the wearer, the original may be the best answer.',
      ),
      intro:
        'When two combinations seem alike, give the guest a break. Come back to one detail they cared about.',
      example: '“Shall we leave these to settle and come back to the dry finish you liked?”',
    },
  ],
  sample: [
    { ...topics.sample, card: topics.sample.drills.check },
    {
      title: 'A clean comparison',
      card: q(
        'A guest arrives wearing a strong amber and wants to judge a delicate tea scent. What is your first offer?',
        'A clearly marked clean strip.',
        'The same spot where they applied amber.',
        'A stronger tea scent to overpower the amber.',
        'Keep the two scents separate.',
        'A clean reference gives the guest a fair first impression of the delicate scent.',
      ),
      intro:
        'An existing scent can colour a new trial. A clean strip gives the guest a separate reference to come back to.',
      example: '“Would you like a fresh strip so you can smell the tea on its own?”',
    },
    {
      title: 'One wrist left',
      card: q(
        'Three fragrances are shortlisted. The guest wants one more skin trial and has one clean wrist. What next?',
        'Ask which finalist they most want to wear.',
        'Place all three in a row on the same wrist.',
        'Choose the most expensive finalist for them.',
        'Let the guest prioritise.',
        'Comparing on paper first helps reserve the last skin trial for a real contender.',
      ),
      intro:
        'Help the guest reserve the last available patch of skin for the scent they most want to live with.',
      example: '“Which of these would you most like to revisit in an hour?”',
    },
    {
      title: 'The first minute',
      card: q(
        '“That smells sharper than I remember.” You have just sprayed a strip. What would you offer?',
        'Let it settle and come back to it.',
        'Add another spray to develop the base.',
        'Explain that the old formula must have changed.',
        'Avoid guessing about the formula.',
        'A freshly sprayed reference can change. A short pause makes a fairer comparison possible.',
      ),
      intro:
        'The first few seconds can be fleeting. Give the opening time to settle and listen to the guest’s own description.',
      example: '“Let’s put this one aside for a moment. I’d like to hear how it changes for you.”',
    },
    {
      title: 'Follow the guest’s lead',
      card: q(
        'A guest holds out a wrist, then hesitates as you lift the bottle. What do you do?',
        'Pause and confirm what they prefer.',
        'Use a very small spray because the wrist is extended.',
        'Switch to their other wrist.',
        'Notice the change in body language.',
        'Checking again keeps the guest in control throughout the trial.',
      ),
      intro:
        'Permission can change during a trial. A moment of hesitation is a reason to pause with the bottle lowered.',
      example: '“We can pause here. Would you prefer a strip or a little time?”',
    },
    {
      title: 'Label the favourites',
      card: q(
        'Two guests want to take home strips of the same two scents in different strengths. How should you prepare them?',
        'Label each with name and concentration before spraying.',
        'Write the collection name on their shared envelope.',
        'Mark the caps and ask them to remember the order.',
        'Make comparison possible later.',
        'A meaningful label preserves the exact reference after the guests leave.',
      ),
      intro:
        'Before handing over several strips, make each one easy to identify later. Ask which details matter to the guest.',
      example: '“Shall I write the name and concentration on each of your strips?”',
    },
    {
      title: 'At a busy counter',
      card: q(
        'A guest wants a demonstration beside a queue of people. How do you keep the trial personal?',
        'Offer a quiet testing spot and ask their preferred format.',
        'Mist the air above the queue.',
        'Pass around a freshly sprayed tester.',
        'Consider the people who have not requested a trial.',
        'Separating the trial from the queue respects other guests and improves the comparison.',
      ),
      intro:
        'A guest’s invitation to spray covers their trial. Choose a place that also gives the people nearby room.',
      example: '“We have a little more space at the testing table. Would you like to try it there?”',
    },
  ],
  close: [
    { ...topics.close, card: topics.close.drills.check },
    {
      title: 'A discreet gift',
      card: q(
        'The person receiving a gift is beside the buyer. The buyer asks about returns. What do you do?',
        'Offer to explain the policy privately and verify the gift receipt.',
        'Read out the price and conditions at the counter.',
        'Promise a full exchange on every product.',
        'Keep the surprise and check the actual terms.',
        'A discreet explanation preserves the occasion and avoids a promise the store cannot honour.',
      ),
      intro:
        'Think about what the recipient might overhear. Offer the buyer a discreet moment to confirm gift details.',
      example: '“May I walk you through our gift options over here while I prepare the box?”',
    },
    {
      title: 'One last detail',
      card: q(
        'Before wrapping, you see the box says eau de toilette. The guest sampled the parfum. How do you proceed?',
        'Pause, confirm the exact version and check stock.',
        'Wrap it because the names are the same.',
        'Tell them the lighter strength will suit them better.',
        'Match what they chose.',
        'Concentration is part of the reference. Resolve it before the guest pays.',
      ),
      intro:
        'Similar boxes can hide a different concentration or size. Match the choice to the tester and read the label together.',
      example: '“You chose the parfum in 50 ml. Shall we check the box together before I wrap it?”',
    },
    {
      title: 'A quiet goodbye',
      card: q(
        'After a long consultation the guest says they need to leave empty-handed. What is an elegant close?',
        'Thank them and offer a card with their favourite.',
        'Ask which price might change their mind.',
        'Offer one final launch before they go.',
        'Respect the decision to leave.',
        'A helpful reference gives the guest a reason to return when ready.',
      ),
      intro:
        'A guest who leaves without buying may return. End the conversation with one useful detail and a warm goodbye.',
      example: '“I enjoyed exploring these with you. Would you like the name of the cedar on a card?”',
    },
    {
      title: 'An unavailable size',
      card: q(
        'The requested small bottle is sold out. What would you say first?',
        '“May I check another boutique for that size?”',
        '“The large bottle is the better investment.”',
        '“I can guarantee delivery by tomorrow.”',
        'Confirm availability before making a promise.',
        'Trying to source the exact request respects both the size and budget.',
      ),
      intro:
        'When a size is unavailable, first find out what you can verify. The reason for that particular size may be important.',
      example: '“I can check which boutique has the 30 ml. Would that be helpful?”',
    },
    {
      title: 'A private return',
      card: q(
        'The guest declines to leave contact details but wants to find the fragrance again. What can you offer?',
        'A written reference they can keep.',
        'A follow-up text via a colleague.',
        'An account registered under a nickname.',
        'Make a return possible on their terms.',
        'A simple card preserves the reference without requiring personal information.',
      ),
      intro:
        'A guest can keep a record of their visit without sharing contact details. Include enough information to find the exact scent again.',
      example: '“Here’s the reference and size we tried today. You can bring this card back any time.”',
    },
    {
      title: 'Before the ribbon',
      card: q(
        'A buyer needs to pack a boxed perfume in a very small suitcase. Which final question helps?',
        '“Would you prefer compact wrapping or the full gift box?”',
        '“Would another matching item fit?”',
        '“Shall I use our largest carrier?”',
        'Finish around the practical detail.',
        'A thoughtful packing choice can be the service detail a traveller remembers.',
      ),
      intro:
        'Presentation is part of the service. Check how the gift will travel before choosing the packaging.',
      example: '“How will you be carrying the gift home? I can keep the wrapping compact.”',
    },
  ],
}

// Independent cases for optional practice. Guided sessions add a second decision.
const practice: Record<Skill, Question[]> = {
  listen: [
    topics.listen.drills.guided,
    topics.listen.drills.stretch,
    q(
      '“I wear his old scarf for the scent. Can you help?” Where do you start?',
      'Ask whether they want to recall it or find something new.',
      'Ask the price of the scarf.',
      'Choose a traditional masculine fragrance.',
      'Leave room for what the memory means.',
      'A memory can be a starting point or the whole purpose of the visit. Ask which.',
    ),
    q(
      'A guest asks quietly about price while friends discuss the rarest collection. How do you respond?',
      'Show the price discreetly and offer a private comparison.',
      'Call out the least expensive option.',
      'Continue presenting rare editions first.',
      'Match the guest’s discretion.',
      'A quiet answer protects their privacy and keeps the conversation comfortable.',
    ),
    q(
      'A returning guest wants “the blue one” and points to a display that changed last week. What next?',
      'Ask what the bottle and scent were like.',
      'Take the current blue bottle to the till.',
      'Offer the blue bestseller on a strip.',
      'Check the reference before proceeding.',
      'A familiar location may now hold a different fragrance. Rebuild the reference together.',
    ),
    q(
      'A guest says “nothing floral” but loves a jasmine strip. What is your next question?',
      '“What did you enjoy in this one?”',
      '“Are you sure you dislike flowers?”',
      '“Shall I show you our entire jasmine line?”',
      'Follow the reaction.',
      'The customer may use floral differently from the brand. Their own words help refine the choice.',
    ),
    q(
      '“My usual advisor knows which perfume I bought.” They are with another guest. What helps?',
      'Offer to wait or reconstruct the choice together.',
      'Interrupt the other consultation immediately.',
      'Bring the advisor’s usual recommendation.',
      'Respect both visits.',
      'The customer can choose continuity or speed without disrupting someone else.',
    ),
    q(
      'At the entrance a guest says they have a reservation, but the host is helping someone. What is your first response?',
      'Welcome them and confirm the appointment discreetly.',
      'Tell them to join the main queue.',
      'Invite them to try a new launch while you wait.',
      'Acknowledge the reason for the visit.',
      'Confirming their plans shows they have been heard before suggesting how to spend the wait.',
    ),
  ],
  pair: [
    topics.pair.drills.guided,
    topics.pair.drills.stretch,
    q(
      '“My partner likes this smoky scent. I find it heavy.” They want to share one bottle. How do you proceed?',
      'Ask both which qualities they would keep.',
      'Choose the partner’s preferred pairing.',
      'Add a second smoky scent for evenings.',
      'Find the shared brief.',
      'A shared product needs a common starting point before you explore ways to vary it.',
    ),
    q(
      'A guest wants a scented hand cream for a favourite perfume. There is no matching product. What do you offer?',
      'Explain the gap and offer a compatible comparison if desired.',
      'Call a similar cream an exact match.',
      'Present the entire bath collection.',
      'Distinguish complementary from identical.',
      'A comparison lets the guest judge harmony without promising an exact match.',
    ),
    q(
      'A collector asks how to reproduce a blend at home. What is useful?',
      'Write the two references and how the comparison was prepared.',
      'Repeat both notes from memory.',
      'Give the collection brochure alone.',
      'Make the result reproducible.',
      'The exact products and proportions matter more than general layering advice.',
    ),
    q(
      'A guest asks for a drier alternative to vanilla but wants to keep its softness. Which comparison is useful?',
      'A small woody accent beside the original vanilla.',
      'A sweeter vanilla on a second strip.',
      'Two entirely unrelated dry fragrances.',
      'Preserve the part they love.',
      'A controlled contrast helps them judge both the new dryness and the remaining softness.',
    ),
    q(
      'After choosing a bottle the guest looks at travel sizes and mentions a handbag. What next?',
      'Ask whether they want the same scent to carry.',
      'Assume a second fragrance is needed.',
      'Replace the bottle with a travel set.',
      'Clarify whether the need is format or scent.',
      'A question can reveal that a smaller format solves the whole problem.',
    ),
    q(
      '“My skin already smells of orange blossom lotion. I want the perfume to stay the star.” Which trial helps?',
      'Compare the perfume alone and over the lotion with permission.',
      'Cover the lotion with more perfume.',
      'Choose an orange blossom perfume without testing.',
      'Compare both contexts.',
      'Seeing the difference helps the wearer decide whether the lotion competes.',
    ),
  ],
  sample: [
    topics.sample.drills.guided,
    topics.sample.drills.stretch,
    q(
      'A guest asks for a spray on a vintage silk scarf. Which first response is prudent?',
      'Explain the risk to fabric and offer a strip beside it.',
      'Use a fine mist on a hidden edge.',
      'Spray from further away.',
      'Protect the valued item.',
      'A separate strip lets the guest explore without applying anything to delicate fabric.',
    ),
    q(
      'The guest asks which wrist holds cedar. You did not make a note and are unsure. What next?',
      'Admit the uncertainty and prepare a labelled paper reference.',
      'Guess based on the stronger wrist.',
      'Repeat both sprays in reverse order.',
      'Restore a reliable reference.',
      'A fresh labelled comparison is more useful than manufactured certainty.',
    ),
    q(
      '“My favourite smells different here than at home.” What would you suggest?',
      'Confirm the version and offer a take-home test if possible.',
      'Tell them their bottle must be old.',
      'Insist the difference is the lighting.',
      'Check the reference and setting.',
      'Verify what can be checked and give them a way to compare in familiar surroundings.',
    ),
    q(
      'A guest wants to test a fragrance for their absent partner. What would you offer?',
      'A labelled reference and a sample if the boutique allows.',
      'Guarantee it will smell the same on their partner.',
      'Try it on yourself and decide for them.',
      'Help the intended wearer choose.',
      'The absent wearer can make a personal decision with a clear reference.',
    ),
    q(
      'The guest wants to spray their own wrist. What do you do?',
      'Offer the tester if policy permits and explain the nozzle.',
      'Spray it for them before handing it over.',
      'Give them a sealed retail unit to open.',
      'Respect who controls the trial.',
      'Helping them handle the tester can be enough.',
    ),
    q(
      'A guest says the fragrance counter feels overwhelming. How should you continue?',
      'Pause the trial and offer a quieter place to sit.',
      'Bring a lighter scent instead.',
      'Compare only the two strongest references.',
      'Notice a request for less stimulation.',
      'A break can improve comfort and preserve their freedom to stop.',
    ),
  ],
  close: [
    topics.close.drills.guided,
    topics.close.drills.stretch,
    q(
      'The guest is torn between a refill and a new bottle. What should you verify first?',
      'Check the exact bottle is refillable and compatible.',
      'Compare the two packaging colours.',
      'Offer the largest refill automatically.',
      'Confirm compatibility.',
      'A refill only helps if it works with the bottle they own.',
    ),
    q(
      'A traveller asks if a gift can be delivered to their hotel before departure. What can you promise?',
      'Offer to verify the cut-off and delivery window.',
      'Promise it will arrive before check-out.',
      'Tell the guest to leave payment and call later.',
      'Confirm the timing first.',
      'A verified timeline lets the guest choose a reliable delivery or collection option.',
    ),
    q(
      'At payment a guest says the total is higher than expected. What is your immediate response?',
      'Pause and review each item and its price together.',
      'Continue payment and offer a receipt.',
      'Apply a discount before checking the items.',
      'Resolve the discrepancy first.',
      'A transparent total protects trust and lets the customer make a clear decision.',
    ),
    q(
      'A client wants a handwritten gift card in a language you do not speak. How do you help?',
      'Ask them to provide the exact text and check the copy.',
      'Improvise a short translation.',
      'Use the usual printed card without asking.',
      'Preserve the personal message.',
      'Confirming the exact wording avoids a mistake in a meaningful gift.',
    ),
    q(
      'A guest asks you to hold a limited edition until next week. The hold policy is unclear. What next?',
      'Check the hold period before offering a collection time.',
      'Set aside the bottle for a week.',
      'Tell them to buy immediately or lose it.',
      'Only offer a commitment the store can meet.',
      'A precise hold window is more reassuring than an uncertain promise.',
    ),
    q(
      '“Please don’t add any samples.” What belongs in the bag?',
      'Only the agreed purchase and requested paperwork.',
      'One exclusive miniature as a surprise.',
      'A perfumed card to introduce the next launch.',
      'They already gave a preference.',
      'A restrained finish can feel more personal than an unsolicited extra.',
    ),
  ],
}
const follow: Record<Skill, Question[]> = {
  listen: [
    q(
      'Another guest says “I would buy it if it came in a smaller size.” How do you respond?',
      'Ask which size would suit them and check availability.',
      'Start wrapping the full bottle.',
      'Discuss the value per millilitre first.',
      'Listen for the constraint.',
      'A practical size question can be answered without pressure.',
    ),
    q(
      'A visitor is looking for a gift and knows only the recipient’s favourite place. What do you ask?',
      '“What do they love about that place?”',
      '“What age are they?”',
      '“Would a bestseller work?”',
      'Build on their clue.',
      'A detail about the place can guide you toward an atmosphere or ingredient.',
    ),
    q(
      'A guest asks for something fresh but dislikes citrus. Which question helps?',
      '“Do you picture cool leaves, sea air or something else?”',
      '“Would you reconsider bergamot?”',
      '“Do you prefer the blue bottle?”',
      'Open up the word fresh.',
      'Offer a vocabulary without restricting their answer.',
    ),
    q(
      'A visitor declines assistance twice. What is the kindest next step?',
      'Let them browse and remain available.',
      'Suggest a shorter explanation.',
      'Ask a colleague to approach them.',
      'Respect repeated signals.',
      'Giving space can be active hospitality.',
    ),
    q(
      'The door opens while you are with a client and the host is busy. What do you do?',
      'Acknowledge the arrival and signal the host without abandoning your guest.',
      'Leave your client without explanation.',
      'Wait for the newcomer to approach the till.',
      'Include both guests.',
      'A short welcome can bridge the wait.',
    ),
    q(
      'A regular asks for something different this time. What do you ask first?',
      '“What would you like to change?”',
      '“Shall I get your usual bottle?”',
      '“Have you tried our most expensive release?”',
      'Let curiosity replace routine.',
      'Being remembered should still leave room for change.',
    ),
    q(
      'A client prefers to discuss a purchase away from the group. What do you offer?',
      'A quieter consultation space.',
      'A louder summary so everyone can participate.',
      'A catalogue for the entire group.',
      'Follow the request for privacy.',
      'A small change of setting can make the conversation easier.',
    ),
  ],
  pair: [
    q(
      '“My budget covers one bottle.” What should you compare?',
      'One purchase against what they already have.',
      'Two bottles with different caps.',
      'A pair outside the stated budget.',
      'Respect the spending limit.',
      'Start with a choice the customer can actually make.',
    ),
    q(
      'The guest wants a softer evening scent. Which reference do you keep?',
      'The original on its own.',
      'The strongest blend only.',
      'The new accent alone.',
      'They need a baseline.',
      'Keep an unaltered reference for comparison.',
    ),
    q(
      'A guest rejects the proposed pairing. How do you respond?',
      'Acknowledge the preference and return to the favourite.',
      'Suggest a larger bottle of the accent.',
      'Repeat the blend on their wrist.',
      'Accept the decision.',
      'One declined option does not need another sales pitch.',
    ),
    q(
      'The client asks why you chose this body milk. What makes the answer personal?',
      'Refer to the soft texture and scent they asked for.',
      'List the collection’s awards.',
      'Describe its sales rank.',
      'Return to their words.',
      'A specific reason shows the recommendation was made for them.',
    ),
    q(
      'The guest cannot find the rose after adding incense. What should you change first?',
      'Try less incense on a separate comparison.',
      'Double the incense.',
      'Introduce a third note.',
      'Keep the rose recognisable.',
      'Changing one amount makes the result easier to judge.',
    ),
    q(
      'A customer wants matching bath products but dislikes scented creams. What do you show?',
      'Ask if a wash would suit their routine.',
      'Recommend the body butter.',
      'Bring a complete gift box.',
      'Choose a format they use.',
      'A complementary product only helps when it fits their life.',
    ),
    q(
      '“May I live with the first fragrance for a week?” What is a useful finish?',
      'Offer to note the pairing for a later visit.',
      'Reserve the second bottle automatically.',
      'Include it in the total.',
      'Give the decision time.',
      'Preserve an idea without turning it into an obligation.',
    ),
  ],
  sample: [
    q(
      'A guest has chosen a paper test. How do you present the strip?',
      'Label it and leave the clean end for them to hold.',
      'Hand over an unmarked group of strips.',
      'Spray it while they hold it.',
      'Keep the experience clear.',
      'A clean handle and a name make the strip useful after the consultation.',
    ),
    q(
      'The first spray from a tester fails. What do you do?',
      'Check the atomiser away from the guest.',
      'Pump repeatedly toward their wrist.',
      'Hand them the leaking bottle.',
      'Check the equipment first.',
      'A controlled trial starts with a working tester.',
    ),
    q(
      'A guest asks whether the sample is the same concentration as the tester. How do you respond?',
      'Check both labels with them.',
      'Rely on the common name.',
      'Assume all samples are lighter.',
      'Verify the reference.',
      'Identical names can cover different strengths.',
    ),
    q(
      'The guest is ready to stop after one strip. What next?',
      'Pause and ask if they want the reference.',
      'Present the other planned strips.',
      'Move directly to skin.',
      'End when requested.',
      'A good trial respects the guest’s pace.',
    ),
    q(
      'A customer asks when to revisit a scent. What can you suggest?',
      'Return to the labelled strip after a break.',
      'Respray it every few minutes.',
      'Judge only the opening.',
      'Allow time for change.',
      'A second impression can differ from the opening.',
    ),
    q(
      'A duo is comparing strips. How can you avoid a mix-up?',
      'Write the reference on each strip separately.',
      'Use an identical blank sleeve for each.',
      'Stack the strips together in one envelope.',
      'Separate the references.',
      'Individual labels let both guests compare reliably.',
    ),
    q(
      'A customer prefers to watch a demonstration. Where do you start?',
      'Show the method on a strip with their agreement.',
      'Use their sleeve as an example.',
      'Choose a wrist without asking.',
      'They asked to watch.',
      'A paper demonstration leaves the guest in control.',
    ),
  ],
  close: [
    q(
      'A buyer asks for the price to stay out of a gift. What do you check?',
      'Gift receipt options and removable price labels.',
      'The recipient’s address.',
      'Whether they want a larger size.',
      'Think through the unwrapping.',
      'A small detail can preserve a surprise.',
    ),
    q(
      '“Can I come back tomorrow?” How do you help?',
      'Confirm opening hours and provide the reference.',
      'Ask for a deposit immediately.',
      'Take a phone number without permission.',
      'Make the return easy.',
      'Clear information lets them decide when to visit.',
    ),
    q(
      'An online price differs from the shelf ticket. What should you do?',
      'Verify the item, date and offer conditions.',
      'Promise to match the lower price.',
      'Assume the site is wrong.',
      'Check the facts first.',
      'Confirming the offer avoids an unreliable promise.',
    ),
    q(
      'The guest asks for minimal packaging. Which finish fits?',
      'Ask which packaging they would like to keep.',
      'Add ribbons and a second bag.',
      'Choose an oversized presentation box.',
      'Follow the preference.',
      'The best presentation suits its recipient.',
    ),
    q(
      'The buyer wants to check the spelling of a name before engraving. What do you offer?',
      'Show the exact lettering for approval.',
      'Engrave from memory.',
      'Use the spelling on a previous receipt.',
      'Engraving is permanent.',
      'Confirm the final version with the buyer.',
    ),
    q(
      'A guest wants a specific advisor on the next visit. What is useful?',
      'Offer to check that advisor’s schedule.',
      'Promise they will be here every day.',
      'Share a personal number without asking.',
      'Verify availability.',
      'A confirmed appointment supports continuity.',
    ),
    q(
      'At the door the guest notices the wrong size in the bag. What do you do?',
      'Acknowledge it and check the order with them immediately.',
      'Suggest they return tomorrow.',
      'Ask them to keep the larger bottle.',
      'Take ownership of the correction.',
      'Checking the receipt and box together is a clear first step.',
    ),
  ],
}
const warmups: Record<Skill, string[]> = {
  listen: [
    'What has the guest explicitly asked for?',
    'What matters to the guest right now?',
    'What would you want to know before reaching for a tester?',
    'What might the guest prefer to keep private?',
    'How could you check what you heard?',
    'Where do their words and reactions differ?',
    'How would you preserve their choice of advisor?',
    'How could you give a guest your attention in a busy moment?',
  ],
  pair: [
    'What would you ask before suggesting a second product?',
    'How will you know when the comparison is over?',
    'Which detail matters to both people?',
    'What effect is the guest trying to create?',
    'How could the guest repeat the trial at home?',
    'Which part of the original should stay?',
    'What does the guest want the second item to do?',
    'Which reference should the guest compare the blend against?',
  ],
  sample: [
    'Who decides how the trial takes place?',
    'How many scents can the guest still distinguish?',
    'Which part of this request needs a pause?',
    'What do you know for certain about this trial?',
    'How could you help the guest compare two settings?',
    'Who will ultimately wear this fragrance?',
    'How much help does the guest want?',
    'What does a comfortable trial look like here?',
  ],
  close: [
    'Which detail would help the guest complete their purchase?',
    'What is still making the guest hesitate?',
    'What do you need to check before promising anything?',
    'What can the guest rely on before departure?',
    'What would help the guest feel confident about the total?',
    'How can you make sure the message is exactly right?',
    'What promise can you keep?',
    'What is the guest expecting to find when they open the bag?',
  ],
}
function turn(q: Question, offset: number): Question {
  const k = ((offset % 3) + 3) % 3
  return {
    ...q,
    options: [...q.options.slice(k), ...q.options.slice(0, k)],
    correct: (q.correct - k + 3) % 3,
  }
}
export function scenario(skill: Skill, format: Format, variant: number) {
  const chapter = lessons[skill][variant % lessons[skill].length]
  const optional = practice[skill][variant % practice[skill].length]
  const extra = follow[skill][variant % follow[skill].length]
  // Different lanes have disjoint banks. The first two demo cases keep their original order.
  const first = format === 'lesson' ? chapter.card : optional
  const cards = [turn(first, variant < 2 && format !== 'lesson' ? 0 : variant)]
  if (format === 'guided') cards.push(turn(extra, variant + 2))
  if (format === 'lesson')
    return { title: chapter.title, intro: chapter.intro, example: chapter.example, cards }
  const intro = {
    guided: 'Take one conversation at a time. Read the cue, choose a response and see how it lands.',
    refresh:
      'Recall a conversation from your last shift. Think of the first sentence you would use with a new guest.',
    stretch:
      'Look for the detail that changes the decision. Choose a response and compare your reasoning with the feedback.',
  }[format]
  const example =
    format === 'stretch'
      ? 'What would you say out loud to this guest, and why?'
      : warmups[skill][variant % warmups[skill].length]
  return { title: chapter.title, intro, example, cards }
}
