import { RED, RESET } from "./consts";

export function errExit(...msgs: string[]): never {
  console.log(RED + `error:` + RESET, ...msgs);
  process.exit(1);
}

export function pathWithLineAndIndex(path: string, code: string, index: number): string {
  let line: number = 1;
  let lineI: number = 1;
  for (let i = 0; i < index; i++) {
    if (code[i] === `\n`) {
      line += 1;
      lineI = 1;
    } else {
      lineI += 1;
    }
  }
  return `${path}:${line}:${lineI}`;
}
