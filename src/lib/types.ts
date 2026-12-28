export type Token = {
  value: string;
  type: TokenType;
  start: number;
};

type TokenType = `keyword` | `identifier` | `punktator` | `literalString` | `literalNumber`;

// file, like module
export type ASTFile = {
  type: `astFile`;
  path: string;
  declarations: ASTDecl[];
  // api: string[]; // link to public declarations
};

export type ASTNode = ASTVarDecl | ASTFnDecl;

export type ASTDecl = ASTVarDecl | ASTFnDecl;

export type ASTVarDecl = {
  type: `varDeclaration`;
  name: string;
  varType: VarType;
  initValue: string;
  isPub: boolean;
};

export type VarType = `bool` | `string`;

export type ASTFnDecl = {
  type: `fnDeclaration`;
  name: string;
  args: [];
  block: ASTNode[];
  isPub: boolean;
};
