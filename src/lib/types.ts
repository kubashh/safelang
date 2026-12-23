export type Token = {
  start: number;
  end: number;
  value: string;
  type: TokenType;
};

type TokenType = `keyword` | `identifier` | `comment`;
