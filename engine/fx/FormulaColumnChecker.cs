// Colonnes formule Dataverse (tables/*.yaml) : typage Power Fx puis règles propres aux colonnes formule, d'après la doc Microsoft
// (learn.microsoft.com/power-apps/maker/data-platform/formula-columns, formula-column-data-types,
// power-platform/power-fx/formula-reference-formula-columns). Entrée construite par core/formula-columns.mjs.
using System.Globalization;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Core.Binding;
using Microsoft.PowerFx.Core.Functions;
using Microsoft.PowerFx.Core.Localization;
using Microsoft.PowerFx.Core.Types;
using Microsoft.PowerFx.Core.Utils;
using Microsoft.PowerFx.Syntax;
using Microsoft.PowerFx.Types;

namespace PpFx;

record FormulaColumnsModel(List<FcTable> Tables, List<FcFormula> Formulas);

record FcTable(string Name, List<FcColumn> Columns);

// Name : nom logique (propriété de navigation pour un lookup). Type : String, Memo, Integer, Decimal, Double, Money, Boolean,
// DateTime, Picklist, Lookup ; tout autre type est non typé (erreurs qui en dépendent ignorées).
// Behavior : UserLocal, TimeZoneIndependent ou DateOnly. Format : FormatName (String) ou Format (Integer).
// OptionSet, Options : nom Power Fx du choix et libellés de ses options.
record FcColumn(string Name, string? Display, string Type, string? Behavior = null, string? Format = null, string? Target = null,
    string? OptionSet = null, List<string>? Options = null);

// Expected : AttributeType du YAML. Check : false pour une formule inchangée (seulement lue pour les références circulaires).
record FcFormula(string Id, string Table, string Column, string Text, string Expected, bool Check = true);

sealed class FormulaColumnChecker
{
    static readonly CultureInfo EnUs = new("en-US");
    static readonly CultureInfo FrFr = new("fr-FR");
    const int MaxLength = 1000;
    const int LookupDepth = 2;
    const double MaxLiteral = 100_000_000_000;

    // Liste fermée de la doc (Formula reference - Dataverse formula columns)
    static readonly HashSet<string> Allowed = ["Abs", "And", "Average", "Blank", "Char", "Concatenate", "DateAdd", "DateDiff", "Day",
        "Decimal", "EndsWith", "Error", "Exp", "Float", "Hour", "If", "IfError", "Int", "IsBlank", "IsError", "ISOWeekNum", "IsUTCToday",
        "Left", "Len", "Ln", "Lower", "Max", "Mid", "Min", "Minute", "Mod", "Month", "Not", "Now", "Or", "Power", "Replace", "Right",
        "Round", "RoundDown", "RoundUp", "Second", "Sqrt", "StartsWith", "Substitute", "Sum", "Switch", "Text", "Trim", "Trunc",
        "TrimEnds", "Upper", "UTCNow", "UTCToday", "Value", "Weekday", "WeekNum", "Year"];

    // Fonctions texte de la doc et rang de leurs arguments texte (null : tous)
    static readonly Dictionary<string, int[]?> TextArgs = new()
    {
        ["Upper"] = [0], ["Lower"] = [0], ["Len"] = [0], ["Trim"] = [0], ["TrimEnds"] = [0], ["Left"] = [0], ["Right"] = [0], ["Mid"] = [0],
        ["StartsWith"] = [0, 1], ["EndsWith"] = [0, 1], ["Substitute"] = [0, 1, 2], ["Replace"] = [0, 3], ["Concatenate"] = null,
    };

    static readonly HashSet<string> UnsupportedFormats = ["Language", "Duration", "TimeZone", "Email", "TextArea", "TickerSymbol", "Url"];

    readonly FormulaColumnsModel _model;
    readonly Engine _engine;
    readonly Dictionary<string, FcTable> _tables;
    readonly Dictionary<string, OptionSet> _optionSets = new(StringComparer.Ordinal);
    // Colonnes formule référencées par chaque formule (même table), pour les références circulaires
    readonly Dictionary<string, HashSet<string>> _refs = new(StringComparer.OrdinalIgnoreCase);

    public FormulaColumnChecker(FormulaColumnsModel model)
    {
        _model = model;
        _tables = model.Tables.GroupBy(t => t.Name, StringComparer.OrdinalIgnoreCase).ToDictionary(g => g.Key, g => g.First(), StringComparer.OrdinalIgnoreCase);
        var config = new PowerFxConfig(Features.PowerFxV1);
        foreach (var c in model.Tables.SelectMany(t => t.Columns).Where(c => c.Type == "Picklist" && c.OptionSet != null && c.Options != null))
        {
            if (_optionSets.ContainsKey(c.OptionSet!) || !DName.IsValidDName(c.OptionSet!)) continue;
            var os = Types.MakeOptionSet(c.OptionSet!, c.Options!);
            try { config.AddOptionSet(os); } catch (Exception) { continue; }
            _optionSets[c.OptionSet!] = os;
        }
        foreach (var fn in Missing) config.AddFunction(fn);
        _engine = new Engine(config);
    }

    // Fonctions des colonnes formule absentes de Power Fx 1.8.1
    static readonly TexlFunction[] Missing =
    [
        new Simple("Decimal", DType.Decimal, DType.String),
        new Simple("Float", DType.Number, DType.String),
        new Simple("UTCNow", DType.DateTime),
        new Simple("UTCToday", DType.Date),
        new Simple("IsUTCToday", DType.Boolean, DType.DateTime),
    ];

    sealed class Simple(string name, DType returns, params DType[] parameters)
        : BuiltinFunction(DPath.Root, name, name, (_) => name, FunctionCategories.MathAndStat, returns, 0, parameters.Length, parameters.Length, parameters)
    {
        public override bool IsSelfContained => true;

        public override IEnumerable<TexlStrings.StringGetter[]> GetSignatures()
        {
            yield return parameters.Select(_ => (TexlStrings.StringGetter)(_ => name)).ToArray();
        }
    }

    public List<Diagnostic> Run()
    {
        var diagnostics = new List<Diagnostic>();
        foreach (var f in _model.Formulas)
        {
            if (!_tables.TryGetValue(f.Table, out var table)) continue;
            try { diagnostics.AddRange(Check(f, table).Where(_ => f.Check)); }
            catch (Exception ex) { if (f.Check) diagnostics.Add(new Diagnostic(f.Id, 0, f.Text.Length, "warning", "EngineException", $"formule non vérifiée : {ex.Message}")); }
        }
        diagnostics.AddRange(Cycles());
        return diagnostics;
    }

    IEnumerable<Diagnostic> Check(FcFormula f, FcTable table)
    {
        var options = new ParserOptions { Culture = EnUs, NumberIsFloat = false };
        var check = new CheckResult(_engine).SetText(f.Text, options).SetBindingInfo(Record(table, 0)).SetDefaultErrorCulture(FrFr);
        check.ApplyErrors();
        var list = new List<Diagnostic>();
        Diagnostic At(TexlNode node, string code, string message)
        {
            var span = node.GetCompleteSpan();
            return new Diagnostic(f.Id, span.Min, span.Lim, "error", code, message);
        }

        if (f.Text.Length > MaxLength)
            list.Add(new Diagnostic(f.Id, 0, f.Text.Length, "error", "FcLength", $"Formule de {f.Text.Length} caractères : {MaxLength} au maximum."));

        var binding = check.Binding;
        var fuzzy = binding != null ? FuzzySpans(check.Parse.Root, binding) : [];
        foreach (var error in check.Errors.Where(e => !e.IsWarning))
        {
            var span = error.Span;
            if (span != null && fuzzy.Any(s => span.Min < s.Lim && s.Min < span.Lim)) continue;
            list.Add(new Diagnostic(f.Id, span?.Min ?? 0, span?.Lim ?? f.Text.Length, "error", error.MessageKey, error.Message));
        }
        if (binding == null) return list;

        // Règles des colonnes formule ; l'erreur générique du moteur au même endroit est alors redondante
        var own = new List<Diagnostic>();
        var refs = _refs[$"{f.Table}.{f.Column}"] = new(StringComparer.OrdinalIgnoreCase);
        new Rules(this, table, f, binding, refs, (node, code, message) => own.Add(At(node, code, message))).Visit(check.Parse.Root, null);
        list.RemoveAll(e => e.Code.StartsWith("Err") && own.Any(o => o.Start < e.End && e.Start < o.End));
        // Value(choix) : valeur numérique de l'option, permise par Dataverse (vérifié dans le maker), refusée par Power Fx 1.8.1
        var choiceValues = Nodes(check.Parse.Root).OfType<CallNode>()
            .Where(c => c.Head.Name.Value == "Value" && c.Args.Count == 1 && binding.GetType(c.Args.ChildNodes[0]).Kind == DKind.OptionSetValue)
            .Select(c => c.GetCompleteSpan()).ToList();
        list.RemoveAll(e => e.Code.StartsWith("Err") && choiceValues.Any(v => v.Min <= e.Start && e.End <= v.Lim));
        list.AddRange(own);

        // Type du résultat comparé à celui du YAML (le type d'une colonne formule ne change plus après sa création)
        if (check.IsSuccess && check.ReturnType is { } returns && returns is not (UntypedObjectType or BlankType)
            && !Matches(returns, f.Expected, out var hint))
            list.Add(new Diagnostic(f.Id, 0, f.Text.Length, "error", "FcResultType", hint));
        return list;
    }

    static bool Matches(FormulaType type, string expected, out string hint)
    {
        var kind = type._type.Kind;
        var shown = kind switch
        {
            DKind.String => "Text", DKind.Decimal => "Decimal", DKind.Number => "Float", DKind.Boolean => "Boolean",
            DKind.DateTime or DKind.DateTimeNoTimeZone => "DateTime", DKind.Date => "Date", DKind.OptionSetValue => "Choice",
            _ => kind.ToString(),
        };
        hint = $"Résultat de type {shown} : AttributeType {expected} dans le YAML.";
        switch (expected)
        {
            case "String": return kind == DKind.String;
            case "Boolean": return kind == DKind.Boolean;
            case "DateTime": return kind is DKind.DateTime or DKind.Date or DKind.DateTimeNoTimeZone;
            case "Integer": return kind is DKind.Decimal or DKind.Number;
            case "Decimal":
                if (kind == DKind.Number) hint = "Résultat Float (Float, Sqrt, Ln, Power, Exp, ^, ou premier opérande Float) : la colonne serait de type Float, pas Decimal.";
                return kind == DKind.Decimal;
            default: return true;
        }
    }

    // Record de la table : colonnes par nom logique et nom d'affichage. Lookups suivis sur deux niveaux (vérifié dans le maker), au-delà non typés
    RecordType Record(FcTable table, int depth)
    {
        var record = RecordType.Empty();
        var used = new HashSet<string>(StringComparer.Ordinal);
        foreach (var c in table.Columns)
        {
            FormulaType type = c.Type switch
            {
                "String" or "Memo" => FormulaType.String,
                "Integer" or "Decimal" or "Money" => FormulaType.Decimal,
                "Double" => FormulaType.Number,
                "Boolean" => FormulaType.Boolean,
                "DateTime" => c.Behavior == "DateOnly" ? FormulaType.Date : FormulaType.DateTime,
                "Picklist" when c.OptionSet != null && _optionSets.TryGetValue(c.OptionSet, out var os) => os.FormulaType,
                "Lookup" when depth < LookupDepth && c.Target != null && _tables.TryGetValue(c.Target, out var target) => Record(target, depth + 1),
                _ => Types.Opaque,
            };
            if (!DName.IsValidDName(c.Name) || !used.Add(c.Name)) continue;
            var display = c.Display != null && c.Display != c.Name && DName.IsValidDName(c.Display) && used.Add(c.Display) ? c.Display : null;
            record = record.Add(c.Name, type, display);
        }
        return record;
    }

    // Noeuds non typés (colonnes de type inconnu, lookups polymorphes) : erreurs qui les touchent ignorées
    static List<Span> FuzzySpans(TexlNode root, TexlBinding binding) =>
        Nodes(root).Where(n => n is FirstNameNode or DottedNameNode && binding.GetType(n).Kind is DKind.UntypedObject)
            .Select(n => n.GetCompleteSpan()).ToList();

    static IEnumerable<TexlNode> Nodes(TexlNode node) => Children(node).SelectMany(Nodes).Prepend(node);

    static IEnumerable<TexlNode> Children(TexlNode node) => node switch
    {
        CallNode c => c.Args.ChildNodes,
        VariadicBase v => v.ChildNodes,
        BinaryOpNode b => [b.Left, b.Right],
        UnaryOpNode u => [u.Child],
        DottedNameNode d => [d.Left],
        AsNode a => [a.Left],
        _ => [],
    };

    // Références circulaires entre colonnes formule d'une même table (F1 = F2 + 10, F2 = F1 * 2)
    IEnumerable<Diagnostic> Cycles()
    {
        var formulas = _model.Formulas.ToDictionary(f => $"{f.Table}.{f.Column}", StringComparer.OrdinalIgnoreCase);
        foreach (var f in _model.Formulas.Where(f => f.Check))
        {
            var start = $"{f.Table}.{f.Column}";
            var path = FindCycle(start, start, formulas, [start], new(StringComparer.OrdinalIgnoreCase));
            if (path != null)
                yield return new Diagnostic(f.Id, 0, f.Text.Length, "error", "FcCycle",
                    $"Référence circulaire entre colonnes formule : {string.Join(" → ", path.Select(p => p[(p.IndexOf('.') + 1)..]))}.");
        }
    }

    List<string>? FindCycle(string start, string current, Dictionary<string, FcFormula> formulas, List<string> path, HashSet<string> seen)
    {
        if (!_refs.TryGetValue(current, out var refs)) return null;
        var table = current[..current.IndexOf('.')];
        foreach (var r in refs)
        {
            var next = $"{table}.{r}";
            if (!formulas.ContainsKey(next) || string.Equals(next, current, StringComparison.OrdinalIgnoreCase)) continue;
            if (string.Equals(next, start, StringComparison.OrdinalIgnoreCase) && path.Count > 1) return [.. path, next];
            if (!seen.Add(next)) continue;
            if (FindCycle(start, next, formulas, [.. path, next], seen) is { } found) return found;
        }
        return null;
    }

    // Règles propres aux colonnes formule, sur l'arbre typé
    sealed class Rules(FormulaColumnChecker owner, FcTable table, FcFormula formula, TexlBinding binding, HashSet<string> refs, Action<TexlNode, string, string> report)
    {
        // parentCall : appel dont le noeud est un argument direct
        public void Visit(TexlNode node, CallNode? parentCall)
        {
            switch (node)
            {
                case CallNode c:
                    Call(c);
                    foreach (var arg in c.Args.ChildNodes) Visit(arg, c);
                    return;
                case DottedNameNode or FirstNameNode:
                    if (node is DottedNameNode { Left: not (FirstNameNode or DottedNameNode) } d) Visit(d.Left, null);
                    Reference(node, parentCall);
                    return;
                case BinaryOpNode b:
                    if (b.Op == BinaryOp.Concat) { TextArg(b.Left); TextArg(b.Right); }
                    if (b.Op is BinaryOp.Equal or BinaryOp.NotEqual or BinaryOp.Less or BinaryOp.LessEqual or BinaryOp.Greater or BinaryOp.GreaterEqual)
                        DateBehaviors(b, b.Left, b.Right);
                    Visit(b.Left, null);
                    Visit(b.Right, null);
                    return;
                case StrInterpNode s:
                    foreach (var part in s.ChildNodes.Where(p => p is not StrLitNode)) TextArg(part);
                    break;
                case NumLitNode n when Math.Abs(n.ActualNumValue) > MaxLiteral:
                case DecLitNode m when Math.Abs((double)m.ActualDecValue) > MaxLiteral:
                    report(node, "FcRange", "Valeur hors de la plage de Dataverse (±100 000 000 000).");
                    return;
            }
            foreach (var child in Children(node)) Visit(child, null);
        }

        void Call(CallNode c)
        {
            if (!c.Head.Namespace.IsRoot) return;
            var name = c.Head.Name.Value;
            var args = c.Args.ChildNodes;
            if (!Allowed.Contains(name))
            {
                report(c, "FcFunction", $"Fonction {name} non disponible dans une colonne formule.");
                return;
            }
            if (name == "Text" && args.Count == 1 && IsNumber(args[0]))
                report(c, "FcTextNumber", "Text sur un nombre exige un format dans une colonne formule : Text(nombre, \"0\").");
            if (name == "Text" && args.Count >= 1 && !IsNumber(args[0]) && Kind(args[0]) != DKind.String) TextArg(args[0]);
            if (name == "Text" && args.Count >= 2)
            {
                if (Kind(args[0]) == DKind.String) report(c, "FcTextFormat", "Format de Text non permis quand l'argument est un texte (colonne formule).");
                else if (args[1] is StrLitNode s && (s.Value.Contains('.') || s.Value.Contains(',')))
                    report(args[1], "FcTextLocale", "« . » et « , » non permis dans le format de Text : une colonne formule est évaluée sans paramètres régionaux.");
            }
            if (TextArgs.TryGetValue(name, out var positions))
                for (var i = 0; i < args.Count; i++)
                    if (positions == null || positions.Contains(i)) TextArg(args[i]);
            if (name is "WeekNum" or "Weekday" && args.Count >= 2)
                report(args[1], "FcStartOfWeek", $"Argument StartOfWeek de {name} non permis dans une colonne formule.");
            if (name == "DateDiff" && args.Count >= 2) DateBehaviors(c, args[0], args[1]);
        }

        // Argument attendu en texte : pas de conversion implicite d'un nombre, d'une date ou d'un choix
        void TextArg(TexlNode node)
        {
            if (IsNumber(node)) report(node, "FcNumberToText", "Nombre converti en texte : utiliser Text(nombre, format) dans une colonne formule.");
            else if (Kind(node) is DKind.DateTime or DKind.Date or DKind.Time or DKind.DateTimeNoTimeZone)
                report(node, "FcDateToText", "Date passée à une fonction texte : non permis dans une colonne formule.");
            else if (Kind(node) is DKind.OptionSetValue or DKind.Boolean)
                report(node, "FcChoiceToText", "Choix ou booléen passé à une fonction texte : non permis dans une colonne formule (Value donne la valeur numérique d'un choix).");
        }

        // Heure locale de l'utilisateur seulement avec heure locale ; indépendant du fuseau et date seule ensemble
        void DateBehaviors(TexlNode at, TexlNode left, TexlNode right)
        {
            var (a, b) = (Behavior(left), Behavior(right));
            if (a != null && b != null && (a == "UserLocal") != (b == "UserLocal"))
                report(at, "FcDateBehavior", "Date « heure locale de l'utilisateur » avec une date indépendante du fuseau ou date seule : non permis dans une colonne formule.");
        }

        string? Behavior(TexlNode node) => node switch
        {
            CallNode { Head.Name.Value: "Now" } => "UserLocal",
            CallNode { Head.Name.Value: "UTCNow" or "UTCToday" } => "TimeZoneIndependent",
            CallNode { Head.Name.Value: "DateAdd" } c when c.Args.Count > 0 => Behavior(c.Args.ChildNodes[0]),
            _ => owner.ColumnOf(node, table) is ({ Type: "DateTime" } col, _) ? col.Behavior ?? "UserLocal" : null,
        };

        void Reference(TexlNode node, CallNode? parentCall)
        {
            if (owner.ColumnOf(node, table) is not var (col, related)) return;
            var name = col.Display ?? col.Name;
            if (!related)
            {
                if (string.Equals(col.Name, formula.Column, StringComparison.OrdinalIgnoreCase))
                    report(node, "FcSelf", "Une colonne formule ne peut pas se référencer elle-même.");
                refs.Add(col.Name);
            }
            if (col.Name.EndsWith("_base", StringComparison.OrdinalIgnoreCase)
                && owner.Find(related ? owner.TableOf(node, table) : table, col.Name[..^5]) is { Type: "Money" })
                report(node, "FcMoneyBase", $"Colonne en devise de base ({col.Name}) non permise : utiliser Decimal(colonne) / Decimal(exchangerate).");
            else if (col.Type == "Money" || col.Name.Equals("exchangerate", StringComparison.OrdinalIgnoreCase))
            {
                if (related) report(node, "FcMoneyRelated", $"Colonne monétaire d'une table liée ({name}) non permise dans une colonne formule.");
                else if (parentCall?.Head.Name.Value != "Decimal") report(node, "FcMoney", $"Colonne monétaire ({name}) : passer par Decimal({col.Name}) dans une colonne formule.");
            }
            if (col.Format != null && UnsupportedFormats.Contains(col.Format) && col.Type is "String" or "Integer")
                report(node, "FcColumnFormat", $"Colonne {name} au format {col.Format} non permise dans une colonne formule.");
        }

        bool IsNumber(TexlNode node) => Kind(node) is DKind.Number or DKind.Decimal or DKind.Currency;
        DKind Kind(TexlNode node) => binding.GetType(node).Kind;
    }

    // Colonne désignée par un nom (Col, ThisRecord.Col, Lookup.Col) ; Related : colonne d'une table liée
    (FcColumn Col, bool Related)? ColumnOf(TexlNode node, FcTable table) => node switch
    {
        FirstNameNode f when f.Ident.Name.Value != "ThisRecord" => Find(table, f.Ident.Name.Value) is { } c ? (c, false) : null,
        DottedNameNode { Left: FirstNameNode { Ident.Name.Value: "ThisRecord" } } d => Find(table, d.Right.Name.Value) is { } c ? (c, false) : null,
        DottedNameNode d => ColumnOf(d.Left, table) is ({ Type: "Lookup", Target: { } t }, false) && _tables.TryGetValue(t, out var target)
            && Find(target, d.Right.Name.Value) is { } c ? (c, true) : null,
        _ => null,
    };

    // Table liée d'une colonne Lookup.Col
    FcTable? TableOf(TexlNode node, FcTable table) =>
        node is DottedNameNode d && ColumnOf(d.Left, table) is ({ Target: { } t }, _) && _tables.TryGetValue(t, out var target) ? target : null;

    FcColumn? Find(FcTable? table, string name) =>
        table?.Columns.FirstOrDefault(c => c.Name == name) ?? table?.Columns.FirstOrDefault(c => c.Display == name);
}
