export type Token = {
  start: number;
  value: string;
  type: TokenType;
};

type TokenType = `keyword` | `identifier` | `punktator` | `literalString` | `literalNumber` | `literalBool`;
