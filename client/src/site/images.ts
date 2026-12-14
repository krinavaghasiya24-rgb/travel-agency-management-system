// Finds the photo for a package or destination by a word in its name.
// Photos live in client/public/images/packages/
const IMAGES: { keys: string[]; file: string }[] = [
  { keys: ["goa"], file: "goa.jpg" },
  { keys: ["rajasthan", "jaipur", "udaipur"], file: "rajasthan.jpg" },
  { keys: ["manali"], file: "manali.jpg" },
  { keys: ["kerala", "kochi", "backwaters"], file: "kerala.jpg" },
  { keys: ["bali"], file: "bali.jpg" },
  { keys: ["thailand", "bangkok"], file: "thailand.jpg" },
  { keys: ["dubai"], file: "dubai.jpg" },
  { keys: ["singapore"], file: "singapore.jpg" },
  { keys: ["swiss", "switzerland", "zurich"], file: "swiss.jpg" },
  { keys: ["european", "europe", "paris", "rome"], file: "europe.jpg" },
  { keys: ["maldives"], file: "maldives.jpg" },
  { keys: ["japan", "tokyo"], file: "japan.jpg" },
  { keys: ["ladakh", "leh"], file: "ladakh.jpg" },
];

export function packageImage(text: string): string | null {
  const lower = text.toLowerCase();
  for (const item of IMAGES) {
    if (item.keys.some((k) => lower.includes(k))) {
      return `/images/packages/${item.file}`;
    }
  }
  return null;
}

// END