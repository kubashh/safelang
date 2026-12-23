switch (process.argv[2]) {
  case `dev`:
    console.log(`Dev`);
    break;
  case `build`:
    await Bun.$`bun check src`;
    await Bun.$`bun fmt src package.json`;
    await Bun.$`bun lint src`;
    await Bun.build({
      entrypoints: [`src/safelang.ts`],
      outdir: `.`,
      minify: true,
      target: `node`,
    });
    break;
  default:
    throw new Error(
      `script "${process.argv[1]}" doesn't exists! try dev or build`,
    );
}
