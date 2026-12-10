const GRADIENTS = [
  "linear-gradient(135deg,#0e7c86,#35b6c0)",
  "linear-gradient(135deg,#ff7a3d,#ffb36b)",
  "linear-gradient(135deg,#0a5c63,#2f9e8f)",
  "linear-gradient(135deg,#e8590c,#ff9f43)",
  "linear-gradient(135deg,#1a5f7a,#57c5b6)",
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