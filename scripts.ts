switch (process.argv[2]) {
  case `dev`:
    await dev();
    break;
  case `build`:
    await build();
    break;
  default:
    throw new Error(`script "${process.argv[1]}" doesn't exists! try dev or build`);
}

async function dev(): Promise<void> {
  await Bun.spawn({
    cmd: [`bun`, `src/safelang.ts`, `examples/main.safe`],
    stdout: `inherit`,
    stderr: `inherit`,
    stdin: `inherit`,
  }).exited;
}

async function build(): Promise<void> {
  await Bun.build({
    entrypoints: [`src/safelang.ts`],
    outdir: `.`,
    minify: true,
    target: `node`,
  });
}
