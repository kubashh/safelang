export function errExit(...msgs: string[]): never {
  console.error(...msgs);
  process.exit(1);
}
