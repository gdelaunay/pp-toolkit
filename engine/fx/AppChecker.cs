// Vérification des formules d'une canvas app. Modèle, typage et liaison viennent de Pp.Canvas (AppLoader charge l'app
// depuis son dossier, AppTypes infère les symboles, Bind lie chaque formule dans sa portée) ; ici reste la politique
// de rapport du toolkit : ce qui est erreur, sévérité, filtres de bruit (cascades, tolérances relevées dans Studio),
// règles propres (Reset, SetProperty, fonctions de test, enregistrements de résultats de test).
// Les règles viennent de l'hôte Node (validators/pa-formulas), qui seul connaît leurs positions dans les fichiers :
// l'id de règle est opaque pour le moteur, les offsets des diagnostics sont relatifs au texte de la formule. Screen
// désambiguïse les noms d'éléments entre écrans (l'écran qui contient l'élément, la définition pour un composant ;
// null pour l'app). Une règle avec Text : formule de test (tests/*.yaml, _app.yaml), hors modèle de la lib — typée
// comme un script dans la portée de l'app, toujours comportement.
using System.Globalization;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Core.Binding;
using Microsoft.PowerFx.Core.Errors;
using Microsoft.PowerFx.Core.Functions;
using Microsoft.PowerFx.Core.Types;
using Microsoft.PowerFx.Core.Parser;
using Microsoft.PowerFx.Functions;
using Microsoft.PowerFx.Core.Utils;
using Microsoft.PowerFx.Syntax;
using Microsoft.PowerFx.Types;
using PpCanvas.Loading;
using PpCanvas.Model;
using PpCanvas.Testing;
using PpCanvas.Typing;
using Formula = PpCanvas.Model.Formula;

namespace PpFx;

// Formule à vérifier : propriété Property de l'élément Owner (nom dans les formules, « App » pour l'app) de l'écran
// Screen — ou formule de test hors modèle (Text : étape ou propriété de test, Screen et Owner informatifs)
record RuleRef(string Id, string? Screen, string Owner, string Property, string? Text = null);

sealed class AppChecker
{
    // Erreurs sans objet dans Studio : Table.Colonne y reste permis
    static readonly HashSet<string> Ignored = ["ErrDeprecatedDotUseShowColumns", "WarnDeferredType"];

    readonly CanvasApp _app;
    readonly string _dir;
    readonly AppTypes _types;
    // Éléments par (écran, nom) : les noms se répètent entre écrans ; null : l'app
    readonly Dictionary<(string?, string), Element> _elements;
    // Noms connus mais non typés : sources opaques, contrôles hors catalogue (composants)
    readonly HashSet<string> _opaque = new(StringComparer.Ordinal);
    readonly Element _appElement;
    readonly List<RuleRef> _rules;
    readonly bool _powerFxV1;

    // Fonctions utilisateur de App.Formulas (corps vérifié avec ses paramètres en portée et son type de retour attendu)
    readonly List<(UDF Syntax, UserDefinedFunction Function)> _udfs = [];

    public AppChecker(string dir, List<RuleRef> rules, bool powerFxV1 = false)
    {
        _app = AppLoader.Load(dir);
        _dir = dir;
        // Les formules de test participent à l'inférence (Set dans une étape…) : scripts dans la portée de l'app, comme au TestRunner
        _types = new AppTypes(_app, rules.Where(r => r.Text is { }).Select(r => new Script(r.Text!, TestRecord(r.Property))));
        _rules = rules;
        _powerFxV1 = powerFxV1;
        _elements = _app.Elements.GroupBy(e => (e.Screen, e.Name)).ToDictionary(g => g.Key, g => g.First());
        _appElement = _app.Elements.First(e => e.Kind == ElementKind.App);
        foreach (var s in _app.Data.Sources.Where(s => !_types.Tables.ContainsKey(s.Name))) _opaque.Add(s.Name);
        foreach (var e in _app.Elements.Where(e => e.Kind == ElementKind.Control && e.Control == null)) _opaque.Add(e.Name);
        AddUserFunctions();
    }

    public List<Diagnostic> Run()
    {
        // Réponses simulées invalides (tests/connectors) : la lib les refuse d'un bloc (ConnectorData.Load lève)
        ConnectorData.Load(_dir, _app.Data);
        return Verify();
    }

    // ---- Liaison ----

    static readonly FormulaType[] CoercibleTypes = [FormulaType.String, FormulaType.Number, FormulaType.Boolean, FormulaType.Color, FormulaType.DateTime, FormulaType.Date];

    static FormulaType? Coercible(FormulaType? type) => type != null && CoercibleTypes.Any(c => c == type) ? type : null;

    // Bind + type attendu et culture des messages ; la collecte d'erreurs reste à l'hôte (ApplyErrors), c'est sa politique.
    // Fault : panne du moteur (exception ou Bind null de la lib, Faults) — la formule n'est pas vérifiée, sans crash global
    readonly record struct BindResult(CheckResult? Check, Exception? Fault);

    BindResult BindSafe(Element? owner, string property, Formula formula, FormulaType? expected, RecordType? locals = null)
    {
        try
        {
            return new(Bind(owner, property, formula, expected, locals), null);
        }
        catch (Exception ex)
        {
            return new(null, ex);
        }
    }

    CheckResult? Bind(Element? owner, string property, Formula formula, FormulaType? expected, RecordType? locals = null)
    {
        var check = _types.Bind(owner, property, formula, locals);
        if (check == null) return null;
        if (expected != null) check.SetExpectedReturnValue(expected, allowCoerceTo: true);
        check.SetDefaultErrorCulture(Culture);
        check.ApplyErrors();
        return check;
    }

    // Fonctions utilisateur de App.Formulas (Nom(x: Number): Number = …) : la lib les a déjà déclarées dans sa Config
    // (AddUserDefinitions à la construction) — recréer CreateFunctions sur celle-ci rendrait 0 fonctions (doublons).
    // Ici, un config séparée ne sert qu'à récupérer les signatures (ParamTypes, ReturnType) ; le corps se vérifie
    // ensuite dans la portée réelle de l'app (Sub)
    void AddUserFunctions()
    {
        if (_appElement.Formulas.GetValueOrDefault("Formulas") is not { } formulas) return;
        var parsed = ParseFormulas(formulas.Text);
        var valides = parsed.UDFs.Where(u => u.IsParseValid).ToList();
        if (valides.Count == 0) return;
        var cfg = new PowerFxConfig(Features.PowerFxV1);
        var types = DefinedTypeResolver.ResolveTypes(parsed.DefinedTypes, ReadOnlySymbolTable.Compose(cfg.SymbolTable, ReadOnlySymbolTable.PrimitiveTypesTableInstance), out _);
        cfg.SymbolTable.AddTypes(types);
        foreach (var fn in UserDefinedFunction.CreateFunctions(valides, new StudioEngine(cfg).Resolver(), out _))
            if (valides.FirstOrDefault(u => u.Ident.Name.Value == fn.Name) is { } syntax)
                _udfs.Add((syntax, fn));
    }

    static ParseUserDefinitionResult ParseFormulas(string text) => UserDefinitions.Parse(text,
        new ParserOptions { NumberIsFloat = true, Culture = EnUs, AllowEqualOnlyNamedFormulas = true, AllowsSideEffects = true }, Features.PowerFxV1);

    static readonly CultureInfo EnUs = new("en-US");

    // ---- Vérification ----

    List<Diagnostic> Verify()
    {
        var diagnostics = new List<Diagnostic>();
        foreach (var rule in _rules)
            diagnostics.AddRange(CheckRule(rule));
        return diagnostics;
    }

    IEnumerable<Diagnostic> CheckRule(RuleRef rule)
    {
        // Formule de test : hors modèle, script dans la portée de l'app, enregistrements de résultat selon la propriété
        if (rule.Text is { } text)
        {
            var r = BindSafe(null, rule.Property, new Formula(text, true), expected: null, TestRecord(rule.Property));
            if (r.Fault != null) { yield return new Diagnostic(rule.Id, 0, text.Length, "warning", "EngineException", T($"formule non vérifiée : {r.Fault.Message}")); yield break; }
            if (r.Check == null) { yield return EngineFault(rule, text); yield break; }
            foreach (var d in Report(rule, r.Check, false, 0)) yield return d;
            foreach (var d in TestFunctions(rule, r.Check, isTest: true)) yield return d;
            yield break;
        }

        if (!_elements.TryGetValue((rule.Screen, rule.Owner), out var e))
        {
            yield return new Diagnostic(rule.Id, 0, 0, "warning", "EngineRule", T($"formule absente du modèle ({rule.Owner}.{rule.Property})"));
            yield break;
        }
        if (e.Kind == ElementKind.App && rule.Property == "Formulas")
        {
            foreach (var d in NamedFormulas(rule)) yield return d;
            yield break;
        }
        if (e.Formulas.TryGetValue(rule.Property, out var formula))
        {
            // Type attendu : les six scalaires du catalogue (parity avec l'ancien Types.Expected). Enums, Image, Record
            // et Table sont coercés à l'évaluation (le Runtime de la lib tolère le libellé d'option, la miniature
            // {Full,Value}…) : rien à contraindre statiquement
            var expected = !formula.Behavior && _types.Properties.TryGetValue(e.Name, out var record) && record.FieldNames.Contains(rule.Property)
                ? Coercible(record.GetFieldType(rule.Property)) : null;
            var scope = e.ItemScope;
            if (scope == e.Name && rule.Property == e.Items) scope = e.OuterScope;
            var unknownRow = scope != null && _types.ItemsOf(scope) == null;
            var r = BindSafe(e, rule.Property, formula, expected);
            if (r.Fault != null)
            { // bug interne PowerFx : warning au lieu d'un crash
                yield return new Diagnostic(rule.Id, 0, formula.Text.Length, "warning", "EngineException", T($"formule non vérifiée : {r.Fault.Message}"));
                yield break;
            }
            var check = r.Check;
            if (check == null) { yield return EngineFault(rule, formula.Text); yield break; }
            foreach (var d in Report(rule, check, unknownRow, 0)) yield return d;
            if (formula.Behavior) foreach (var d in NotResettable(rule, check)) yield return d;
            foreach (var d in TestFunctions(rule, check, isTest: false)) yield return d;
            yield break;
        }
        // Formule non présente dans le modèle de la lib : absorbée par sa propre modélisation (Series1…9 des
        // graphiques, Order des colonnes de tables de données…) — vérifiée sous sa forme modélisée, rien à signaler ici
    }

    // App.Formulas : formules nommées et corps des fonctions utilisateur (paramètres en portée, type de retour attendu)
    IEnumerable<Diagnostic> NamedFormulas(RuleRef rule)
    {
        if (_appElement.Formulas.GetValueOrDefault("Formulas") is not { } formulas) yield break;
        var parsed = ParseFormulas(formulas.Text);
        foreach (var error in parsed.Errors ?? [])
            yield return new Diagnostic(rule.Id, error.TextSpan.Min, error.TextSpan.Lim, "error", error.MessageKey, error.ShortMessage ?? error.ToString());
        foreach (var nf in parsed.NamedFormulas)
        {
            var span = nf.Formula.ParseTree.GetCompleteSpan();
            foreach (var d in Sub(rule, formulas.Text[span.Min..span.Lim], span.Min, false, null, null)) yield return d;
        }
        foreach (var (syntax, fn) in _udfs)
        {
            var span = syntax.Body.GetCompleteSpan();
            var parameters = RecordType.Empty();
            foreach (var arg in syntax.Args.OrderBy(a => a.ArgIndex))
                parameters = parameters.Add(arg.NameIdent.Name.Value, FormulaType.Build(fn.ParamTypes[arg.ArgIndex]));
            var returns = fn.ReturnType.Kind == DKind.Void ? null : FormulaType.Build(fn.ReturnType);
            foreach (var d in Sub(rule, formulas.Text[span.Min..span.Lim], span.Min, syntax.IsImperative, parameters, returns)) yield return d;
        }
    }

    IEnumerable<Diagnostic> Sub(RuleRef rule, string text, int offset, bool behavior, RecordType? locals, FormulaType? expected)
    {
        var r = BindSafe(_appElement, rule.Property, new Formula(text, behavior), expected, locals);
        // bug interne PowerFx sur sous-expression : abandon de cette formule
        if (r.Fault != null || r.Check == null) yield break;
        foreach (var d in Report(rule, r.Check, false, offset)) yield return d;
    }

    // ---- Politique de rapport ----

    IEnumerable<Diagnostic> Report(RuleRef rule, CheckResult check, bool unknownRow, int offset)
    {
        var binding = check.Binding;
        var fuzzy = binding != null ? FuzzySpans(check.Parse.Root, binding, unknownRow) : [];
        var errors = check.Errors.Where(e => !e.IsWarning && !Ignored.Contains(e.MessageKey)).ToList();
        var calls = Calls(check.Parse.Root);
        var controlComparisons = ControlComparisons(check.Parse.Root, n => _elements.Values.Any(e => e.Name == n && e.Kind is ElementKind.Control or ElementKind.Screen))
            .Select(c => c.Node.GetCompleteSpan()).ToList();
        foreach (var error in errors)
        {
            var span = error.Span;
            // Comparaison de contrôles ou d'écrans (App.ActiveScreen = Ecran1) : acceptée par Studio (vérifié par compile_canvas)
            if (error.MessageKey == "ErrIncompatibleTypesForEquality_Left_Right" && span != null
                && controlComparisons.Any(c => c.Min <= span.Min && span.Lim <= c.Lim))
                continue;
            if (span != null && fuzzy.Any(f => span.Min < f.Lim && f.Min < span.Lim)) continue;
            // « Arguments non valides » : redondant avec l'erreur précise de l'argument, qui est signalée (ou ignorée)
            if (error.MessageKey == "ErrInvalidArgs_Func" && span != null
                && calls.FirstOrDefault(c => c.Head.Token.Span.Min == span.Min) is { } call
                && (errors.Any(o => o != error && o.Span != null && o.Span.Min >= call.GetCompleteSpan().Min && o.Span.Lim <= call.GetCompleteSpan().Lim)
                    || fuzzy.Any(f => f.Min >= call.GetCompleteSpan().Min && f.Lim <= call.GetCompleteSpan().Lim)))
                continue;
            // Cascade d'une autre erreur (opérande de type Error) : seule la cause est signalée
            var cascade = error.MessageKey == "ErrInvalidDot"
                ? errors.Any(o => o != error && o.Span?.Lim == span?.Min)
                : (error.MessageArgs ?? []).Any(a => a?.ToString() == "Error") && errors.Any(o => o != error && o.Span != null && span != null && o.Span.Lim <= span.Lim);
            if (cascade) continue;
            // Set d'un record (ou d'une table) aux champs différents : Studio fait l'union (vérifié par compile_canvas).
            // Record pour une table (CountRows({a:1})) : refusé par Studio, signalé
            if (error.MessageKey == "ErrBadType_ExpectedType_ProvidedType"
                && (error.MessageArgs ?? []).Select(a => a?.ToString()).ToList() is [var expectedKind and ("Record" or "Table"), var providedKind]
                && providedKind == expectedKind)
                continue;
            var args = (error.MessageArgs ?? []).Select(a => a?.ToString() ?? "").ToList();
            // Choix comparé à un texte (Statut = "Actif") : simple avertissement dans Studio
            if (error.MessageKey == "ErrIncompatibleTypesForEquality_Left_Right"
                && args.Any(a => a == "Text") && args.Any(a => a.StartsWith("OptionSetValue")))
                continue;
            // Ligne de galerie passée à Patch(T, ThisItem, …) : IsSelected et les colonnes du gabarit (le Selected d'une
            // galerie expose ses contrôles, relevé Studio) ne sont pas des colonnes de la table, Studio les ignore
            if (error.MessageKey == "ErrColDNE_Name" && args is [var col, ..]
                && (col == "IsSelected" || _app.Elements.Any(x => x.Name == col))) continue;
            // Comparaison de valeurs simples de types différents (1 = "1") : erreur en Power Fx 1.0, avertissement en mode
            // compatibilité (vérifié par compile_canvas) ; records et tables restent en erreur
            var severity = !_powerFxV1 && error.MessageKey == "ErrIncompatibleTypesForEquality_Left_Right"
                && !args.Any(a => a is "Record" or "Table") ? "warning" : "error";
            yield return new Diagnostic(rule.Id, (span?.Min ?? 0) + offset, (span?.Lim ?? 0) + offset, severity, error.MessageKey, error.Message);
        }
    }

    Diagnostic EngineFault(RuleRef rule, string text) =>
        new(rule.Id, 0, text.Length, "warning", "EngineException", T($"formule non vérifiée ({string.Join(" ; ", _types.Faults.Take(3))})"));

    // Noeuds dont le type n'est pas connu (sources opaques, champs non typés, ligne inconnue) : erreurs qui les touchent ignorées
    List<Span> FuzzySpans(TexlNode root, TexlBinding binding, bool unknownRow)
    {
        var visitor = new NodeCollector();
        root.Accept(visitor);
        var fuzzy = new HashSet<TexlNode>();
        foreach (var node in visitor.Names)
        {
            var type = binding.GetType(node);
            var isFuzzy = type.Kind is DKind.UntypedObject or DKind.Deferred
                || (node is FirstNameNode f && (_opaque.Contains(f.Ident.Name.Value) || (unknownRow && type.IsError)))
                || (node is DottedNameNode d && fuzzy.Contains(d.Left));
            if (isFuzzy) fuzzy.Add(node);
        }
        return fuzzy.Select(n => n.GetCompleteSpan()).ToList();
    }

    // ---- Règles propres ----

    // Contrôles acceptés par Reset : relevé par compile_canvas sur le catalogue de 113 contrôles (il en donne un tort à
    // Classic/Icon). Tout autre contrôle relevé est refusé ; composants et contrôles hors catalogue : non signalés.
    // Pp.Canvas 0.1.3 ajoute cinq contrôles modernes au catalogue : non relevés, ils sont traités comme hors catalogue
    static readonly string[] CatalogueNonReleve = ["ModernAvatarGroup", "ModernCardGallery", "ModernMetricCard", "ModernPersona", "Table"];

    static readonly HashSet<string> ResettableControls = ["AddMedia", "Attachments", "Audio", "BarcodeScanner", "BusinessCardReader",
        "Classic/CheckBox", "Classic/ComboBox", "Classic/DatePicker", "Classic/DropDown", "Classic/Radio", "Classic/Slider", "Classic/TextInput",
        "Classic/Toggle", "FluidGrid", "FormProcessor", "Gallery", "ListBox", "Lookup", "Microphone", "ModernAttachments", "ModernCheckbox",
        "ModernCombobox", "ModernDataGrid", "ModernDatePicker", "ModernDropdown", "ModernNumberInput", "ModernRadio", "ModernRating",
        "ModernSlider", "ModernTabList", "ModernTextInput", "ModernToggle", "ObjectDetector", "PenInput", "PowerBI", "Rating",
        "ReceiptProcessor", "RichTextEditor", "SpinButton", "Switch", "TextRecognizer", "Timer", "Video"];

    IEnumerable<Diagnostic> NotResettable(RuleRef rule, CheckResult check)
    {
        foreach (var call in Calls(check.Parse.Root))
        {
            if (call.Head.Name.Value != "Reset" || call.Args.ChildNodes is not [FirstNameNode target]) continue;
            var el = _elements.Values.FirstOrDefault(e => e.Name == target.Ident.Name.Value);
            if (el == null || el.Kind != ElementKind.Control || el.Control is null or "CanvasComponent"
                || ResettableControls.Contains(el.Control) || CatalogueNonReleve.Contains(el.Control)) continue;
            var span = target.GetCompleteSpan();
            yield return new Diagnostic(rule.Id, span.Min, span.Lim, "error", "ErrNotResettable", T($"La fonction attend un contrôle réinitialisable comme entrée ({el.Control} ne l'est pas)."));
        }
    }

    // ---- Tests (Test Studio) ----

    // Enregistrements de résultat (champs de la doc Microsoft, Working with Test Studio), relevés dans Studio : TestCaseResult
    // dans OnTestCaseComplete seulement, TestSuiteResult dans OnTestSuiteComplete seulement
    static readonly RecordType TestCaseResult = RecordType.Empty()
        .Add("TestCaseName", FormulaType.String).Add("TestCaseDescription", FormulaType.String).Add("TestCaseId", FormulaType.String)
        .Add("TestSuiteName", FormulaType.String).Add("TestSuiteDescription", FormulaType.String).Add("TestSuiteId", FormulaType.String)
        .Add("StartTime", FormulaType.DateTime).Add("EndTime", FormulaType.DateTime)
        .Add("Traces", RecordType.Empty().Add("Message", FormulaType.String).Add("Timestamp", FormulaType.DateTime).ToTable())
        .Add("Success", FormulaType.Boolean).Add("TestFailureMessage", FormulaType.String);

    static readonly RecordType TestSuiteResult = RecordType.Empty()
        .Add("TestSuiteName", FormulaType.String).Add("TestSuiteDescription", FormulaType.String).Add("TestSuiteId", FormulaType.String)
        .Add("StartTime", FormulaType.DateTime).Add("EndTime", FormulaType.DateTime)
        .Add("TestsPassed", FormulaType.Number).Add("TestsFailed", FormulaType.Number);

    // Le locals de AppTypes.NewFromRecord expose les champs du record sous leur nom : chaque enregistrement est
    // enveloppé dans son propre nom (TestCaseResult.TestCaseName résout le champ TestCaseResult), comme TestRunner
    static RecordType? TestRecord(string property) => property switch
    {
        "OnTestCaseComplete" => RecordType.Empty().Add("TestCaseResult", TestCaseResult),
        "OnTestSuiteComplete" => RecordType.Empty().Add("TestSuiteResult", TestSuiteResult),
        _ => null,
    };

    static readonly HashSet<string> TestOnly = ["Assert", "SetProperty"];

    // Propriétés que SetProperty peut affecter, par contrôle : table de la doc Microsoft (function-setproperty). Studio refuse
    // les autres propriétés de ces contrôles, celles d'un Label et d'un écran ; contrôles hors de la table (modernes…) non vérifiés
    static readonly Dictionary<string, string[]> SettableProperties = new(StringComparer.Ordinal)
    {
        ["Classic/TextInput"] = ["Text"], ["RichTextEditor"] = ["HtmlText"], ["Classic/Toggle"] = ["Value"], ["Classic/CheckBox"] = ["Value"],
        ["Classic/Slider"] = ["Value"], ["Rating"] = ["Value"], ["Classic/DatePicker"] = ["SelectedDate"], ["Classic/Radio"] = ["Selected", "SelectedText"],
        ["Classic/DropDown"] = ["Selected", "SelectedText"], ["Classic/ComboBox"] = ["Selected", "SelectedItems"], ["ListBox"] = ["Selected", "SelectedItems"],
        ["Label"] = [],
    };

    // Assert et SetProperty hors des tests ; cible de SetProperty : propriété affectable d'un contrôle (messages de Studio)
    IEnumerable<Diagnostic> TestFunctions(RuleRef rule, CheckResult check, bool isTest)
    {
        foreach (var call in Calls(check.Parse.Root))
        {
            var name = call.Head.Name.Value;
            if (!call.Head.Namespace.IsRoot || !TestOnly.Contains(name)) continue;
            var head = call.Head.Token.Span;
            if (!isTest)
            {
                yield return new Diagnostic(rule.Id, head.Min, head.Lim, "error", "ErrTestOnlyFunction",
                    T($"Fonction de test dans une propriété qui n'est pas un test. Vous ne pouvez pas utiliser cette propriété pour appeler des fonctions de test uniquement."));
                continue;
            }
            if (name != "SetProperty" || call.Args.ChildNodes.Count == 0) continue;
            var target = call.Args.ChildNodes[0];
            var span = target.GetCompleteSpan();
            if (target is DottedNameNode { Left: FirstNameNode owner } dotted)
            {
                var ownerName = owner.Ident.Name.Value;
                var el = _elements.Values.FirstOrDefault(e => e.Name == ownerName);
                if (el != null)
                {
                    var property = dotted.Right.Name.Value;
                    var refused = el.Kind is ElementKind.Screen or ElementKind.App
                        || el.Control != null && SettableProperties.TryGetValue(el.Control, out var settable) && !settable.Contains(property);
                    if (refused)
                        yield return new Diagnostic(rule.Id, span.Min, span.Lim, "error", "ErrSetPropertyNotSettable",
                            T($"La propriété {ownerName}.{property} ne peut pas être utilisée dans une automatisation de test."));
                    continue;
                }
                // Nom inconnu : déjà signalé par le moteur
                if (!_types.Globals.TryLookupSlot(ownerName, out _) && !_types.Tables.ContainsKey(ownerName)) continue;
            }
            yield return new Diagnostic(rule.Id, span.Min, span.Lim, "error", "ErrSetPropertyTarget", T($"L'appel de la fonction SetProperty n'est pas valide."));
        }
    }

    // ---- Visiteurs ----

    // Comparaisons (=, <>) de deux références de contrôle ou d'écran : nom d'un élément, App.ActiveScreen, Self, Parent
    public static List<(BinaryOpNode Node, TexlNode[] Operands)> ControlComparisons(TexlNode root, Func<string, bool> isElement)
    {
        var visitor = new ComparisonCollector();
        root.Accept(visitor);
        bool IsControl(TexlNode n) => n is SelfNode or ParentNode
            || n is FirstNameNode f && isElement(f.Ident.Name.Value)
            || n is DottedNameNode { Left: FirstNameNode { Ident.Name.Value: "App" }, Right.Name.Value: "ActiveScreen" };
        return visitor.Comparisons.Where(c => IsControl(c.Left) && IsControl(c.Right)).Select(c => (c, new[] { c.Left, c.Right })).ToList();
    }

    sealed class ComparisonCollector : IdentityTexlVisitor
    {
        public readonly List<BinaryOpNode> Comparisons = [];
        public override bool PreVisit(BinaryOpNode node)
        {
            if (node.Op is BinaryOp.Equal or BinaryOp.NotEqual) Comparisons.Add(node);
            return true;
        }
    }

    static List<CallNode> Calls(TexlNode root)
    {
        var visitor = new NodeCollector();
        root.Accept(visitor);
        return visitor.Calls;
    }

    sealed class NodeCollector : IdentityTexlVisitor
    {
        public readonly List<CallNode> Calls = [];
        public readonly List<TexlNode> Names = [];
        public override void Visit(FirstNameNode node) => Names.Add(node);
        public override void PostVisit(DottedNameNode node) => Names.Add(node);
        public override void PostVisit(CallNode node)
        {
            Calls.Add(node);
            Names.Add(node);
        }
    }
}
