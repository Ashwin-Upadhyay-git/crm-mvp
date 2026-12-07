import { parseCsvRows } from './csv-parser';

declare const describe: (name: string, fn: () => void) => void;
declare const it: (name: string, fn: () => void) => void;
declare function expect<T>(actual: T): {
  toEqual(expected: unknown): void;
  toThrow(expected?: string | RegExp): void;
};

describe('parseCsvRows', () => {
  it('handles a BOM, quoted commas, escaped quotes, CRLF, and multiline fields', () => {
    expect(parseCsvRows(
      '\uFEFFName,Phone,Notes\r\n"Smith, Jamie",+15551234567,"said ""hello""\nand left"\r\n',
    )).toEqual([
      ['Name', 'Phone', 'Notes'],
      ['Smith, Jamie', '+15551234567', 'said "hello"\nand left'],
    ]);
  });

  it('ignores blank records and whitespace after quoted cells', () => {
    expect(parseCsvRows('Name,Phone\n"Jamie", +15551234567  \n\n')).toEqual([
      ['Name', 'Phone'],
      ['Jamie', ' +15551234567  '],
    ]);
  });

  it('rejects unmatched and malformed quotes', () => {
    expect(() => parseCsvRows('Name,Phone\n"Jamie,+15551234567')).toThrow('unclosed quoted field');
    expect(() => parseCsvRows('Name,Phone\nJa"mie,+15551234567')).toThrow('Unexpected quote');
  });
});
