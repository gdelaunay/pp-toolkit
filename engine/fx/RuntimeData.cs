// Tables Dataverse du runtime : lignes des données de test (tests/data, core/canvas-test-data.mjs) typées d'après la table de
// Types.DataSources (choix, lookups, relations 1-N), rechargées à chaque Reset. Lookups et relations lus dans l'état courant de la
// table liée (un Patch de la ligne visée s'y voit). Ligne retrouvée par sa clé primaire (Patch, Remove, formulaires), clé générée
// à l'ajout. Texte plus long que la longueur maximale de la colonne rejeté à l'écriture.
using System.Globalization;
using System.Runtime.CompilerServices;
using System.Text.Json;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Core.IR;
using Microsoft.PowerFx.Types;

namespace PpFx;

sealed partial class Runtime
{
    readonly Dictionary<string, List<Dictionary<string, JsonElement>>> _data;

    TableValue DataTable(string name, TableType type)
    {
        var source = _model.DataSources?.FirstOrDefault(s => s.Name == name && s.Columns != null);
        var rows = source != null && _data.TryGetValue(name, out var r) ? r : [];
        var record = type.ToRecord();
        return new KeyedTable(record, rows.Select(row => Row(source!, row, record)), source?.PrimaryKey, changes => Reject(source, changes),
            id => T($"Erreur réseau lors de l'utilisation de la fonction Remove : L'enregistrement spécifié est introuvable.")
                + (source?.LogicalName is { } entity && id is { } g ? T($" Réponse du serveur : [{name}] Entity '{entity}' With Id = {g} Does Not Exist") : ""));
    }

    // Defaults(T) : record de la forme de T, valeurs par défaut des colonnes d'après le .msapr, vide sinon (clé générée à l'ajout)
    RecordValue Defaults(FormulaValue table, RecordType type)
    {
        var source = _model.DataSources?.FirstOrDefault(s => s.Name == SourceName(table) && s.Columns != null);
        var row = source?.Columns!.Where(c => c.Default is { } d).ToDictionary(c => c.Name, c => c.Default!.Value) ?? [];
        return source == null
            ? FormulaValue.NewRecordFromFields(type, type.FieldNames.Select(n => new NamedValue(n, EmptyOf(type.GetFieldType(n)))))
            : Row(source, row, type);
    }

    // Colonne de chaque écriture rejetée (Errors : Column), attachée à son erreur et relevée par __Track
    readonly ConditionalWeakTable<ExpressionError, string> _rejectedColumns = new();

    // Écriture rejetée comme par Dataverse : texte plus long que la longueur maximale de la colonne (ErrorKind.ConstraintViolated,
    // Column renseignée, vérifié dans Power Apps)
    ErrorValue? Reject(DataSource? source, RecordValue changes)
    {
        foreach (var column in source?.Columns ?? [])
            if (column.MaxLength is { } max && changes.Type.FieldNames.Contains(column.Name)
                && changes.GetField(column.Name) is StringValue text && text.Value.Length > max)
            {
                var error = new ExpressionError
                {
                    Kind = ErrorKind.ConstraintViolated,
                    Message = $"{column.Display ?? column.Name} : {text.Value.Length} caractères, {max} au maximum",
                };
                _rejectedColumns.AddOrUpdate(error, column.Name);
                return FormulaValue.NewError(error);
            }
        return null;
    }

    DataSource? SourceOf(string logicalName) =>
        _model.DataSources?.FirstOrDefault(s => s.Columns != null && string.Equals(s.LogicalName, logicalName, StringComparison.OrdinalIgnoreCase));

    // Lookups et relations : lignes liées lues au type du champ, dont la profondeur est bornée (Types.LinkDepth)
    RecordValue Row(DataSource source, Dictionary<string, JsonElement> row, RecordType type) =>
        FormulaValue.NewRecordFromFields(type, type.FieldNames.Select(n => new NamedValue(n, Field(source, row, n, type.GetFieldType(n)))));

    FormulaValue Field(DataSource source, Dictionary<string, JsonElement> row, string name, FormulaType type)
    {
        var column = source.Columns!.FirstOrDefault(c => c.Name == name);
        FormulaValue Empty() => type is TableType t ? FormulaValue.NewTable(t.ToRecord()) : FormulaValue.NewBlank(type);

        // Relation 1-N : lignes de la table liée dont un lookup vise cette ligne
        if (column?.Type == "Relation")
        {
            if (type is not TableType related || column.Targets is not [var t] || SourceOf(t) is not { } target
                || !Guid.TryParse(Text(row, source.PrimaryKey), out var key))
                return Empty();
            return new RelatedTable(this, source, target, key, related.ToRecord());
        }
        if (column == null || !row.TryGetValue(name, out var json) || json.ValueKind == JsonValueKind.Null) return Empty();
        switch (column.Type)
        {
            case "Lookup" when type is RecordType linked && column.Targets is [var t] && SourceOf(t) is { PrimaryKey: not null } target
                && Guid.TryParse(json.GetString(), out var id):
                return new LinkedRecord(this, target, id, linked);
            case "Choice" when type is OptionSetValueType os && os.TryGetValue(json.GetString()!, out var option):
                return option;
            case "Choices" when type is TableType choices && choices.ToRecord().GetFieldType("Value") is OptionSetValueType os:
                return FormulaValue.NewTable(choices.ToRecord(), json.EnumerateArray()
                    .Select(v => os.TryGetValue(v.GetString()!, out var o) ? o : null).OfType<OptionSetValue>()
                    .Select(o => FormulaValue.NewRecordFromFields(choices.ToRecord(), new NamedValue("Value", o))));
            case "Text":
                return FormulaValue.New(json.GetString()!);
            case "Number":
                return FormulaValue.New(json.GetDouble());
            case "Boolean":
                return FormulaValue.New(json.GetBoolean());
            case "Guid":
                return FormulaValue.New(Guid.Parse(json.GetString()!));
            case "Date":
                return FormulaValue.NewDateOnly(DateTime.Parse(json.GetString()!, CultureInfo.InvariantCulture).Date);
            case "DateTime":
                return FormulaValue.New(DateTime.Parse(json.GetString()!, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal));
        }
        return Empty();
    }

    // Ligne actuelle d'une table, par sa clé
    IEnumerable<RecordValue> CurrentRows(DataSource table) =>
        _globals.TryLookupSlot(table.Name, out var slot) && _globalValues.Get(slot) is TableValue t ? t.Rows.Where(r => r.IsValue).Select(r => r.Value) : [];

    static bool HasKey(RecordValue row, string? key, Guid id) =>
        key != null && row.Type.FieldNames.Contains(key) && row.GetField(key) is GuidValue g && g.Value == id;

    static FormulaValue EmptyOf(FormulaType type) => type is TableType t ? FormulaValue.NewTable(t.ToRecord()) : FormulaValue.NewBlank(type);

    // Lookup : ligne visée lue à chaque accès ; sa clé seule si la ligne a été supprimée
    sealed class LinkedRecord(Runtime runtime, DataSource target, Guid id, RecordType type) : RecordValue(type)
    {
        protected override bool TryGetField(FormulaType fieldType, string fieldName, out FormulaValue result)
        {
            var row = fieldName == target.PrimaryKey ? null : runtime.CurrentRows(target).FirstOrDefault(r => HasKey(r, target.PrimaryKey, id));
            result = fieldName == target.PrimaryKey ? FormulaValue.New(id)
                : row != null && row.Type.FieldNames.Contains(fieldName) ? Lazy(row.GetField(fieldName), fieldType) : EmptyOf(fieldType);
            return true;
        }

        public override object ToObject() => id;
    }

    // Valeur liée ramenée au type demandé à la lecture de chaque champ : une conversion immédiate suivrait sans fin les lookups et
    // les relations (projet → tâches → projet…), la profondeur ne décroît qu'au fil des lectures
    static FormulaValue Lazy(FormulaValue value, FormulaType type) => (value, type) switch
    {
        _ when value.Type == type => value,
        (RecordValue r, RecordType rt) => new RecordView(r, rt),
        (RelatedTable t, TableType tt) => t.As(tt.ToRecord()),
        _ => Coerce(value, type),
    };

    sealed class RecordView(RecordValue inner, RecordType type) : RecordValue(type)
    {
        protected override bool TryGetField(FormulaType fieldType, string fieldName, out FormulaValue result)
        {
            result = inner.Type.FieldNames.Contains(fieldName) ? Lazy(inner.GetField(fieldName), fieldType) : EmptyOf(fieldType);
            return true;
        }

        // Comparaison (Same) : celle de la ligne d'origine ; parcourir les champs suivrait les relations sans fin
        public override object ToObject() => inner.ToObject();
    }

    // Relation 1-N : lignes actuelles de la table liée dont un lookup vise la ligne
    sealed class RelatedTable(Runtime runtime, DataSource source, DataSource target, Guid id, RecordType type) : TableValue(type)
    {
        readonly List<string> _lookups = target.Columns!.Where(c => c.Type == "Lookup" && c.Targets is [var x]
            && string.Equals(x, source.LogicalName, StringComparison.OrdinalIgnoreCase)).Select(c => c.Name).ToList();

        public override IEnumerable<DValue<RecordValue>> Rows => runtime.CurrentRows(target)
            .Where(r => _lookups.Any(l => r.Type.FieldNames.Contains(l) && r.GetField(l) is RecordValue linked && HasKey(linked, source.PrimaryKey, id)))
            .Select(r => DValue<RecordValue>.Of(r.Type == Type.ToRecord() ? r : new RecordView(r, Type.ToRecord())))
            .ToList();

        public RelatedTable As(RecordType type) => new(runtime, source, target, id, type);
    }

    static string? Text(Dictionary<string, JsonElement> row, string? name) =>
        name != null && row.TryGetValue(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    // Table en mémoire dont une ligne est retrouvée par sa clé primaire (Patch, Remove, formulaires), sinon par ses champs de
    // valeur simple : la comparaison du moteur, champ à champ, refuse les colonnes Dataverse (image, fichier, relations…)
    sealed class KeyedTable(RecordType type, IEnumerable<RecordValue> rows, string? key, Func<RecordValue, ErrorValue?> reject, Func<Guid?, string> notFound)
        : InMemoryTableValue(IRContext.NotInSource(type.ToTable()), rows.Select(DValue<RecordValue>.Of))
    {
        string? Key => key != null && Type.ToRecord().FieldNames.Contains(key) ? key : null;

        int IndexOf(RecordValue record)
        {
            var rows = _sourceMutableIndex;
            if (Key is { } k && record.Type.FieldNames.Contains(k) && record.GetField(k) is GuidValue id)
                return Enumerable.Range(0, rows.Count).FirstOrDefault(i => rows[i].IsValue && rows[i].Value.GetField(k) is GuidValue g && g.Value == id.Value, -1);
            var simple = record.Fields.Where(f => f.Value is PrimitiveValue<string> or NumberValue or BooleanValue or DateValue or DateTimeValue or GuidValue or OptionSetValue).ToList();
            return Enumerable.Range(0, rows.Count).FirstOrDefault(i => rows[i].IsValue
                && simple.All(f => rows[i].Value.Type.FieldNames.Contains(f.Name) && Equals(rows[i].Value.GetField(f.Name).ToObject(), f.Value.ToObject())), -1);
        }

        protected override Task<RecordValue> FindAsync(RecordValue baseRecord, CancellationToken cancel, bool mutationCopy)
        {
            var index = IndexOf(baseRecord);
            if (index < 0) return Task.FromResult<RecordValue>(null!);
            var row = _sourceMutableIndex[index].Value;
            if (mutationCopy && row.TryShallowCopy(out var copy))
            {
                _sourceMutableIndex[index] = DValue<RecordValue>.Of((RecordValue)copy);
                row = (RecordValue)copy;
            }
            return Task.FromResult(row);
        }

        public override Task<DValue<BooleanValue>> RemoveAsync(IEnumerable<FormulaValue> recordsToRemove, bool all, CancellationToken cancel)
        {
            foreach (var record in recordsToRemove.OfType<RecordValue>())
            {
                var index = IndexOf(record);
                if (index < 0)
                    return Task.FromResult(DValue<BooleanValue>.Of(FormulaValue.NewError(new ExpressionError
                    {
                        Kind = ErrorKind.NotFound,
                        Message = notFound(Key is { } k && record.Type.FieldNames.Contains(k) && record.GetField(k) is GuidValue id ? id.Value : null),
                    })));
                _sourceMutableIndex.RemoveAt(index);
            }
            return Task.FromResult(DValue<BooleanValue>.Of(FormulaValue.New(true)));
        }

        // Copie faite par le moteur avant une modification : reste une KeyedTable
        public override bool TryShallowCopy(out FormulaValue copy)
        {
            copy = new KeyedTable(Type.ToRecord(), _sourceMutableIndex.Where(r => r.IsValue).Select(r => r.Value), key, reject, notFound);
            return true;
        }

        // Enregistrement de base sans clé (Patch(T, Defaults(T), …)) ou ligne introuvable (supprimée, clé inventée) : ajout de la
        // ligne, avec la clé de l'enregistrement s'il en a une ; Dataverse fait un upsert, sans erreur (vérifié dans Power Apps)
        protected override Task<DValue<RecordValue>> PatchCoreAsync(RecordValue baseRecord, RecordValue changeRecord, CancellationToken cancel)
        {
            if (reject(changeRecord) is { } rejected) return Task.FromResult(DValue<RecordValue>.Of(rejected));
            if (Key is { } k && baseRecord.Type.FieldNames.Contains(k) && baseRecord.GetField(k) is BlankValue || IndexOf(baseRecord) < 0)
            {
                var record = Type.ToRecord();
                return AppendAsync(FormulaValue.NewRecordFromFields(record, record.FieldNames.Select(n => new NamedValue(n,
                    changeRecord.Type.FieldNames.Contains(n) ? changeRecord.GetField(n)
                    : baseRecord.Type.FieldNames.Contains(n) ? baseRecord.GetField(n) : FormulaValue.NewBlank(record.GetFieldType(n))))), cancel);
            }
            return base.PatchCoreAsync(baseRecord, changeRecord, cancel);
        }

        // Clé générée à l'ajout (Collect, SubmitForm en création), comme Dataverse
        public override Task<DValue<RecordValue>> AppendAsync(RecordValue record, CancellationToken cancel)
        {
            if (reject(record) is { } rejected) return Task.FromResult(DValue<RecordValue>.Of(rejected));
            if (Key is { } k && (!record.Type.FieldNames.Contains(k) || record.GetField(k) is BlankValue))
                record = FormulaValue.NewRecordFromFields(record.Fields.Where(f => f.Name != k).Append(new NamedValue(k, FormulaValue.New(Guid.NewGuid()))));
            return base.AppendAsync(record, cancel);
        }
    }
}
