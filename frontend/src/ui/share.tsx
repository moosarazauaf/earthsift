/** Sharing: the phone's share sheet where there is one (WhatsApp, SMS, mail), else the clipboard. */
import { useStore } from "../app/store";
import { type HereCard, hereLink } from "../app/logic";

export async function shareText(title: string, url: string, text?: string, opens = "this overview") {
  const set = useStore.getState().set;
  try {
    // On a desktop the system share sheet is unexpected; the clipboard is what people want there.
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title, text, url }); return; }
    await navigator.clipboard.writeText(text ? `${text}\n${url}` : url);
    set({ notice: text ? "The summary and link are copied: paste them into a message." : `Link copied: it opens ${opens}.` });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return; // the visitor closed the share sheet
    set({ notice: `Copy this link: ${url}` });
  }
}

/** A Share button for a place card: a one-line summary and a link that opens the same card at the same place. */
export function ShareCard({ card, lat, lon, title, text }: { card: HereCard; lat: number; lon: number; title: string; text: string }) {
  const url = hereLink(`${window.location.origin}${import.meta.env.BASE_URL}`, card, lat, lon);
  return <button onClick={() => void shareText(title, url, `${text} (Earthsift)`)} title="Send a summary and a link that opens this card here">Share</button>;
}
