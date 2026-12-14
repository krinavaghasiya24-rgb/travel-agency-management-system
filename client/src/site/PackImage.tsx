import { useState } from "react";
import type { ReactNode } from "react";
import { emojiFor, gradient } from "./ui";
import { packageImage } from "./images";

export default function PackImage(props: {
  id: number;
  name: string;
  activities: string[] | null;
  height: number;
  radius?: number;
  className?: string;
  children?: ReactNode;
}) {
  const src = packageImage(props.name);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`photo ${props.className ?? ""}`}
      style={{
        height: props.height,
        background: gradient(props.id),
        borderRadius: props.radius ?? 0,
      }}
    >
      {src !== null && !failed ? (
        <img src={src} alt={props.name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="photo-emoji">{emojiFor(props.activities)}</span>
      )}
      {props.children}
    </div>
  );
}

// END