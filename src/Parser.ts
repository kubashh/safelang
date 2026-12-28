import {
  type ASTBlock,
  type ASTCall,
  type ASTDecl,
  type ASTFile,
  type ASTFnArg,
  type ASTFnDecl,
  type ASTNode,
  type ASTVarDecl,
  type Token,
  type VarType,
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
    while (this.tokens[this.i]) {
      declarations.push(this.parseDecl());
    }

    return {
      type: `astFile`,
      path: this.path,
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

  parseFn(isPub: boolean): ASTFnDecl {
    this.i += 1; // skip fn keyword

    if (this.peek().type !== `identifier`)
      this.err(this.i, `expected identifier found ${this.peek().type}`);
    const name = this.peek().value;
    this.i += 1;

    if (this.peek().value !== `(`) this.err(this.i, `expected '(' found ${this.peek().value}`);
    this.i += 1;

    const args: ASTFnArg[] = [];

    // args
    while (this.peek().value !== `)`) {
      // arg: type, arg2, type
      if (this.peek().type !== `identifier`)
        this.err(this.i, `expected identifier found ${this.peek().type}`);
    }

    if (this.peek().value !== `)`) this.err(this.i, `expected ')' found ${this.peek().value}`);
    this.i += 1;

    // return type
    if (this.peek().type !== `identifier` && this.peek().type !== `keyword` && this.peek().value !== `{`)
      this.err(this.i, `expected return type found ${this.peek().type}`);
    if (this.peek().type === `keyword` && !types.includes(this.peek().value))
      this.err(this.i, `expected type found keyword`);
    const retType: string = this.peek().value !== `{` ? this.peek().value : `void`;
    if (retType !== `void`) this.i += 1;

    const block: ASTNode[] = this.parseBlock();

    return {
      type: `fnDeclaration`,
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
      if (this.peek().type !== `identifier` && this.peek().type !== `keyword`)
        this.err(this.i, `expected identifier or keyword found ${this.peek().type}`);

      // call or assign
      if (this.peek().type === `identifier`) {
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
      type: `call`,
      name: [this.peek().value],
      args: [],
    };

    this.i += 1; // skip identifier
    this.i += 1; // skip '('

    loop: while (this.peek()) {
      if (
        (this.peek().type === `keyword` && ![`false`, `true`].includes(this.peek().value)) ||
        this.peek().type === `punktator`
      )
        this.err(this.i, `expected identifier or literal found ${this.peek().type} ${this.peek().value}`);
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
