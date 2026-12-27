import { type Token } from "./lib/types";
import { keywords, punktators } from "./lib/consts";
import { errExit, pathWithLineAndIndex } from "./lib/util";

export class Lexer {
  static tokenize(code: string, path: string): Token[] {
    const lexer = new Lexer(code, path);

    const tokens: Token[] = [];
    let token: Token | null | undefined;
    while ((token = lexer.next())) {
      tokens.push(token);
    }
    return tokens;
  }

  code: string;
  path: string;
  i: number = 0;

  constructor(code: string, path: string) {
    this.code = code;
    this.path = path;
  }

  peek(n: number = 0): string {
    const value = this.code.at(this.i + n);
    if (!value) errExit(`no Value to peek at ${pathWithLineAndIndex(this.path, this.code, this.i + n)}`);

    return value;
  }

  next(): Token | null {
    const start: number = this.i;

    const current: string | undefined = this.code[this.i];

    if (!current) return null;

    // whitespace
    if (/[\s\n]/.test(current)) {
      this.i += 1;
      return this.next();
    }

    // comment
    if (current === `/` && this.peek(1) === `/`) {
      this.i += 2;
      for (let char: string | null = this.peek(); char && char !== `\n`; char = this.peek(), this.i++);

      return this.next();
    }

    // punktator
    if (punktators.includes(current)) {
      const value = current;
      this.i += 1;

      return {
        start: start,
        type: `punktator`,
        value: value,
      };
    }

    // string
    if (current === `"`) {
      this.i += 1;

      while (this.peek() !== `"`) {
        this.i += 1;
      }
      this.i += 1;

      return {
        start: start,
        type: `literalString`,
        value: this.code.slice(start + 1, this.i - 1),
      };
    }

    // identifier/keyword
    if (/[a-zA-Z_]/.test(current)) {
      this.i += 1;
      while (/[a-zA-Z0-9_]/.test(this.peek())) {
        this.i += 1;
      }

      const value = this.code.slice(start, this.i);

      return {
        start: start,
        type: keywords.includes(value) ? `identifier` : `keyword`,
        value: value,
      };
    }

    errExit(
      `unknown token at ${pathWithLineAndIndex(this.path, this.code, start)}! '${current}' then:`,
      this.code.slice(this.i, this.i + 10),
    );
  }
}
