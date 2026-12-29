//! parsing tokens into AST

import type {
  ASTBlock,
  ASTCall,
  ASTDecl,
  ASTFile,
  ASTFnArg,
  ASTFnDecl,
  ASTNode,
  ASTVarDecl,
  Literal,
  Token,
  VarType,
} from "./lib/types";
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
    let mainFn: ASTFnDecl | null = null;
    while (this.tokens[this.i]) {
      const decl: ASTDecl = this.parseDecl();
      if (decl.kind === `fnDeclaration` && decl.name === `main`) mainFn = decl;
      else declarations.push(decl);
    }

    return {
      kind: `astFile`,
      path: this.path,
      mainFn: mainFn,
      declarations: declarations,
    };
  }

  parseDecl(): ASTDecl {
    let isPub: boolean = false;

    if (this.peek().value === `pub`) {
      isPub = true;
      this.i += 1;
    }

    switch (this.peek().value) {
      case `fn`: {
        return this.parseFn(isPub);
      }
      case `var`: {
        return this.parseVar(isPub);
      }
      default: {
        this.err(this.i, `expected 'var' or 'fn' keyword`);
      }
    }
  }

  parseVar(isPub: boolean): ASTVarDecl {
    this.i += 1; // skip var keyword

    if (this.peek().kind !== `identifier`)
      this.err(this.i, `expected identifier found ${this.peek().kind}`);

    const name: string = this.peek().value;
    this.i += 1;

    if (this.peek().value !== `:`) this.err(this.i, `expected ':' found ${this.peek().value}`);
    this.i += 1;

    if (
      this.peek().kind !== `keyword` &&
      !types.includes(this.peek().value) &&
      this.peek().kind !== `identifier`
    )
      this.err(this.i, `expected type found ${this.peek().kind}`);
    const varType: VarType | `string` =
      this.peek().value === `string` ? `string` : this.peek().value === `number` ? `number` : `bool`;
    this.i += 1;

    if (this.peek().value !== `=`) this.err(this.i, `expected '=' found ${this.peek().value}`);
    this.i += 1;

    if (
      this.peek().value !== `false` &&
      this.peek().value !== `true` &&
      this.peek().kind !== `literalNumber` &&
      this.peek().kind !== `literalString`
    )
      this.err(this.i, `expected literal found ${this.peek().value}`);
    const literal = this.parseLiteral(this.peek());
    this.i += 1;

    if (this.peek().value !== `;`) this.err(this.i, `expected ';'`);
    this.i += 1;

    if (varType === `string`) {
      return {
        kind: `varDeclaration`,
        name: name,
        varType: `string`,
        initValue: literal.value,
        isPub: isPub,
        // isTemplate: false,
      };
    }

    return {
      kind: `varDeclaration`,
      name: name,
      varType: varType,
      initValue: literal.value,
      isPub: isPub,
    };
  }

  parseLiteral(token: Token): Literal {
    const litType: VarType | `string` =
      token.kind === `literalString` ? `string` : token.kind === `literalNumber` ? `number` : `bool`;

    const template: Token[] = [];
    if (litType === `string`) {
      // TODO parse string literal
      console.log(token.value);
    }

    return {
      type: litType,
      value: token,
      template: template,
    };
  }

  parseFn(isPub: boolean): ASTFnDecl {
    this.i += 1; // skip fn keyword

    if (this.peek().kind !== `identifier`)
      this.err(this.i, `expected identifier found ${this.peek().kind}`);
    const name = this.peek().value;
    this.i += 1;

    if (this.peek().value !== `(`) this.err(this.i, `expected '(' found ${this.peek().value}`);
    this.i += 1;

    const args: ASTFnArg[] = [];

    // args
    while (this.peek().value !== `)`) {
      // arg: type, arg2, type
      if (this.peek().kind !== `identifier`)
        this.err(this.i, `expected identifier found ${this.peek().kind}`);
    }

    if (this.peek().value !== `)`) this.err(this.i, `expected ')' found ${this.peek().value}`);
    this.i += 1;

    // return type
    if (this.peek().kind !== `identifier` && this.peek().kind !== `keyword` && this.peek().value !== `{`)
      this.err(this.i, `expected return type found ${this.peek().kind}`);
    if (this.peek().kind === `keyword` && !types.includes(this.peek().value))
      this.err(this.i, `expected type found keyword`);
    const retType: string = this.peek().value !== `{` ? this.peek().value : `void`;
    if (retType !== `void`) this.i += 1;

    const block: ASTNode[] = this.parseBlock();

    return {
      kind: `fnDeclaration`,
      name: name,
      args: args,
      retType: retType,
      block: block,
      isPub: isPub,
    };
  }

  parseBlock(): ASTBlock {
    if (this.peek().value !== `{`) this.err(this.i, `expected '{' found ${this.peek().value}`);
    this.i += 1;

    const block: ASTBlock = [];

    while (this.peek().value !== `}`) {
      if (this.peek().kind !== `identifier` && this.peek().kind !== `keyword`)
        this.err(this.i, `expected identifier or keyword found ${this.peek().kind}`);

      // call or assign
      if (this.peek().kind === `identifier`) {
        // call
        if (this.peek(1).value === `(`) {
          block.push(this.parseCall());
        }
      }
    }

    this.i += 1; // skip '}'

    return block;
  }

  parseCall(): ASTCall {
    const call: ASTCall = {
      kind: `call`,
      name: [this.peek().value],
      args: [],
    };

    this.i += 1; // skip identifier
    this.i += 1; // skip '('

    loop: for (;;) {
      if (
        (this.peek().kind === `keyword` && ![`false`, `true`].includes(this.peek().value)) ||
        this.peek().kind === `punktator`
      )
        this.err(this.i, `expected identifier or literal found ${this.peek().kind} ${this.peek().value}`);
      call.args.push(this.peek());
      this.i += 1;
      switch (this.peek().value) {
        case `,`: {
          this.i += 1;
          continue;
        }
        case `)`: {
          this.i += 1;
          break loop;
        }
        default: {
          this.err(this.i, `expected ',' or ')' found ${this.peek().value}`);
        }
      }
    }

    if (this.peek().value !== `;`) this.err(this.i, `expected ':' found ${this.peek().value}`);
    this.i += 1;

    return call;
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
