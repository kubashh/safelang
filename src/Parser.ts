import { type ASTDecl, type ASTFile, type ASTVarDecl, type Token, type VarType } from "./lib/types";
import { RED, RESET, types } from "./lib/consts";
import { pathWithLineAndIndex } from "./lib/util";

export class Parser {
  static parse(path: string, code: string, tokens: Token[]): ASTFile {
    const parser = new Parser(path, code, tokens);

    return parser.parseASTFile();
  }

  path: string;
  code: string;
  tokens: Token[];
  i: number = 0;
  constructor(path: string, code: string, tokens: Token[]) {
    this.path = path;
    this.code = code;
    this.tokens = tokens;
  }

  parseASTFile(): ASTFile {
    const declarations: ASTDecl[] = [];
    // while (this.tokens[this.i]) {
    declarations.push(this.parseDecl());
    declarations.push(this.parseDecl());
    // }

    return {
      type: `astFile`,
      path: this.path,
      declarations: declarations,
    };
  }

  // parse(): ASTNode {
  //   const current: Token = this.peek();

  //   console.log(current);

  //   this.err(0, `unexpected token of type:`, current.type);
  // }

  parseDecl(): ASTDecl {
    let isPub: boolean = false;

    if (this.peek().value === `pub`) {
      isPub = true;
      this.i += 1;
    }

    switch (this.peek().value) {
      case `fn`: {
        break;
      }
      case `var`: {
        return this.parseVar(isPub);
      }
      default: {
        this.err(this.i, `expected 'var' or 'fn' keyword`);
      }
    }

    return {
      type: `varDeclaration`,
      name: ``,
      varType: `string`,
      initValue: ``,
      isPub: isPub,
    };
  }

  parseVar(isPub: boolean): ASTVarDecl {
    this.i += 1; // skip var keyword

    if (this.peek().type !== `identifier`)
      this.err(this.i, `expected identifier found ${this.peek().type}`);

    const name: string = this.peek().value;
    this.i += 1;

    if (this.peek().value !== `:`) this.err(this.i, `expected ':' found ${this.peek().value}`);
    this.i += 1;

    if (
      this.peek().type !== `keyword` &&
      !types.includes(this.peek().value) &&
      this.peek().type !== `identifier`
    )
      this.err(this.i, `expected type found ${this.peek().type}`);
    const varType: VarType = this.peek().value === `string` ? `string` : `bool`;
    this.i += 1;

    if (this.peek().value !== `=`) this.err(this.i, `expected '=' found ${this.peek().value}`);
    this.i += 1;

    if (
      this.peek().type !== `literalString` &&
      this.peek().value !== `false` &&
      this.peek().value !== `true`
    )
      this.err(this.i, `expected literal found ${this.peek().value}`);
    const initValue: string = this.peek().value;
    this.i += 1;

    if (this.peek().value !== `;`) this.err(this.i, `expected ';'`);
    this.i += 1;

    return {
      type: `varDeclaration`,
      name: name,
      varType: varType,
      initValue: initValue,
      isPub: isPub,
    };
  }

  peek(n: number = 0): Token {
    const value = this.tokens.at(this.i + n);
    if (!value) this.err(this.tokens[this.i + n - 1]!.start, `no value to peek!`);

    return value;
  }

  err(index: number, ...msgs: string[]): never {
    console.log(
      pathWithLineAndIndex(this.path, this.code, this.tokens[index]!.start) +
        `: ` +
        RED +
        `parse error` +
        RESET +
        `:`,
      ...msgs,
    );
    process.exit(1);
  }
}
