export const RESET: string = `\x1b[0m`;
export const RED: string = `\x1b[31m`;

export const types: string[] = [`null`, `bool`, `number`, `string`];

export const keywords: string[] = [
  // variables
  `pub`,
  `fn`,
  `var`,
  // `mut`, // to consider
  `import`,
  // types
  ...types,
  // statements
  `if`,
  `else`,
  `switch`,
  `or`,
  `and`,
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
  `%`,
];
