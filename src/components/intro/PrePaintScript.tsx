/**
 * Runs while the HTML is parsed, before anything is painted: visitors who will not see the
 * introduction never get its loading cover flashed over the page. Mirrors the decision in
 * IntroController, which remains the authority.
 */
import { INTRO } from "@/animations/animationConfig";

const script = `try{if(!/[?&](studio|t)(=|&|$)/.test(location.search)&&(sessionStorage.getItem(${JSON.stringify(
  INTRO.sessionKey,
)})==="1"||location.hash.length>1))document.documentElement.setAttribute("data-intro-skip","")}catch(e){}`;

export function PrePaintScript() {
  return (
    <script
      // React warns about scripts it renders on the client; there it is inert by design.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
