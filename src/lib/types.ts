export type Token =
  | {
      kind: TokenKind;
      value: string;
      start: number;
    }
  | {
      kind: `literalString`;
      value: string;
      start: number;
      // template: Token[];
    };

type TokenKind = `keyword` | `identifier` | `punktator` | `literalNumber`; // literalString declared above

// file, like module
export type ASTFile = {
  kind: `astFile`;
  path: string;
  mainFn: ASTFnDecl | null;
  declarations: ASTDecl[];
  // api: string[]; // link to public declarations
};

export type ASTBlock = ASTNode[];
export type ASTNode = ASTVarDecl | ASTFnDecl | ASTCall;

export type ASTDecl = ASTVarDecl | ASTFnDecl;

export type ASTVarDecl =
  | {
      kind: `varDeclaration`;
      name: string;
      varType: VarType;
      initValue: Token;
      isPub: boolean;
    }
  | {
      kind: `varDeclaration`;
      name: string;
      varType: `string`;
      initValue: Token;
      isPub: boolean;
      // isTemplate: boolean;
    };

export type VarType = `bool` | `number`; // string is seperated

export type Literal = {
  type: VarType | `string`;
  value: Token; // simple valie
  template: Token[]; // for string templates
};

export type ASTFnDecl = {
  kind: `fnDeclaration`;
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
  kind: `call`;
  name: string[];
  args: Token[];
};
