// Test de non-régression des colonnes formule (engine/fx/FormulaColumnChecker.cs), hors ligne :
// chaque formule doit produire exactement le code attendu (null : aucun diagnostic). node scripts/formula-columns-test.mjs
import { checkFormulaColumns } from '../engine/fx/index.mjs';

const tables = [
  {
    name: 'pptst_projet',
    columns: [
      { name: 'pptst_nom', display: 'Nom', type: 'String' },
      { name: 'pptst_priorite', display: 'Priorité', type: 'Integer' },
      { name: 'pptst_taux', display: 'Taux', type: 'Decimal' },
      { name: 'pptst_budget', type: 'Money' },
      { name: 'pptst_budget_base', type: 'Money' },
      { name: 'exchangerate', type: 'Decimal' },
      { name: 'pptst_courriel', type: 'String', format: 'Email' },
      { name: 'pptst_debut', type: 'DateTime', behavior: 'DateOnly' },
      { name: 'pptst_echeance', type: 'DateTime', behavior: 'UserLocal' },
      { name: 'pptst_tzi', type: 'DateTime', behavior: 'TimeZoneIndependent' },
      { name: 'pptst_statut', display: 'Statut', type: 'Picklist', optionSet: 'Statut (Projets)', options: ['Actif', 'Clos'] },
      { name: 'pptst_Client', display: 'Client', type: 'Lookup', target: 'account' },
      { name: 'pptst_fa', type: 'Decimal' },
      { name: 'pptst_fb', type: 'Decimal' },
      { name: 'pptst_mystere', type: 'Other' },
      { name: 'pptst_actif', type: 'Boolean' },
    ],
  },
  {
    name: 'account',
    columns: [
      { name: 'name', display: 'Account Name', type: 'String' }, { name: 'revenue', type: 'Money' },
      { name: 'primarycontactid', type: 'Lookup', target: 'contact' },
    ],
  },
  { name: 'contact', columns: [{ name: 'fullname', type: 'String' }] },
];

// [colonne, formule, AttributeType, code attendu, vérifiée (false : seulement lue pour les références circulaires)]
const cases = [
  ['x1', 'pptst_nom & " - " & pptst_Client.name', 'String', null],
  ['x2', 'pptst_priorite > 3', 'Boolean', null],
  ['x3', 'Text(pptst_priorite, "0") & "!"', 'String', null],
  ['x4', 'Decimal(pptst_budget) / Decimal(exchangerate)', 'Decimal', null],
  ['x5', 'DateDiff(pptst_debut, pptst_tzi)', 'Integer', null],
  ['x6', "If(pptst_statut = 'Statut (Projets)'.Actif, 1, 0)", 'Integer', null],
  ['x7', 'Upper(pptst_mystere)', 'String', null],
  ['x8', "'Nom' & 'Client'.'Account Name'", 'String', null],
  ['y1', 'Filter(pptst_nom, true)', 'String', 'FcFunction'],
  ['y2', 'Text(pptst_priorite)', 'String', 'FcTextNumber'],
  ['y3', 'pptst_nom & pptst_priorite', 'String', 'FcNumberToText'],
  ['y4', 'Upper(UTCNow())', 'String', 'FcDateToText'],
  ['y5', 'Text(pptst_taux, "#,##0.00")', 'String', 'FcTextLocale'],
  ['y6', 'Text(pptst_nom, "0")', 'String', 'FcTextFormat'],
  ['y7', 'WeekNum(pptst_debut, StartOfWeek.Monday)', 'Integer', 'FcStartOfWeek'],
  ['y8', 'DateDiff(pptst_echeance, pptst_tzi)', 'Integer', 'FcDateBehavior'],
  ['y9', 'pptst_budget * 2', 'Decimal', 'FcMoney'],
  ['y10', 'Decimal(pptst_Client.revenue)', 'Decimal', 'FcMoneyRelated'],
  ['y11', 'pptst_budget_base', 'Decimal', 'FcMoneyBase'],
  ['y12', 'Len(pptst_courriel)', 'Integer', 'FcColumnFormat'],
  ['y13', 'pptst_priorite + 1000000000000', 'Decimal', 'FcRange'],
  ['y14', 'Sqrt(pptst_taux)', 'Decimal', 'FcResultType'],
  ['y15', 'pptst_priorite * 2', 'String', 'FcResultType'],
  ['y16', 'pptst_nom & pptst_statut', 'String', 'FcChoiceToText'],
  ['pptst_fa', 'pptst_fb + 1', 'Decimal', 'FcCycle'],
  ['pptst_fb', 'pptst_fa * 2', 'Decimal', 'FcCycle', false],
  ['pptst_taux', 'pptst_taux + 1', 'Decimal', 'FcSelf'],
  ['y20', 'pptst_inconnu + 1', 'Decimal', 'ErrInvalidName'],
  // Relevés dans le maker
  ['m1', 'Text(pptst_debut, "yyyy-mm-dd")', 'String', 'FcDateToText'],
  ['m2', 'Text(Value(pptst_statut), "0")', 'String', null],
  ['m3', 'Text(pptst_statut)', 'String', 'FcChoiceToText'],
  ['m4', 'pptst_actif & "x"', 'String', 'FcChoiceToText'],
  ['m5', 'pptst_Client.primarycontactid.fullname', 'String', null],
  ['m6', 'pptst_echeance > pptst_debut', 'Boolean', 'FcDateBehavior'],
  ['m7', 'Text(12, "0.0")', 'String', 'FcTextLocale'],
  ['m8', 'Text(1234, "#")', 'String', null],
  ['m9', '$"Projet {pptst_nom}"', 'String', null],
  ['m10', '$"{pptst_priorite}"', 'String', 'FcNumberToText'],
  ['m11', 'Sum(1, 2) + Average(3, 4)', 'Decimal', null],
];

const formulas = cases.map(([column, text, expected, , check = true], i) => ({ id: String(i), table: 'pptst_projet', column, text, expected, check }));
const found = Map.groupBy(checkFormulaColumns({ tables, formulas }), (d) => Number(d.rule));

let failures = 0;
cases.forEach(([, text, , code, check = true], i) => {
  const got = (found.get(i) ?? []).map((d) => d.code);
  const want = code && check ? [code] : [];
  if (got.join() !== want.join()) {
    failures++;
    console.log(`ÉCHEC  ${text}  attendu [${want}], obtenu [${got}]`);
  }
});
console.log(failures ? `${failures} échec(s)` : 'OK');
process.exit(failures ? 1 : 0);
