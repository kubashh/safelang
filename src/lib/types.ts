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

export type ASTBlock = ASTNode[];
export type ASTNode = ASTVarDecl | ASTFnDecl | ASTCall;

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
  args: ASTFnArg[];
  retType: string;
  block: ASTNode[];
  isPub: boolean;
};

export type ASTFnArg = {
  name: string;
  type: string;
};

export type ASTCall = {
  type: `call`;
  name: string[];
  args: Token[];
};
