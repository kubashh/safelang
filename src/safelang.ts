import type { ASTFile, Token } from "./lib/types";
import { errExit } from "./lib/util";
import { Lexer } from "./Lexer";
import { Parser } from "./Parser";
import { Sema } from "./Sema";
import { codegenC } from "./codegen";

async function main(): Promise<void> {
  const mainArg: string | undefined = process.argv[2];
  // const flags: string[] = process.argv.slice(3);

  if (!mainArg) {
    errExit(`no argument provided! try "safelang path/to/file.safe"`);
  }

  const fileStr: string = await readFile(mainArg);

  const tokens: Token[] = Lexer.tokenize(mainArg, fileStr);
  const ast: ASTFile = Parser.parse(mainArg, fileStr, tokens);

  Sema.check(ast);

  const cCode: string = codegenC(ast);
  await Bun.write(`.cache/file.c`, cCode);
}

async function readFile(path: string): Promise<string> {
  const file = Bun.file(path);
  if (!(await file.exists())) {
    errExit(`file at path ${path} doesn't esists!`);
  }

  return file.text();
}

await main();
