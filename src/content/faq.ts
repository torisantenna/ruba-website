/**
 * FAQ — questions and categories verbatim from Figma "FAQ & Q&A — Main page" (3872:50366).
 * The design shows every item collapsed, so no approved answer copy exists yet.
 * `answer: null` renders a clear "answer pending" state instead of invented text.
 * `toConfirm` mirrors the "To confirm" tags in Figma.
 */
export const faqCategories = [
  "Product Information",
  "How to Use",
  "Safety & Precautions",
  "Orders & Payments",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Warranty & Product Care",
] as const;

export type FaqCategory = (typeof faqCategories)[number];

export type FaqItem = { id: string; category: FaqCategory; question: string; answer: string | null; toConfirm?: boolean };

export const faqs: FaqItem[] = [
  { id: "what-is-ruba", category: "Product Information", question: "What is RUBA?", answer: null },
  { id: "how-microcurrent-works", category: "Product Information", question: "How does RUBA’s microcurrent technology work?", answer: null },
  { id: "how-to-use", category: "How to Use", question: "How do I use my RUBA device?", answer: null, toConfirm: true },
  { id: "how-often", category: "How to Use", question: "How often should I use RUBA?", answer: null },
  { id: "with-skincare", category: "How to Use", question: "Can I use RUBA with my existing skincare products?", answer: null },
  { id: "track-order", category: "Shipping & Delivery", question: "How can I track my order?", answer: null },
  { id: "payment-methods", category: "Orders & Payments", question: "What payment methods are accepted?", answer: null, toConfirm: true },
  { id: "return-refund", category: "Returns & Refunds", question: "How do I request a return or refund?", answer: null },
  { id: "clean-store", category: "Warranty & Product Care", question: "How should I clean and store my RUBA device?", answer: null, toConfirm: true },
];

/** Home FAQ accordion labels (Figma Component 7–10) → FAQ categories they open. */
export const homeFaqMap: Record<"Product" | "Payment" | "Returns" | "Warranty", FaqCategory[]> = {
  Product: ["Product Information", "How to Use", "Safety & Precautions"],
  Payment: ["Orders & Payments", "Shipping & Delivery"],
  Returns: ["Returns & Refunds"],
  Warranty: ["Warranty & Product Care"],
};

export const faqAnswerPending =
  "The approved answer for this question hasn’t been supplied yet. Our team can help in the meantime.";
