import type { ASTFile } from "./lib/types";

export class Sema {
  static check(ast: ASTFile): void {
    console.log(`Semantic analysis skipped! ${Boolean(ast)}`);
  }
}
