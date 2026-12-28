export type Token = {
  value: string;
  type: TokenType;
  start: number;
};

type TokenType = `keyword` | `identifier` | `punktator` | `literalString` | `literalNumber`;
