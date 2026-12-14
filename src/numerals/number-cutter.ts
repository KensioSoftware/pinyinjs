import type { NumberPart } from "./number-parts.js";
import { isRoughPair, ORDERED_DIGITS } from "./rough-pair.js";

const ZEROS: ReadonlySet<string> = new Set(["零", "〇"]);
const TEN = "十";
const SMALL_PLACES: ReadonlySet<string> = new Set(["百", "千"]);
const LARGE_PLACES: ReadonlySet<string> = new Set(["万", "萬", "亿", "億"]);

/**
 * The digits a counted number is written with: one to nine, 两 for two and 几
 * asking for one.
 */
const DIGITS: ReadonlySet<string> = new Set([
  ...ORDERED_DIGITS,
  "两",
  "兩",
  "几",
  "幾",
]);

/**
 * What the word being built holds so far.
 *
 * `digit` is one digit, `ten` ends in 十 and can take a digit, `full` ends in
 * that digit, and `place` ends in 百, 千, 万 or 亿.
 */
type Open = "none" | "digit" | "ten" | "full" | "place";

/**
 * A counted number being cut, one character at a time.
 */
export class NumberCutter {
  readonly parts: NumberPart[] = [];
  #word: string[] = [];
  #open: Open = "none";
  #isHyphenated = false;

  #close(): void {
    if (this.#word.length > 0) {
      this.parts.push({
        length: this.#word.length,
        isHyphenated: this.#isHyphenated,
      });
    }
    this.#word = [];
    this.#open = "none";
    this.#isHyphenated = false;
  }

  #start(character: string, open: Open, isHyphenated = false): void {
    this.#close();
    this.#word = [character];
    this.#open = open;
    this.#isHyphenated = isHyphenated;
  }

  #extend(character: string, open: Open): void {
    this.#word.push(character);
    this.#open = open;
  }

  /**
   * Take a digit, or refuse it where two digits in a row are no rough number.
   */
  #digit(character: string): boolean {
    if (this.#open === "ten") {
      this.#extend(character, "full");
      return true;
    }
    if (this.#open === "digit" || this.#open === "full") {
      if (!isRoughPair(this.#word.at(-1) ?? "", character)) {
        return false;
      }
      this.#start(character, "digit", true);
      return true;
    }
    this.#start(character, "digit");
    return true;
  }

  #ten(): boolean {
    if (this.#open === "digit") {
      this.#extend(TEN, "ten");
      return true;
    }
    if (this.#open === "ten" || this.#open === "full") {
      return false;
    }
    this.#start(TEN, "ten");
    return true;
  }

  #largePlace(character: string): void {
    const isAfterTen = this.#open === "ten" && this.#word.length === 1;
    if (this.#open === "digit" || isAfterTen) {
      this.#extend(character, "place");
      return;
    }
    this.#start(character, "place");
  }

  /**
   * Take the next character, or return false where the characters are not a
   * counted number.
   */
  take(character: string): boolean {
    if (ZEROS.has(character)) {
      this.#start(character, "none");
      this.#close();
      return true;
    }
    if (DIGITS.has(character)) {
      return this.#digit(character);
    }
    if (character === TEN) {
      return this.#ten();
    }
    if (SMALL_PLACES.has(character)) {
      if (this.#open === "digit") {
        this.#extend(character, "place");
      } else {
        this.#start(character, "place");
      }
      return true;
    }
    if (LARGE_PLACES.has(character)) {
      this.#largePlace(character);
      return true;
    }
    return false;
  }

  finish(): readonly NumberPart[] {
    this.#close();
    return this.parts;
  }
}
