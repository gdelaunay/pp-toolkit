// Contrôles du runtime : saisie (sortie initialisée par une entrée), sélection dans une liste (Items), galeries (ligne courante,
// ThisItem, Selected) et formulaires (mode, carte par colonne, SubmitForm). Comportements relevés dans la doc Microsoft.
using Microsoft.PowerFx.Types;

namespace PpFx;

sealed partial class Runtime
{
    // Sortie d'un contrôle de saisie → entrée qui l'initialise
    static readonly Dictionary<string, (string Output, string Input)> Inputs = new(StringComparer.Ordinal)
    {
        ["Classic/TextInput"] = ("Text", "Default"), ["ModernTextInput"] = ("Text", "Default"), ["RichTextEditor"] = ("HtmlText", "Default"),
        ["Classic/CheckBox"] = ("Value", "Default"), ["Classic/Toggle"] = ("Value", "Default"),
        ["ModernCheckbox"] = ("Checked", "Default"), ["ModernToggle"] = ("Checked", "Default"),
        ["Classic/Slider"] = ("Value", "Default"), ["ModernSlider"] = ("Value", "Default"), ["Rating"] = ("Value", "Default"),
        ["ModernRating"] = ("Value", "Default"), ["ModernNumberInput"] = ("Value", "Default"),
        ["Classic/DatePicker"] = ("SelectedDate", "DefaultDate"), ["ModernDatePicker"] = ("SelectedDate", "DefaultDate"),
    };

    // Sélection dans Items : entrée par défaut (Text : valeur de la colonne Value ou de la première colonne ; Record ; Table),
    // première ligne sélectionnée à défaut
    enum Pick { Text, Record, Table }
    static readonly Dictionary<string, (string Default, Pick Kind, bool First)> Selections = new(StringComparer.Ordinal)
    {
        ["Classic/DropDown"] = ("Default", Pick.Text, true), ["Classic/Radio"] = ("Default", Pick.Text, false),
        ["ListBox"] = ("Default", Pick.Text, false), ["Classic/ComboBox"] = ("DefaultSelectedItems", Pick.Table, false),
        ["ModernCombobox"] = ("DefaultSelectedItems", Pick.Table, false), ["ModernDropdown"] = ("Default", Pick.Record, false),
        ["ModernRadio"] = ("Default", Pick.Record, false), ["ModernTabList"] = ("Default", Pick.Record, true),
    };

    sealed class FormState
    {
        public string Mode = "Edit";
        public RecordValue? Record;      // enregistrement affiché après un SubmitForm (sinon Item)
        public RecordValue? LastSubmit;
        public string Error = "";
        public string ErrorKind = "None";
    }

    // Ligne en cours d'évaluation par galerie (1 = première) ; état d'une exécution : ligne sélectionnée, formulaires
    readonly Dictionary<string, int> _rows = new(StringComparer.Ordinal);
    Dictionary<string, int> _selected = null!;
    Dictionary<string, FormState> _forms = null!;

    void ResetControls()
    {
        _rows.Clear();
        _selected = new(StringComparer.Ordinal);
        _forms = new(StringComparer.Ordinal);
        ResetTimers();
    }

    static bool IsGallery(Element e) => e.Control == "Gallery";
    static bool IsForm(Element e) => e.Control is "Form" or "FormViewer";

    // ---- Propriétés ----

    // Propriétés calculées (galerie, formulaire, sélection), sinon valeur saisie, formule, entrée qui l'initialise, défaut du catalogue ;
    // composant : RuntimeComponents.cs
    public async Task<FormulaValue> PropertyAsync(Element e, string property, FormulaType type)
    {
        if (await ComponentPropertyAsync(e, property, type) is { } c) return c;
        if (TimerProperty(e, property) is { } timer) return timer;
        // App.ActiveScreen : écran courant, avec son nom
        if (e.Kind == "app" && property == "ActiveScreen")
            return CurrentScreen != null && type is RecordType screen ? new ControlRecord(this, _elements[CurrentScreen], screen) : FormulaValue.NewBlank(type);
        if (e.Kind == "screen" && property == "Name") return FormulaValue.New(e.Name);
        if (IsGallery(e) && await GalleryPropertyAsync(e, property, type) is { } g) return g;
        if (IsForm(e) && await FormPropertyAsync(e, property, type) is { } f) return f;
        if (property == "Valid" && e.Parent != null && _elements.TryGetValue(e.Parent, out var form) && IsForm(form) && Formula(e, "DataField") != null)
            return FormulaValue.New(await CardValidAsync(e));
        if (e.Control != null && Selections.ContainsKey(e.Control) && property is "Selected" or "SelectedItems" or "SelectedText")
            return await SelectionPropertyAsync(e, property, type);
        if (_overrides.TryGetValue(await KeyAsync(e, property), out var value)) return Coerce(value, type);
        if (Formula(e, property) is { } text) return Coerce(await EvalAsync(e, text, false, type, rowScope: property != e.Items), type);
        if (e.Control != null && Inputs.TryGetValue(e.Control, out var io) && io.Output == property && Formula(e, io.Input) is { } initial)
            return Coerce(await EvalAsync(e, initial, false, null), type);
        return FormulaValue.NewBlank(type);
    }

    // Clé d'une valeur saisie : contrôle et propriété, ligne pour un contrôle de galerie, instance pour un contrôle de composant
    async Task<string> KeyAsync(Element e, string property)
    {
        var key = e.ItemScope is { } scope && _elements.TryGetValue(scope, out var g) && IsGallery(g)
            ? $"{e.Name}.{property}{await OuterRowsAsync(g)}#{await RowAsync(g)}"
            : $"{e.Name}.{property}";
        return CurrentInstance(e) is { } instance ? $"{instance.Name}/{key}" : key;
    }

    // SetProperty(Ctrl.Prop, v) : valeur saisie, puis OnChange (OnCheck / OnUncheck pour un booléen)
    async Task<FormulaValue> SetPropertyAsync(string target, FormulaValue value)
    {
        var dot = target.IndexOf('.');
        if (dot < 0 || !_elements.TryGetValue(target[..dot], out var e)) return Error($"SetProperty : {target} inconnu", null);
        _overrides[await KeyAsync(e, target[(dot + 1)..])] = value;
        if (await RunRuleAsync(e, "OnChange") is ErrorValue error) return error;
        return value is BooleanValue b ? await RunRuleAsync(e, b.Value ? "OnCheck" : "OnUncheck") : FormulaValue.New(true);
    }

    // Reset : valeurs saisies effacées ; galerie : sélection par défaut ; timer : arrêté
    void ResetControl(Element e)
    {
        _running.Remove(e.Name);
        foreach (var key in _overrides.Keys.Where(k => k.StartsWith(e.Name + ".", StringComparison.Ordinal)).ToList()) _overrides.Remove(key);
        foreach (var key in _selected.Keys.Where(k => k == e.Name || k.StartsWith(e.Name + "#", StringComparison.Ordinal)).ToList()) _selected.Remove(key);
    }

    // Select(contrôle) : son OnSelect. Select(galerie, ligne, contrôle?) : sélectionne la ligne, puis OnSelect du contrôle
    // (ou de la galerie) dans cette ligne. Un contrôle de galerie sélectionne aussi sa ligne
    async Task<FormulaValue> SelectAsync(Element e, int? row, Element? child)
    {
        if (IsGallery(e))
        {
            var index = row ?? await RowAsync(e);
            _selected[await SelectionKeyAsync(e)] = index;
            return await InRowAsync(e.Name, index, () => RunRuleAsync(child ?? e, "OnSelect"));
        }
        if (e.ItemScope is { } scope && _elements.TryGetValue(scope, out var g) && IsGallery(g)) _selected[await SelectionKeyAsync(g)] = await RowAsync(g);
        return await RunRuleAsync(e, "OnSelect");
    }

    // ---- Listes (Items) ----

    async Task<TableValue?> ItemsAsync(Element e) =>
        Formula(e, "Items") is { } text && await EvalAsync(e, text, false, null, rowScope: false) is TableValue table ? table : null;

    static List<RecordValue> Rows(TableValue? table) => table?.Rows.Where(r => r.IsValue).Select(r => r.Value).ToList() ?? [];

    async Task<FormulaValue> SelectionPropertyAsync(Element e, string property, FormulaType type)
    {
        var selected = await SelectionAsync(e);
        return property == "SelectedItems"
            ? type is TableType t ? FormulaValue.NewTable(t.ToRecord(), selected.Select(r => Conform(r, t.ToRecord()))) : FormulaValue.NewBlank(type)
            : selected.Count > 0 ? Coerce(selected[0], type) : FormulaValue.NewBlank(type);
    }

    // Lignes sélectionnées : saisies (SetProperty sur Selected ou SelectedItems), sinon d'après l'entrée par défaut
    async Task<List<RecordValue>> SelectionAsync(Element e)
    {
        var key = await KeyAsync(e, "Selected");
        if (_overrides.TryGetValue(key, out var one)) return one is RecordValue r ? [r] : [];
        if (_overrides.TryGetValue(await KeyAsync(e, "SelectedItems"), out var many)) return many is TableValue t ? Rows(t) : [];

        var (input, kind, first) = Selections[e.Control!];
        var rows = Rows(await ItemsAsync(e));
        if (kind == Pick.Table && Formula(e, input) == null) (input, kind) = ("Default", Pick.Record);
        var initial = Formula(e, input) is { } text ? await EvalAsync(e, text, false, null) : null;
        var result = (kind, initial) switch
        {
            (Pick.Text, StringValue or NumberValue) => rows.Where(r => Text(KeyField(r)) == Text(initial)).Take(1).ToList(),
            (Pick.Record, RecordValue rec) => [rows.FirstOrDefault(r => Same(rec, r)) ?? rec],
            (Pick.Table, TableValue table) => Rows(table),
            _ => [],
        };
        return result.Count == 0 && first && rows.Count > 0 ? [rows[0]] : result;
    }

    static FormulaValue KeyField(RecordValue row)
    {
        var names = row.Type.FieldNames.ToList();
        var name = names.Contains("Value") ? "Value" : names.FirstOrDefault();
        return name == null ? FormulaValue.NewBlank() : row.GetField(name);
    }

    // Mêmes valeurs pour les champs du premier record
    static bool Same(RecordValue a, RecordValue b) =>
        a.Fields.All(f => b.Type.FieldNames.Contains(f.Name) && Equals(f.Value.ToObject(), b.GetField(f.Name).ToObject()));

    // ---- Galeries ----

    // Ligne de la galerie : celle en cours d'évaluation, sinon la ligne sélectionnée
    async Task<int> RowAsync(Element g) => _rows.TryGetValue(g.Name, out var row) ? row : await SelectedRowAsync(g);

    // Ligne sélectionnée : choisie (Select), sinon Default, sinon la première ; 0 si la galerie est vide
    async Task<int> SelectedRowAsync(Element g)
    {
        var rows = Rows(await ItemsAsync(g));
        if (_selected.TryGetValue(await SelectionKeyAsync(g), out var index)) return Math.Min(index, rows.Count);
        if (Formula(g, "Default") is { } text && await EvalAsync(g, text, false, null, rowScope: false) is RecordValue d
            && rows.FindIndex(r => Same(d, r)) is var found and >= 0)
            return found + 1;
        return rows.Count > 0 ? 1 : 0;
    }

    // Galerie imbriquée : lignes en cours des galeries qui l'englobent (« #2#1 »), une sélection et des saisies par ligne extérieure
    async Task<string> OuterRowsAsync(Element g)
    {
        var rows = "";
        for (var s = g.OuterScope; s != null && _elements.TryGetValue(s, out var outer) && IsGallery(outer); s = outer.OuterScope)
            rows = $"#{await RowAsync(outer)}{rows}";
        return rows;
    }

    async Task<string> SelectionKeyAsync(Element g) => g.Name + await OuterRowsAsync(g);

    async Task<T> InRowAsync<T>(string gallery, int row, Func<Task<T>> action)
    {
        var had = _rows.TryGetValue(gallery, out var previous);
        _rows[gallery] = row;
        try { return await action(); }
        finally
        {
            if (had) _rows[gallery] = previous;
            else _rows.Remove(gallery);
        }
    }

    async Task<FormulaValue?> GalleryPropertyAsync(Element g, string property, FormulaType type)
    {
        switch (property)
        {
            case "Selected":
                var rows = Rows(await ItemsAsync(g));
                var index = await SelectedRowAsync(g);
                return index > 0 ? Coerce(rows[index - 1], type) : FormulaValue.NewBlank(type);
            case "AllItems":
                return await ItemsAsync(g) is { } table ? Coerce(table, type) : FormulaValue.NewBlank(type);
            case "AllItemsCount":
                return FormulaValue.New((double)Rows(await ItemsAsync(g)).Count);
        }
        return null;
    }

    // ThisItem d'un élément de galerie (sa ligne, avec IsSelected si la formule s'en sert : sans, la ligne reste celle de la
    // table pour Patch(T, ThisItem, …)) ou de formulaire (son enregistrement) ; null si inconnu
    async Task<RecordValue?> ThisItemAsync(string scope, bool isSelected)
    {
        if (!_elements.TryGetValue(scope, out var owner) || _types.ItemsOf(scope) is not { } items) return null;
        var type = items.ToRecord();
        if (IsForm(owner)) return await FormRecordAsync(owner) is { } record ? Conform(record, type) : null;
        if (!IsGallery(owner)) return null;
        var rows = Rows(await ItemsAsync(owner));
        var row = await RowAsync(owner);
        if (row < 1 || row > rows.Count) return null;
        if (!isSelected) return Conform(rows[row - 1], type);
        var withSelected = type.FieldNames.Contains("IsSelected") ? type : type.Add("IsSelected", FormulaType.Boolean);
        var selected = FormulaValue.New(row == await SelectedRowAsync(owner));
        return FormulaValue.NewRecordFromFields(withSelected, Conform(rows[row - 1], withSelected).Fields
            .Select(f => f.Name == "IsSelected" ? new NamedValue("IsSelected", selected) : f));
    }

    // ---- Formulaires ----

    async Task<FormState> FormAsync(Element f)
    {
        if (_forms.TryGetValue(f.Name, out var state)) return state;
        state = new FormState { Mode = await DefaultModeAsync(f) };
        return _forms[f.Name] = state;
    }

    async Task<string> DefaultModeAsync(Element f) =>
        f.Control == "FormViewer" ? "View"
        : Formula(f, "DefaultMode") is { } text && await EvalAsync(f, text, false, null, rowScope: false) is OptionSetValue mode ? mode.Option
        : "Edit";

    // Enregistrement affiché : nouveau (vide) en mode New, sinon le dernier soumis, sinon Item
    async Task<RecordValue?> FormRecordAsync(Element f)
    {
        var state = await FormAsync(f);
        if (state.Mode == "New") return _types.ItemsOf(f.Name) is { } items ? Conform(FormulaValue.NewRecordFromFields(), items.ToRecord()) : null;
        if (state.Record != null) return state.Record;
        return Formula(f, "Item") is { } text && await EvalAsync(f, text, false, null, rowScope: false) is RecordValue item ? item : null;
    }

    bool InForm(Element e, Element f)
    {
        for (var p = e.Parent; p != null; p = _elements.TryGetValue(p, out var parent) ? parent.Parent : null)
            if (p == f.Name) return true;
        return false;
    }

    async Task<FormulaValue?> FormPropertyAsync(Element f, string property, FormulaType type)
    {
        var state = await FormAsync(f);
        switch (property)
        {
            case "Mode":
                return await EvalAsync(null, $"FormMode.{state.Mode}", false, type);
            case "DisplayMode" when Formula(f, "DisplayMode") == null:
                return await EvalAsync(null, state.Mode == "View" ? "DisplayMode.View" : "DisplayMode.Edit", false, type);
            case "LastSubmit":
                return state.LastSubmit is { } last ? Coerce(last, type) : FormulaValue.NewBlank(type);
            case "Updates":
                return await UpdatesAsync(f) is { } updates ? Coerce(updates, type) : FormulaValue.NewBlank(type);
            case "Unsaved":
                return FormulaValue.New(_overrides.Keys.Any(k => _elements.TryGetValue(k[..k.IndexOf('.')], out var e) && InForm(e, f)));
            case "Valid":
                return FormulaValue.New(await FormValidAsync(f));
            case "Error":
                return FormulaValue.New(state.Error);
            case "ErrorKind":
                return await EvalAsync(null, $"ErrorKind.{state.ErrorKind}", false, type);
        }
        return null;
    }

    static IEnumerable<Element> Cards(Dictionary<string, Element> elements, Element f) =>
        elements.Values.Where(e => e.Parent == f.Name && Formula(e, "DataField") != null);

    // Carte invalide (doc Microsoft : Card control, Form control, Validate) : Required et valeur de son Update vide, ou valeur hors
    // des contraintes de la colonne de la source (MaxLength, MinValue, MaxValue du .msapr)
    async Task<bool> CardValidAsync(Element card)
    {
        if (card.Rules?.FirstOrDefault(r => r.Property == "Update") is not { } update) return true;
        var value = await EvalAsync(card, update.Text, false, null);
        if (value is BlankValue or StringValue { Value: "" })
            return !(Formula(card, "Required") is { } required && await EvalAsync(card, required, false, null) is BooleanValue { Value: true });
        if (await CardColumnAsync(card) is not { } column) return true;
        return value switch
        {
            StringValue s => column.MaxLength is not { } max || s.Value.Length <= max,
            NumberValue n => (column.MinValue is not { } min || n.Value >= min) && (column.MaxValue is not { } top || n.Value <= top),
            _ => true,
        };
    }

    // Colonne d'une carte : son DataField dans la source Dataverse du formulaire
    async Task<Column?> CardColumnAsync(Element card)
    {
        if (card.Parent == null || !_elements.TryGetValue(card.Parent, out var form) || Formula(form, "DataSource") is not { } source
            || Formula(card, "DataField") is not { } dataField) return null;
        var name = Text(await EvalAsync(card, dataField, false, null));
        return _model.DataSources?.FirstOrDefault(s => s.Name == FormSourceName(source) && s.Columns != null)?.Columns!
            .FirstOrDefault(c => c.Name == name || c.Logical == name);
    }

    async Task<bool> FormValidAsync(Element f)
    {
        foreach (var card in Cards(_elements, f))
            if (!await CardValidAsync(card)) return false;
        return true;
    }

    // Modifications du formulaire : DataField de chaque carte → valeur de son Update
    async Task<RecordValue?> UpdatesAsync(Element f)
    {
        var fields = new List<NamedValue>();
        foreach (var card in Cards(_elements, f))
        {
            if (Formula(card, "DataField") is not { } dataField || card.Rules?.FirstOrDefault(r => r.Property == "Update") is not { } update) continue;
            var name = Text(await EvalAsync(card, dataField, false, null));
            var value = await EvalAsync(card, update.Text, false, null);
            if (value is ErrorValue) return null;
            if (name != "") fields.Add(new NamedValue(name, value));
        }
        return FormulaValue.NewRecordFromFields(fields);
    }

    async Task<FormulaValue> FormActionAsync(string action, Element f)
    {
        var state = await FormAsync(f);
        switch (action)
        {
            case "SubmitForm":
                return await SubmitAsync(f, state);
            case "NewForm" or "EditForm" or "ViewForm":
                (state.Mode, state.Record, state.Error, state.ErrorKind) = (action[..^4], null, "", "None");
                ResetFormControls(f);
                return FormulaValue.New(true);
            default:
                (state.Mode, state.Record, state.Error, state.ErrorKind) = (await DefaultModeAsync(f), null, "", "None");
                ResetFormControls(f);
                return await RunRuleAsync(f, "OnReset");
        }
    }

    void ResetFormControls(Element f)
    {
        foreach (var e in _elements.Values.Where(e => InForm(e, f))) ResetControl(e);
    }

    // SubmitForm : formulaire invalide, rien n'est écrit (Error, ErrorKind.Validation ; la doc ne joue OnFailure que sur un échec
    // d'écriture). Sinon Patch de l'enregistrement (mode Edit) ou Collect d'un nouveau (mode New) dans DataSource, puis OnSuccess
    // (le formulaire passe en mode Edit sur l'enregistrement soumis) ou OnFailure. Mode View : sans effet
    // Nom de la source d'un formulaire (DataSource : =Taches, ='Projets pp')
    static string FormSourceName(string formula) => formula.Trim() is var t && t.StartsWith('\'') && t.EndsWith('\'') ? t[1..^1].Replace("''", "'") : formula.Trim();

    async Task<FormulaValue> SubmitAsync(Element f, FormState state)
    {
        if (state.Mode == "View") return FormulaValue.New(true);
        if (Formula(f, "DataSource") is not { } source) return Error($"{f.Name} : DataSource absent", null);
        if (!await FormValidAsync(f))
        {
            (state.Error, state.ErrorKind) = ("Valeur obligatoire absente ou hors des contraintes de la colonne", "Validation");
            SetSourceErrors(FormSourceName(source), state.Error, state.ErrorKind, await FormRecordAsync(f));
            return FormulaValue.New(true);
        }
        var updates = await UpdatesAsync(f);
        FormulaValue result;
        if (updates == null) result = Error($"{f.Name} : une carte est en erreur", null);
        else if (state.Mode == "New")
            result = await EvalAsync(f, $"Collect({source}, __updates)", true, null, FormulaValue.NewRecordFromFields(new NamedValue("__updates", updates)));
        else if (await FormRecordAsync(f) is { } current)
            result = await EvalAsync(f, $"Patch({source}, __record, __updates)", true, null,
                FormulaValue.NewRecordFromFields(new NamedValue("__record", current), new NamedValue("__updates", updates)));
        else result = Error($"{f.Name} : aucun enregistrement (Item)", null);

        if (result is TableValue added) result = Rows(added).LastOrDefault() is { } last ? last : result;
        if (result is not RecordValue submitted)
        {
            state.Error = result is ErrorValue error ? Errors(error) : "échec de l'enregistrement";
            state.ErrorKind = "Sync";
            SetSourceErrors(FormSourceName(source), state.Error, state.ErrorKind, await FormRecordAsync(f));
            return await RunRuleAsync(f, "OnFailure");
        }
        (state.Mode, state.Record, state.LastSubmit, state.Error, state.ErrorKind) = ("Edit", submitted, submitted, "", "None");
        SetSourceErrors(FormSourceName(source), null, "None", null);
        ResetFormControls(f);
        return await RunRuleAsync(f, "OnSuccess");
    }
}
