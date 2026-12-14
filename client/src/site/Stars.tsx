export default function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span style={{ color: "#f0b429", letterSpacing: 2 }} aria-label={`${value} out of 5`}>
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

// END