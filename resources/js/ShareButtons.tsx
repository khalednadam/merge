import { useEffect, useState } from "react";
import { createShareImage } from "./shareImage.ts";

type Props = { time: string; day: string; level: string; usedHint: boolean };

function saveImage(image: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(image);
  link.download = image.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function ShareButtons({ time, day, level, usedHint }: Props) {
  const [image, setImage] = useState<File | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [postMessage, setPostMessage] = useState("");
  const text = `I solved the ${day} Merge puzzle (${level}) in ${time}${usedHint ? " with hints" : ""}. Can you beat it?`;

  // Phones only open the share sheet straight from a tap, so the image has to be ready beforehand.
  useEffect(() => {
    createShareImage({ time, day, level, usedHint }).then(setImage, () => setHasFailed(true));
  }, [time, day, level, usedHint]);

  if (hasFailed) return <p>The result image could not be made in this browser.</p>;
  if (!image) return <button className="primary" disabled>Preparing your image</button>;

  const shareData = { files: [image], text: `${text} ${location.origin}` };
  // Computers have a share menu too, but it rarely offers X or Instagram.
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.(shareData)) {
    return (
      <button
        className="primary"
        onClick={() => navigator.share(shareData).catch((error: DOMException) => {
          // Closing the share sheet is not a failure.
          if (error.name !== "AbortError") saveImage(image);
        })}
      >
        Share your time →
      </button>
    );
  }
  // X accepts only text from a link, so the image travels by clipboard, or as a download where that is blocked.
  async function postOnX(image: File) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": image })]);
      setPostMessage("Image copied. Paste it into your post on X.");
    } catch {
      saveImage(image);
      setPostMessage("Image saved to your downloads. Add it to your post on X.");
    }
    const postUrl = `https://x.com/intent/post?${new URLSearchParams({ text, url: location.origin })}`;
    const postWindow = window.open(postUrl, "_blank");
    if (postWindow) postWindow.opener = null;
    else location.assign(postUrl);
  }

  return (
    <>
      <button className="primary" onClick={() => postOnX(image)}>Post on X ↗</button>
      <button onClick={() => saveImage(image)}>Save image ↓</button>
      <p role="status">{postMessage}</p>
    </>
  );
}
