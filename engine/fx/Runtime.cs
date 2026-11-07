// Exécution d'une canvas app sur l'interpréteur Power Fx : état (variables, collections, sources en mémoire, contexte des
// écrans, valeurs saisies), propriétés des contrôles évaluées à la lecture, fonctions canvas à effets (ICanvasHost).
// Types : ceux inférés par AppChecker. Contrôles (saisie, sélection, galeries, formulaires) : RuntimeControls.cs.
using System.Globalization;
using System.Text.Json;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Logging;
using Microsoft.PowerFx.Syntax;
using Microsoft.PowerFx.Types;

namespace PpFx;

sealed partial class Runtime : ICanvasHost, ITracer
{
    static readonly CultureInfo EnUs = new("en-US");
    static readonly CultureInfo FrFr = new("fr-FR");
    const int MaxDepth = 64;

    readonly AppModel _model;
    readonly AppChecker _types;
    // Moteur standard : fonctions du moteur avec leur implémentation (Filter de CanvasEngine : typage seulement)
    readonly Engine _engine;
    readonly Dictionary<string, Element> _elements;
    readonly SymbolTable _globals = new() { DebugName = "app" };
    readonly Dictionary<string, SymbolTable> _contexts = new(StringComparer.Ordinal);
    // Formules liées, par texte, élément, écran et types attendus ; table des locaux avec laquelle elles l'ont été
    readonly Dictionary<string, (IExpressionEvaluator? Evaluator, ReadOnlySymbolTable? Locals)> _evaluators = new(StringComparer.Ordinal);
    readonly Dictionary<string, (string Text, string Error)> _invalid = new(StringComparer.Ordinal);
    readonly List<Rule> _namedFormulas;

    // État d'une exécution (Reset)
    SymbolValues _globalValues = null!;
    Dictionary<string, SymbolValues> _contextValues = null!;
    Dictionary<string, FormulaValue> _overrides = null!;
    readonly Stack<string> _history = new();
    readonly Stack<string?> _screens = new();
    int _depth;

    public string? CurrentScreen { get; private set; }
    public List<(string Message, DateTime Timestamp)> Traces { get; } = [];
    public List<string> Notifications { get; } = [];
    public List<string> Launches { get; } = [];
    public List<string> AssertFailures { get; } = [];

    public Runtime(AppModel model, Dictionary<string, List<Dictionary<string, JsonElement>>>? data = null,
        Dictionary<string, string>? user = null, Dictionary<string, string>? parameters = null)
    {
        _model = model;
        _data = data ?? [];
        _user = user ?? [];
        _params = parameters ?? [];
        _types = new AppChecker(model);
        _types.InferTypes();
        CanvasLibrary.AddRuntimeFunctions(_types.Config);
        var connectorErrors = new List<ConnectorDataError>();
        _connectorCases = ConnectorData.Load(model.ConnectorFiles ?? [], _types.Connectors, connectorErrors);
        if (connectorErrors.Count > 0)
            throw new InvalidDataException($"Réponses simulées invalides :\n{string.Join("\n", connectorErrors.Select(e => $"  {e}"))}");
        _engine = new Engine(_types.Config);
        _elements = model.Elements.Where(e => e.Kind != "test").GroupBy(e => e.Name).ToDictionary(g => g.Key, g => g.First(), StringComparer.Ordinal);
        _namedFormulas = model.Elements.Where(e => e.Kind == "app").SelectMany(e => e.Rules ?? []).Where(r => r.Property == "Formulas").ToList();

        CanvasLibrary.AddGlobals(_globals);
        foreach (var (name, type) in _types.Tables) TryAdd(_globals, name, type, mutable: true);
        foreach (var e in _elements.Values) TryAdd(_globals, e.Kind == "app" ? "App" : e.Name, _types.RecordOf(e));
        foreach (var (name, type) in _types.NamedTypes) if (type != null) TryAdd(_globals, name, type);
        foreach (var (name, type) in _types.GlobalTypes) if (type != null) TryAdd(_globals, name, type, mutable: true);
        foreach (var (name, type) in _types.CollectionTypes) if (type != null) TryAdd(_globals, name, type, mutable: true);
        foreach (var (screen, vars) in _types.ContextTypes)
        {
            var table = new SymbolTable { DebugName = screen };
            foreach (var (name, type) in vars) if (type != null) TryAdd(table, name, type, mutable: true);
            _contexts[screen] = table;
        }
        Reset();
    }

    static void TryAdd(SymbolTable table, string name, FormulaType type, bool mutable = false)
    {
        if (table.TryLookupSlot(name, out _)) return;
        try { table.AddVariable(name, type, mutable); } catch (ArgumentException) { }
    }

    // État initial : variables et collections vides, sources en mémoire avec les données de test, aucune saisie
    public void Reset()
    {
        _globalValues = new SymbolValues(_globals);
        foreach (var name in _globals.SymbolNames.Select(n => n.Name.Value))
        {
            if (!_globals.TryLookupSlot(name, out var slot)) continue;
            var type = _globals.GetTypeFromSlot(slot);
            _globalValues.Set(slot, name == "App" ? new ControlRecord(this, _elements.Values.First(e => e.Kind == "app"), (RecordType)type)
                : _elements.TryGetValue(name, out var e) ? new ControlRecord(this, e, (RecordType)type)
                : type is TableType table ? _types.Tables.ContainsKey(name) ? DataTable(name, table) : FormulaValue.NewTable(table.ToRecord())
                : FormulaValue.NewBlank(type));
        }
        _contextValues = _contexts.ToDictionary(c => c.Key, c => new SymbolValues(c.Value), StringComparer.Ordinal);
        foreach (var (screen, values) in _contextValues)
            foreach (var name in _contexts[screen].SymbolNames.Select(n => n.Name.Value))
                if (_contexts[screen].TryLookupSlot(name, out var slot)) values.Set(slot, FormulaValue.NewBlank(_contexts[screen].GetTypeFromSlot(slot)));
        _overrides = new(StringComparer.Ordinal);
        ResetControls();
        _history.Clear();
        _screens.Clear();
        CurrentScreen = null;
        Traces.Clear();
        Notifications.Clear();
        Launches.Clear();
        AssertFailures.Clear();
        _saved.Clear();
        _sourceErrors.Clear();
    }

    // Démarrage : App.OnStart, puis l'écran de départ (App.StartScreen, sinon le premier) et son OnVisible
    public async Task<string?> StartAsync()
    {
        var app = _elements.Values.FirstOrDefault(e => e.Kind == "app");
        if (app != null && await RunRuleAsync(app, "OnStart") is ErrorValue error) return Errors(error);
        var start = app?.Rules?.FirstOrDefault(r => r.Property == "StartScreen") is { } rule
            && await EvalAsync(app, rule.Text, false, null) is ControlRecord { Element.Kind: "screen" } s ? s.Element.Name
            : _model.Screens?.FirstOrDefault(_elements.ContainsKey) ?? _elements.Values.FirstOrDefault(e => e.Kind == "screen")?.Name;
        return start == null ? null : await ShowAsync(start) is ErrorValue e2 ? Errors(e2) : null;
    }

    async Task<FormulaValue> ShowAsync(string screen)
    {
        CurrentScreen = screen;
        return await RunRuleAsync(_elements[screen], "OnVisible") is ErrorValue error ? error : await ShowTimersAsync(screen);
    }

    Task<FormulaValue> RunRuleAsync(Element e, string property) =>
        e.Rules?.FirstOrDefault(r => r.Property == property) is { } rule
            ? EvalAsync(e, rule.Text, true, null)
            : Task.FromResult<FormulaValue>(FormulaValue.New(true));

    public static string Errors(ErrorValue error) => string.Join(" ; ", error.Errors.Select(e => e.Message));

    // ---- Évaluation ----

    // Formule évaluée dans l'état courant. Owner : élément de la formule (Self, Parent, contexte de son écran) ; null : test,
    // sur l'écran courant. Locals : enregistrements propres à la formule (TestCaseResult…) ; à défaut, ThisItem de la galerie ou
    // du formulaire de l'élément (rowScope = false : Items de la galerie elle-même, ThisItem de la galerie qui l'englobe)
    public async Task<FormulaValue> EvalAsync(Element? owner, string text, bool behavior, FormulaType? expected, RecordValue? locals = null, bool rowScope = true)
    {
        if (_depth >= MaxDepth) return Error("référence circulaire ou imbrication trop profonde", expected);
        if (locals == null && (rowScope ? owner?.ItemScope : owner?.OuterScope) is { } scope && await ThisItemAsync(scope, text.Contains("IsSelected")) is { } row)
            locals = FormulaValue.NewRecordFromFields(new NamedValue("ThisItem", row));
        var screen = owner?.Screen ?? CurrentScreen;
        var key = $"{screen}\u0001{owner?.Name}\u0001{behavior}\u0001{expected?._type}\u0001{locals?.Type._type}\u0001{text}";
        if (!_evaluators.TryGetValue(key, out var bound))
        {
            var localTable = locals == null ? null : ReadOnlySymbolTable.NewFromRecord(locals.Type, "locals");
            var symbols = Compose(localTable, screen);
            var check = new CheckResult(_engine)
                .SetText(Rewrite(text, owner, behavior), Options(behavior))
                .SetBindingInfo(symbols)
                .SetDefaultErrorCulture(FrFr);
            if (expected != null) check.SetExpectedReturnValue(expected, allowCoerceTo: true);
            check.ApplyErrors();
            var compiled = check.IsSuccess ? check.GetEvaluator() : null;
            if (compiled == null) _invalid[key] = (text, string.Join(" ; ", check.Errors.Where(e => !e.IsWarning).Select(e => e.Message)));
            _evaluators[key] = bound = (compiled, localTable);
        }
        if (bound.Evaluator is not { } evaluator) return Error($"formule invalide : {_invalid[key].Error}", expected);

        var values = new List<ReadOnlySymbolValues>();
        if (locals != null) values.Add(ReadOnlySymbolValues.NewFromRecord(bound.Locals!, locals));
        if (screen != null && _contextValues.TryGetValue(screen, out var ctx)) values.Add(ctx);
        values.Add(_globalValues);
        var config = new RuntimeConfig(ReadOnlySymbolValues.Compose([.. values]));
        config.AddService<ICanvasHost>(this);
        config.AddService<IConnectorHost>(this);
        config.AddService<ITracer>(this);

        _depth++;
        _screens.Push(screen);
        try
        {
            if (_depth == 1) await RefreshNamedFormulasAsync();
            return await evaluator.EvalAsync(CancellationToken.None, config);
        }
        catch (Exception ex)
        {
            return Error(ex.Message, expected);
        }
        finally
        {
            _screens.Pop();
            _depth--;
        }
    }

    ReadOnlySymbolTable Compose(ReadOnlySymbolTable? locals, string? screen)
    {
        var tables = new List<ReadOnlySymbolTable>();
        if (locals != null) tables.Add(locals);
        if (screen != null && _contexts.TryGetValue(screen, out var ctx)) tables.Add(ctx);
        tables.Add(_globals);
        return ReadOnlySymbolTable.Compose([.. tables]);
    }

    static ParserOptions Options(bool behavior) => new() { AllowsSideEffects = behavior, NumberIsFloat = true, Culture = EnUs };

    static FormulaValue Error(string message, FormulaType? type) =>
        FormulaValue.NewError(new ExpressionError { Message = message, Kind = ErrorKind.Custom }, type ?? FormulaType.Blank);

    // Formules nommées (App.Formulas) recalculées avant chaque évaluation de premier niveau, dans l'ordre de déclaration
    async Task RefreshNamedFormulasAsync()
    {
        foreach (var rule in _namedFormulas)
            foreach (var (name, text, _) in AppChecker.NamedFormulas(rule))
            {
                if (!_globals.TryLookupSlot(name, out var slot)) continue;
                var value = await EvalAsync(null, text, false, _globals.GetTypeFromSlot(slot));
                if (value is not ErrorValue) _globalValues.Set(slot, value);
            }
    }

    // Réécritures propres à l'exécution : Self et Parent → nom du contrôle ; SetProperty(Ctrl.Prop, v) → SetProperty("Ctrl.Prop", v)
    // (la cible doit rester un nom, pas une valeur) ; Set(v, x) → __Set("v", x) (record aux champs différents accepté, comme Studio) ;
    // Filter(T, c1, c2) → Filter(T, (c1) && (c2)) (une condition pour le moteur) ; Choices(T.Col) → Choices(ShowColumns(T, Col))
    // (T.Col refusé par le moteur en Power Fx 1.0) ; DataSourceInfo(T, info, Col) → colonne en texte ; Patch, Collect sur une
    // source → __Track("T", …) (erreurs pour Errors ; le Remove d'une ligne introuvable n'y figure pas, vérifié dans Power Apps) ;
    // comparaison de contrôles ou d'écrans (App.ActiveScreen = Ecran1, acceptée par Studio) → comparaison de leurs noms
    string Rewrite(string text, Element? owner, bool behavior)
    {
        var parse = _engine.Parse(text, Options(behavior));
        var visitor = new RewriteCollector();
        parse.Root.Accept(visitor);
        var edits = new List<(Span Span, string Text)>();
        var compared = new HashSet<TexlNode>();
        foreach (var (_, operands) in AppChecker.ControlComparisons(parse.Root, _elements.ContainsKey))
            foreach (var operand in operands)
            {
                compared.Add(operand);
                var name = operand switch
                {
                    FirstNameNode f => $"\"{f.Ident.Name.Value}\"",
                    SelfNode => $"\"{owner?.Name}\"",
                    ParentNode => $"\"{owner?.Parent}\"",
                    _ => "App.ActiveScreen.Name",
                };
                edits.Add((operand.GetCompleteSpan(), name));
            }
        foreach (var node in visitor.Self)
            if (owner != null && !compared.Contains(node)) edits.Add((node.GetCompleteSpan(), owner.Name));
        foreach (var node in visitor.Parent)
            if (owner?.Parent != null && !compared.Contains(node)) edits.Add((node.GetCompleteSpan(), owner.Parent));
        foreach (var target in visitor.SetPropertyTargets)
            edits.Add((target.GetCompleteSpan(), $"\"{target.Left}.{target.Right.Name.Value}\""));
        // Écriture dans une source : __Track (Errors). Insertions seulement : les réécritures à l'intérieur de l'appel restent valables
        foreach (var (call, source) in visitor.Writes.Where(w => _types.Tables.ContainsKey(w.Source)))
        {
            var span = call.GetCompleteSpan();
            edits.Add((new Span(span.Min, span.Min), $"__Track(\"{source.Replace("\"", "\"\"")}\", "));
            edits.Add((new Span(span.Lim, span.Lim), ")"));
        }
        foreach (var column in visitor.ChoicesColumns)
        {
            var left = column.Left.GetCompleteSpan();
            edits.Add((column.GetCompleteSpan(), $"ShowColumns({text[left.Min..left.Lim]}, {text[column.Right.Token.Span.Min..column.Right.Token.Span.Lim]})"));
        }
        foreach (var column in visitor.DataSourceColumns)
            edits.Add((column.GetCompleteSpan(), $"\"{column.Ident.Name.Value}\""));
        foreach (var (head, variable) in visitor.SetTargets)
            if (_globals.TryLookupSlot(variable.Ident.Name.Value, out _))
            {
                edits.Add((head.Token.Span, "__Set"));
                edits.Add((variable.GetCompleteSpan(), $"\"{variable.Ident.Name.Value}\""));
            }
        foreach (var conditions in visitor.FilterConditions)
        {
            var spans = conditions.Select(c => c.GetCompleteSpan()).ToList();
            edits.Add((new Span(spans[0].Min, spans[0].Min), "("));
            for (var i = 1; i < spans.Count; i++) edits.Add((new Span(spans[i - 1].Lim, spans[i].Min), ") && ("));
            edits.Add((new Span(spans[^1].Lim, spans[^1].Lim), ")"));
        }
        // De la fin vers le début ; à même position, le remplacement avant l'insertion
        foreach (var (span, replacement) in edits.OrderByDescending(e => e.Span.Min).ThenByDescending(e => e.Span.Lim))
            text = text[..span.Min] + replacement + text[span.Lim..];
        return text;
    }

    sealed class RewriteCollector : IdentityTexlVisitor
    {
        public readonly List<SelfNode> Self = [];
        public readonly List<ParentNode> Parent = [];
        public readonly List<DottedNameNode> SetPropertyTargets = [];
        public readonly List<TexlNode[]> FilterConditions = [];
        public readonly List<(Identifier Head, FirstNameNode Variable)> SetTargets = [];
        public readonly List<FirstNameNode> DataSourceColumns = [];
        public readonly List<DottedNameNode> ChoicesColumns = [];
        public readonly List<(CallNode Call, string Source)> Writes = [];
        public override void Visit(SelfNode node) => Self.Add(node);
        public override void Visit(ParentNode node) => Parent.Add(node);
        public override bool PreVisit(CallNode node)
        {
            if (node.Head.Name.Value == "SetProperty" && node.Args.ChildNodes is [DottedNameNode { Left: FirstNameNode } target, ..])
                SetPropertyTargets.Add(target);
            if (node.Head.Name.Value is "Patch" or "Collect" && node.Head.Namespace.IsRoot && node.Args.ChildNodes is [FirstNameNode source, ..])
                Writes.Add((node, source.Ident.Name.Value));
            if (node.Head.Name.Value == "Choices" && node.Args.ChildNodes is [DottedNameNode choiceColumn, ..])
                ChoicesColumns.Add(choiceColumn);
            if (node.Head.Name.Value == "DataSourceInfo" && node.Args.ChildNodes is [_, _, FirstNameNode column])
                DataSourceColumns.Add(column);
            if (node.Head.Name.Value == "Set" && node.Head.Namespace.IsRoot && node.Args.ChildNodes is [FirstNameNode variable, _])
                SetTargets.Add((node.Head, variable));
            if (node.Head.Name.Value == "Filter" && node.Args.ChildNodes.Count > 2)
                FilterConditions.Add([.. node.Args.ChildNodes.Skip(1)]);
            return true;
        }
    }

    static string? Formula(Element e, string property) =>
        e.Rules?.FirstOrDefault(r => r.Property == property && !r.Behavior)?.Text
        ?? (e.Defaults?.TryGetValue(property, out var text) == true ? text : null);

    // Valeur vers le type attendu : valeur simple en texte (SetProperty(txt.Text, 5) : accepté par Studio), record et table
    // ramenés aux colonnes du type
    static FormulaValue Coerce(FormulaValue value, FormulaType type)
    {
        if (value is ErrorValue || value.Type == type || value is BlankValue) return value;
        if (type == FormulaType.String && value is PrimitiveValue<double> or PrimitiveValue<decimal> or BooleanValue)
            return FormulaValue.New(Convert.ToString(value.ToObject(), CultureInfo.InvariantCulture) ?? "");
        if (type is RecordType rt && value is RecordValue record) return Conform(record, rt);
        if (type is TableType tt && value is TableValue table)
            return FormulaValue.NewTable(tt.ToRecord(), table.Rows.Where(r => r.IsValue).Select(r => Conform(r.Value, tt.ToRecord())));
        return value;
    }

    static RecordValue Conform(RecordValue record, RecordType type) =>
        FormulaValue.NewRecordFromFields(type, type.FieldNames.Select(n =>
        {
            var field = type.GetFieldType(n);
            var value = record.Type.FieldNames.Contains(n) ? record.GetField(n) : FormulaValue.NewBlank(field);
            return new NamedValue(n, value.Type == field ? value : Coerce(value, field));
        }));

    // ---- Fonctions canvas ----

    public async Task<FormulaValue> InvokeAsync(string name, IReadOnlyList<FormulaValue> args, FormulaType returnType)
    {
        var ok = FormulaValue.New(true);
        switch (name)
        {
            case "Select" when args is [ControlRecord c, ..]:
                return await SelectAsync(c.Element, args.Count > 1 && args[1] is NumberValue n ? (int)n.Value : null,
                    args.Count > 2 && args[2] is ControlRecord child ? child.Element : null) is ErrorValue error ? error : ok;
            case "__Set" when args is [StringValue variable, var value]:
                if (!_globals.TryLookupSlot(variable.Value, out var slot)) return Error($"Set : {variable.Value} inconnu", returnType);
                if (value is ErrorValue setValueError) return setValueError;
                _globalValues.Set(slot, Coerce(value, _globals.GetTypeFromSlot(slot)));
                return ok;
            case "SetProperty" when args is [StringValue target, var value]:
                return await SetPropertyAsync(target.Value, value) is ErrorValue setError ? setError : ok;
            case "Reset" when args is [ControlRecord { Element.Component: not null } component]:
                return await ResetComponentAsync(component.Element) is ErrorValue resetError ? resetError : ok;
            case "Reset" when args is [ControlRecord c]:
                ResetControl(c.Element);
                return ok;
            case var call when call.IndexOf('.') is > 0 and var dot:
                return await CallComponentAsync(call[..dot], call[(dot + 1)..], args, returnType);
            case "SubmitForm" or "NewForm" or "EditForm" or "ViewForm" or "ResetForm" when args is [ControlRecord { Element.Items: "DataSource" } form]:
                return await FormActionAsync(name, form.Element) is ErrorValue formError ? formError : ok;
            case "Navigate" when args is [ControlRecord { Element.Kind: "screen" } screen, ..]:
                if (CurrentScreen != null)
                {
                    if (await RunRuleAsync(_elements[CurrentScreen], "OnHidden") is ErrorValue hidden) return hidden;
                    _history.Push(CurrentScreen);
                }
                if (args.Count > 2 && args[2] is RecordValue context) await UpdateContextAsync(screen.Element.Name, context);
                return await ShowAsync(screen.Element.Name) is ErrorValue visible ? visible : ok;
            case "Back":
                if (_history.Count == 0) return ok;
                if (CurrentScreen != null && await RunRuleAsync(_elements[CurrentScreen], "OnHidden") is ErrorValue h) return h;
                return await ShowAsync(_history.Pop()) is ErrorValue v ? v : ok;
            case "UpdateContext" when args is [RecordValue record]:
                if (_screens.Peek() is { } current) await UpdateContextAsync(current, record);
                return ok;
            case "Notify" when args.Count > 0:
                Notifications.Add(Text(args[0]));
                return ok;
            case "Assert" when args.Count > 0:
                if (args[0] is not BooleanValue { Value: true })
                    AssertFailures.Add(args.Count > 1 ? Text(args[1]) : args[0] is ErrorValue err ? Errors(err) : "Assert");
                return ok;
            case "Concurrent" or "Copy" or "Download" or "Print" or "Exit" or "SetFocus" or "RequestHide":
                return ok;
        }
        if (await InvokeMoreAsync(name, args, returnType) is { } more) return more;
        return Error($"{name} : non pris en charge par le runtime", returnType);
    }

    // Trace : fonction du moteur, journal fourni par le runtime
    public Task LogAsync(string message, TraceSeverity severity, RecordValue customRecord, CancellationToken cancellationToken)
    {
        Traces.Add((message, DateTime.UtcNow));
        return Task.CompletedTask;
    }

    async Task UpdateContextAsync(string screen, RecordValue record)
    {
        if (!_contexts.TryGetValue(screen, out var table)) return;
        await foreach (var field in record.GetFieldsAsync(CancellationToken.None))
            if (table.TryLookupSlot(field.Name, out var slot)) _contextValues[screen].Set(slot, field.Value);
    }

    static string Text(FormulaValue value) => value switch
    {
        StringValue s => s.Value,
        ErrorValue e => Errors(e),
        BlankValue => "",
        _ => Convert.ToString(value.ToObject(), CultureInfo.InvariantCulture) ?? "",
    };

    // Contrôle, écran ou App : propriétés évaluées à chaque lecture
    public sealed class ControlRecord(Runtime runtime, Element element, RecordType type) : RecordValue(type)
    {
        public Element Element => element;

        public override bool TryGetField(FormulaType fieldType, string fieldName, out FormulaValue result)
        {
            result = runtime.PropertyAsync(element, fieldName, fieldType).GetAwaiter().GetResult();
            return true;
        }

        public override async Task<(bool Result, FormulaValue Value)> TryGetFieldAsync(FormulaType fieldType, string fieldName, CancellationToken cancellationToken) =>
            (true, await runtime.PropertyAsync(element, fieldName, fieldType));

        public override object ToObject() => element.Name;
    }
}
