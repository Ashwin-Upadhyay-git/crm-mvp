export function parseCsvRows(csv: string): string[][] {
  const text = csv.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let insideQuotes = false;
  let afterQuote = false;

  const finishRow = () => {
    row.push(field);
    if (row.some((value) => value.trim().length > 0)) rows.push(row);
    row = [];
    field = '';
    afterQuote = false;
  };

  for (let i = 0; i < text.length; i++) {
    const character = text[i];

    if (insideQuotes) {
      if (character === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          insideQuotes = false;
          afterQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (character === ',') {
      row.push(field);
      field = '';
      afterQuote = false;
    } else if (character === '\r' || character === '\n') {
      if (character === '\r' && text[i + 1] === '\n') i++;
      finishRow();
    } else if (character === '"') {
      if (field.length > 0 || afterQuote) {
        throw new Error('Unexpected quote in CSV field');
      }
      insideQuotes = true;
    } else if (afterQuote) {
      if (!/\s/.test(character)) throw new Error('Unexpected character after quoted CSV field');
    } else {
      field += character;
    }
  }

  if (insideQuotes) throw new Error('CSV contains an unclosed quoted field');
  row.push(field);
  if (row.some((value) => value.trim().length > 0)) rows.push(row);
  return rows;
}
