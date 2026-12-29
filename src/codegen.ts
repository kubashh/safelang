//! generate C code from AST

import type { ASTBlock, ASTCall, ASTFile, ASTFnDecl, ASTVarDecl, Token } from "./lib/types";
import { errExit } from "./lib/util";

export function codegenC(ast: ASTFile): string {
  const arr: string[] = [`#include<stdbool.h>\n`, `#include<stdio.h>\n`, `\n`];
  for (const node of ast.declarations) {
    switch (node.kind) {
      case `fnDeclaration`: {
        arr.push(genFunctionC(node));
        break;
      }
      case `varDeclaration`: {
        arr.push(genVarC(node));
        break;
      }
    }
  }

  if (ast.mainFn) {
    arr.push(`int main() `);
    arr.push(genBlockC(ast.mainFn.block));
  }

  return arr.join(``);
}

function genVarC(node: ASTVarDecl): string {
  const varType: string = getTypeC(node.varType);

  const initValue: string = valueToC(node.initValue);

  return `${varType} ${node.name} = ${initValue};\n`;
}

function genFunctionC(node: ASTFnDecl): string {
  const retType: string = getTypeC(node.retType);

  return `${retType} ${node.name}() ${genBlockC(node.block)}\n`;
}

function genBlockC(block: ASTBlock): string {
  const arr: string[] = [`{`, `\n`];

  for (const node of block) {
    switch (node.kind) {
      case "call": {
        arr.push(genCallC(node));
        break;
      }
      case "fnDeclaration": {
        break;
      }
      case "varDeclaration": {
        break;
      }
    }
  }

  arr.push(`}`, `\n`);

  return arr.join(``);
}

const callers = new Map([[`print`, `printf`]]);

function genCallC(node: ASTCall): string {
  const args: Token[] = node.args;
  let caller: string = node.name.join(`.`);
  if (node.name.length === 1 && node.name[0] === `print`) {
    if (args.length !== 1) errExit(`expected one string argument in print function`); // TODO add error path
    args[0]!.value += `\\n`; // add endline for print function
    caller = `printf`;
  }
  return `${callers.get(caller) || caller}(${args.map((t) => valueToC(t)).join(`, `)});\n`;
}

function getTypeC(varType: string): string {
  switch (varType) {
    case `bool`: {
      return `bool`;
    }
    case `number`: {
      return `double`;
    }
    case `string`: {
      return `char*`;
    }
    default: {
      return varType; // custom types
    }
  }
}

function valueToC(node: Token): string {
  switch (node.kind) {
    case `literalNumber`: {
      const sign: `-` | `` = node.value.startsWith(`-`) ? `-` : ``;
      const num: string = sign === `-` ? node.value.slice(1) : node.value;
      return sign + String(Number(num));
    }
    case `literalString`: {
      return `"` + node.value.replaceAll(`\\'`, `'`).replaceAll(`"`, `\\"`) + `"`;
    }
    case "identifier": {
      return node.value;
    }
    case "keyword": {
      if (node.value === `false` || node.value === `true`) return node.value;
      return ``;
    }
    case "punktator": {
      return ``;
    }
  }
}
