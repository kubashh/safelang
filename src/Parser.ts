import { type Token } from "./lib/types";

export class Parser {
  static parse(tokens: Token[]): void {
    const parser = new Parser(tokens);
    console.log(parser);
  }

  tokens: Token[];
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }
}
