import type { Token } from "./lib/types";
import { errExit } from "./lib/util";
import { Lexer } from "./Lexer";

async function main(): Promise<void> {
  const [mainArg] = process.argv.slice(2);

  if (!mainArg) {
    errExit(`no argument provided! try "safelang path/to/file.safe"`);
  }

  const fileStr = await readFile(mainArg);

  const tokens: Token[] = Lexer.tokenize(fileStr, mainArg);

  console.log();
  console.log(fileStr);
  console.log(tokens);

  console.log(`Hello SafeLang!`);
}

async function readFile(path: string): Promise<string> {
  const file = Bun.file(path);
  if (!(await file.exists())) {
    errExit(`file at path ${path} doesn't esists!`);
  }

  return file.text();
}

await main();
