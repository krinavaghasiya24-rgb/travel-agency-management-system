const GRADIENTS = [
  "linear-gradient(135deg,#bfe8e2,#e2f5f1)",
  "linear-gradient(135deg,#ffd6c4,#fff0e6)",
  "linear-gradient(135deg,#d9d0f5,#efeafb)",
  "linear-gradient(135deg,#cfe3f7,#eaf3fc)",
  "linear-gradient(135deg,#fbd3df,#fdeaf0)",
  "linear-gradient(135deg,#fff0c2,#fff8e0)",
];

const EMOJI: [string, string][] = [
  ["skiing", "❄️"], ["scuba", "🤿"], ["beach", "🏖️"], ["fort", "🏰"], ["houseboat", "🛶"],
  ["theme park", "🎢"], ["desert", "🏜️"], ["cherry", "🌸"], ["wine", "🍷"], ["biking", "🏍️"], ["trek", "🥾"],
];

export function gradient(id: number): string {
  return GRADIENTS[id % GRADIENTS.length];
}

export function emojiFor(activities: string[] | null): string {
  const text = (activities ?? []).join(" ").toLowerCase();
  for (const [key, emoji] of EMOJI) {
    if (text.includes(key)) return emoji;
  }
  return "✈️";
}

export function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
}

// Put your real WhatsApp number here: country code + number, no + or spaces
export const WHATSAPP_NUMBER = "919999999999";

// END