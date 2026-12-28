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
  await Bun.$`bun fmt src`;
  await Bun.$`bun check src`;
  await Bun.$`bun lint src`;

  // build js
  await Bun.build({
    entrypoints: [`src/safelang.ts`],
    outdir: `.`,
    naming: `safelang.js`,
    minify: true,
    target: `node`,
  });

  // build executables
  await buildTarget(`./safelang-linux-x86_64`, `bun-linux-x64`, true);
  await buildTarget(`./safelang-windows-x86_64`, `bun-windows-x64`, false);
  await buildTarget(`./safelang-macos-aarch64`, `bun-darwin-aarch64`, false);
}

function buildTarget(
  outfile: string,
  target: Bun.Build.CompileTarget,
  aot: boolean,
): Promise<Bun.BuildOutput> {
  return Bun.build({
    entrypoints: [`src/safelang.ts`],
    compile: {
      outfile: outfile,
      target: target,
      trim: true,
      aot: aot,
      disallowCodeGenerationFromStrings: true,
    },
  });
}
