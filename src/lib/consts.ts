export const RESET: string = `\x1b[0m`;
export const RED: string = `\x1b[31m`;

export const types: string[] = [`void`, `bool`];

export const keywords: string[] = [
  // variables
  `pub`,
  `fn`,
  `var`,
  // `mut`, // to consider
  `import`,
  // types
  ...types,
  // considering number types
  `string`,
  // statements
  `if`,
  `else`,
  `switch`,
  // bool
  `true`,
  `false`,
];

export const punktators: string[] = [
  // brackets
  `(`,
  `)`,
  `[`,
  `]`,
  `{`,
  `}`,
  // delimiters
  `;`,
  `:`,
  `,`,
  `.`,
  `=`,
  // math
  `+`,
  `-`,
  `*`,
  `/`,
];
