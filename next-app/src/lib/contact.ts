export type Field = "name" | "email" | "phone" | "message";
export type Values = Record<Field, string>;

const rules: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim() ? "" : "Enter your name"),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address"),
  phone: (v) => (!v.trim() || /^\+?[\d\s()-]{7,18}$/.test(v.trim()) ? "" : "Enter a valid number, or leave this empty"),
  message: (v) => (v.trim().length >= 10 ? "" : "Write at least 10 characters"),
};

export function validate(values: Values) {
  const errors: Partial<Values> = {};
  (Object.keys(rules) as Field[]).forEach((f) => {
    const problem = rules[f](values[f]);
    if (problem) errors[f] = problem;
  });
  return errors;
}

export const projectEnquiry = `Hi Himanshu,

What the app should do:
Android, iOS or both:
Existing design, API or code:
Deadline:
`;

/** Sends through Formspree. The form ID comes from the environment. */
export async function send(values: Values) {
  const id = process.env.NEXT_PUBLIC_FORMSPREE_ID;
  if (!id) throw new Error("NEXT_PUBLIC_FORMSPREE_ID is not set");
  const response = await fetch(`https://formspree.io/f/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Formspree answered ${response.status}`);
}
