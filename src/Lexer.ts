import { type Token } from "./lib/types";
import { keywords, punktators, RED, RESET } from "./lib/consts";
import { pathWithLineAndIndex } from "./lib/util";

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
        type: `punktator`,
        value: value,
        start: start,
      };
    }

    // number
    if (/[0-9-]/.test(current)) {
      // skip sign
      if (current === `-`) this.i += 1;
      if (/[0-9]/.test(this.peek())) this.i += 1;
      else this.err(start, `expected number`);
      // binary and hex
      if (this.peek() === `b` || this.peek() === `x`) this.i += 1;

      while (/[0-9.]/.test(this.peek())) {
        this.i += 1;
      }

      return {
        type: `literalNumber`,
        value: this.code.slice(start, this.i),
        start: start,
      };
    }

    // string
    if (current === `'`) {
      this.i += 1;

      while (this.peek() !== `'` || this.peek(-1) === `\\`) {
        this.i += 1;
      }
      this.i += 1;

      return {
        type: `literalString`,
        value: this.code.slice(start + 1, this.i - 1),
        start: start,
      };
    }
    if (current === `"` || current === "`") {
      this.err(start, `string starts with ' character`);
    }

    // identifier/keyword
    if (/[a-zA-Z_]/.test(current)) {
      this.i += 1;
      while (/[a-zA-Z0-9_]/.test(this.peek())) {
        this.i += 1;
      }

      const value = this.code.slice(start, this.i);

      return {
        type: keywords.includes(value) ? `keyword` : `identifier`,
        value: value,
        start: start,
      };
    }

    this.err(start, `unknown token '${current}' next 10 characters:`, this.code.slice(this.i, this.i + 10));
  }

  peek(n: number = 0): string {
    const value = this.code.at(this.i + n);
    if (!value) this.err(this.i + n, `no value to peek!`);

    return value;
  }

  err(index: number, ...msgs: string[]): never {
    console.log(
      pathWithLineAndIndex(this.path, this.code, index) + `: ` + RED + `tokenization error` + RESET + `:`,
      ...msgs,
    );
    process.exit(1);
  }
}
