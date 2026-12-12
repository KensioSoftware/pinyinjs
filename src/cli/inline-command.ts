/**
 * Adding the reading in brackets after the Chinese in a mixed text, at the
 * command line.
 */
import { convertInline } from "../format/inline.js";
import {
  convertOptions,
  CONVERT_FLAGS,
  transcriptionSystem,
} from "./arguments.js";
import { type Command, dictionaryOf } from "./command.js";
import { systemNamed } from "./systems.js";

/**
 * Write each line back with the reading after each stretch of Chinese.
 *
 * Uncoloured, because the output is the input document with readings added,
 * and is meant to be saved or pasted rather than read in the terminal.
 */
export const INLINE: Command = {
  name: "inline",
  summary: "text with pinyin in brackets after the Chinese",
  argument: "[text...]",
  flags: [...CONVERT_FLAGS, "system"],
  needsDictionary: true,
  run: (input) => {
    const system = systemNamed(transcriptionSystem(input.flags));
    const options = {
      ...convertOptions(input.flags),
      ...(system !== undefined && { transcription: system }),
    };
    return input.texts.map((text) => {
      const inline = convertInline(dictionaryOf(input), text, options);
      return { lines: [inline], data: { text, inline } };
    });
  },
};
