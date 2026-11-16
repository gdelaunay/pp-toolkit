// Expressions WDL (Logic Apps / Power Automate) : scanner et parser.
// Portage de LogicAppsUX libs/logic-apps-shared/src/parsers/lib/expression (scanner.ts, parser.ts).
// Copyright (c) Microsoft Corporation. Licence MIT (voir THIRD-PARTY-NOTICES.md).
// Ajouts : position (index dans la chaîne) de chaque fonction et de chaque erreur.
//
// parseTemplate(text) → null (pas une expression) | AST, ou lève ExpressionError { message, index }.
// AST : { type: 'string'|'number'|'boolean'|'null', value }
//     | { type: 'function', name, args[], dereferences[{ expression, safe }], start, end }
//     | { type: 'interpolation', segments[] }
// Les positions sont des index dans la chaîne d'origine (« @ » compris).
import { tr } from '../i18n.mjs';

export class ExpressionError extends Error {
  constructor(message, index) {
    super(message);
    this.index = index;
  }
}

const isWhitespace = (c) => /\s/.test(c);
const isDigit = (c) => c >= '0' && c <= '9';
const isIdentifierChar = (c) => !/[.,(){}@[\]?']/.test(c) && !isWhitespace(c);
const punctuation = { '.': 'dot', ',': 'comma', '(': 'lparen', ')': 'rparen', '[': 'lbracket', ']': 'rbracket', '?': 'question' };

function tokenize(text, offset) {
  const tokens = [];
  let i = 0;
  const fail = (message, at = i) => { throw new ExpressionError(message, offset + at); };
  while (i < text.length) {
    const c = text[i];
    if (isWhitespace(c)) { i++; continue; }
    const start = i;
    if (punctuation[c]) {
      i++;
      tokens.push({ type: punctuation[c], value: c, start });
    } else if (c === "'") {
      for (i++; ; i++) {
        if (i >= text.length) fail(tr`chaîne non terminée`, start);
        if (text[i] === "'") {
          if (text[i + 1] === "'") i++;
          else break;
        }
      }
      i++;
      tokens.push({ type: 'string', value: text.slice(start + 1, i - 1).replaceAll("''", "'"), start });
    } else if (c === '+' || c === '-' || isDigit(c)) {
      if (c === '+' || c === '-') i++;
      while (isDigit(text[i])) i++;
      if (text[i] === '.') { i++; while (isDigit(text[i])) i++; }
      if (text[i] === 'e') {
        i++;
        if (text[i] === '+' || text[i] === '-') i++;
        while (isDigit(text[i])) i++;
      }
      if (i < text.length && isIdentifierChar(text[i])) fail(tr`caractère inattendu '${text[i]}'`);
      tokens.push({ type: 'number', value: text.slice(start, i), start });
    } else if (isIdentifierChar(c)) {
      while (i < text.length && isIdentifierChar(text[i])) i++;
      const value = text.slice(start, i);
      if (value.startsWith('"')) fail(tr`guillemets doubles : les chaînes s'écrivent entre apostrophes`, start);
      tokens.push({ type: 'identifier', value, start });
    } else {
      fail(tr`caractère inattendu '${c}'`);
    }
  }
  tokens.push({ type: 'end', value: '', start: text.length });
  return tokens;
}

const literals = { null: { type: 'null', value: null }, true: { type: 'boolean', value: true }, false: { type: 'boolean', value: false } };
const describe = { rparen: "')'", lparen: "'('", rbracket: "']'", identifier: tr`un nom`, end: tr`la fin de l'expression` };

// Expression nue (sans « @ ») ; offset = position de text dans la chaîne d'origine
export function parseExpression(text, offset = 0) {
  const tokens = tokenize(text, offset);
  let k = 0;
  const peek = (type) => tokens[k].type === type;
  const take = (type) => (peek(type) ? tokens[k++] : null);
  const expect = (type) => take(type) ?? fail(tr`${describe[type] ?? type} attendu`);
  function fail(message) {
    const t = tokens[k];
    throw new ExpressionError(t.type === 'end' ? tr`${message}, fin de l'expression atteinte` : tr`${message}, '${t.value}' trouvé`, offset + t.start);
  }

  function expression() {
    const t = tokens[k];
    if (take('string')) return { type: 'string', value: t.value };
    if (take('number')) return { type: 'number', value: Number(t.value) };
    if (t.type === 'identifier' && literals[t.value]) { k++; return literals[t.value]; }
    return call();
  }

  function call() {
    const name = expect('identifier');
    expect('lparen');
    const args = [];
    if (!take('rparen')) {
      do args.push(expression());
      while (take('comma'));
      expect('rparen');
    }
    const dereferences = [];
    for (;;) {
      const safe = !!take('question');
      if (take('dot')) {
        dereferences.push({ expression: { type: 'string', value: expect('identifier').value }, safe });
      } else if (take('lbracket')) {
        dereferences.push({ expression: expression(), safe });
        expect('rbracket');
      } else {
        if (safe) fail(tr`'.' ou '[' attendu après '?'`);
        break;
      }
    }
    return { type: 'function', name: name.value, args, dereferences, start: offset + name.start, end: offset + tokens[k - 1].start + 1 };
  }

  const result = expression();
  if (!peek('end')) fail(tr`fin de l'expression attendue`);
  return result;
}

function parseInterpolation(text) {
  const segments = [];
  let previous = 0;
  let i = 0;
  while (i < text.length - 1) {
    if (text[i] !== '@' || text[i + 1] !== '{') { i++; continue; }
    if (previous < i) segments.push({ type: 'string', value: text.slice(previous, i) });
    if (i > 0 && text[i - 1] === '@') { previous = ++i; continue; }
    const start = i;
    let literal = false;
    for (; i < text.length; i++) {
      if (text[i] === "'") literal = !literal;
      else if (!literal && text[i] === '}') break;
    }
    if (i >= text.length) throw new ExpressionError(tr`'}' manquant pour fermer '@{'`, start);
    segments.push(parseExpression(text.slice(start + 2, i), start + 2));
    previous = ++i;
  }
  if (previous < text.length) segments.push({ type: 'string', value: text.slice(previous) });
  return { type: 'interpolation', segments };
}

// Chaîne d'une valeur JSON : « @expr », « … @{expr} … », « @@ » littéral, sinon null
export function parseTemplate(text) {
  if (typeof text !== 'string' || !text.includes('@')) return null;
  if (text[0] === '@' && text[1] !== '{') {
    if (text[1] === '@') return { type: 'string', value: text.slice(1) };
    return parseExpression(text.slice(1), 1);
  }
  return text.includes('@{') ? parseInterpolation(text) : null;
}

// Parcourt les appels de fonction d'un AST (arguments et déréférencements compris)
export function* functionCalls(node) {
  if (!node) return;
  if (node.type === 'interpolation') for (const s of node.segments) yield* functionCalls(s);
  if (node.type !== 'function') return;
  yield node;
  for (const a of node.args) yield* functionCalls(a);
  for (const d of node.dereferences) yield* functionCalls(d.expression);
}
