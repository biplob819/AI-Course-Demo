// DEMO DATA ONLY.
// Everything in this file is made up for a classroom demo.
// There are no real customers, orders or companies here.

export const greeting =
  "Hi, I'm Sahaay Bot, a demo assistant. Ask me something, or pick a common question."

export const faqs = [
  {
    id: 'order',
    category: 'Orders',
    question: 'Where is my order?',
    answer:
      'Demo order #DEMO-1042 left our pretend warehouse yesterday and should arrive in 2 to 3 days.',
  },
  {
    id: 'return',
    category: 'Returns',
    question: 'How do I return an item?',
    answer:
      'In this demo, returns are free within 30 days. Go to "My Orders", choose the item and press "Return".',
  },
  {
    id: 'address',
    category: 'Delivery',
    question: 'How do I change my delivery address?',
    answer:
      'You can change the address until the order ships. Open "My Orders", then "Edit delivery address".',
  },
]

// Simple word matching: no AI and no internet, just a lookup.
// These rules catch words that don't appear in the questions themselves.
const keywordReplies = [
  { words: ['order', 'track', 'parcel', 'package'], faqId: 'order' },
  { words: ['return', 'refund', 'exchange'], faqId: 'return' },
  { words: ['address', 'move', 'location'], faqId: 'address' },
]

const fallbackReply =
  "Thanks for your message. This is a demo, so I only know the sample questions on this page. Try asking about an order, a return or an address."

const smallWords = new Set(
  'a an and are can do does for how i in is it my of on or the to what when where which with you your'.split(' '),
)

// "Refunds, please?" -> ['refund', 'please']
function toWords(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((word) => !smallWords.has(word))
    .map((word) => (word.length > 3 ? word.replace(/s$/, '') : word))
}

// faqList is whichever FAQs are on screen: from Supabase, or the local ones above.
// Returns the FAQ that best fits the message, or null when nothing fits.
export function findFaq(text, faqList = faqs) {
  const asked = text.trim().toLowerCase()
  const exact = faqList.find((faq) => faq.question.toLowerCase() === asked)
  if (exact) return exact

  // Otherwise pick the question sharing the most words with the message.
  const words = new Set(toWords(text))
  let best = null
  let bestScore = 0
  for (const faq of faqList) {
    const score = new Set(toWords(faq.question).filter((word) => words.has(word))).size
    if (score > bestScore) {
      best = faq
      bestScore = score
    }
  }
  if (best) return best

  const rule = keywordReplies.find((item) => item.words.some((word) => words.has(word)))
  return (rule && faqList.find((item) => item.id === rule.faqId)) ?? null
}

export function getDemoReply(text, faqList = faqs) {
  return findFaq(text, faqList)?.answer ?? fallbackReply
}
