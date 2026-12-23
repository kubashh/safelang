import { type Token } from "./lib/types";
import { errExit } from "./lib/util";

export class Lexer {
  static tokenize(code: string): Token[] {
    const lexer = new Lexer(code);

    const tokens: Token[] = [];
    let token: Token | null | undefined;
    while ((token = lexer.next())) {
      tokens.push(token);
    }
    return tokens;
  }

  code: string;
  i: number = 0;

  constructor(code: string) {
    this.code = code;
  }

  peek(n: number = 0): string | null {
    return this.code.at(this.i + n) ?? null;
  }

  next(): Token | null {
    const start: number = this.i;

    const current: string | null = this.peek();

    if (!current) return null;

    if (current === `/` && this.peek(1) === `/`) {
      this.i += 2;
      for (let char: string | null = this.peek(); char && char !== `\n`; char = this.peek(), this.i++);

      return {
        start: start,
        end: this.i,
        value: ``,
        type: `comment`,
      };
    }

    errExit(`unknown token!`, this.code.slice(this.i, this.i + 10));
  }
}
