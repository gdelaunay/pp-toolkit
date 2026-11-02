// Tables Dataverse du runtime : lignes des données de test (tests/data, core/canvas-test-data.mjs) typées d'après la table de
// Types.DataSources (choix, lookups, relations 1-N), rechargées à chaque Reset. Ligne retrouvée par sa clé primaire (Patch, Remove,
// formulaires), clé générée à l'ajout.
using System.Globalization;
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
        return new KeyedTable(record, rows.Select(row => Row(source!, row, record)), source?.PrimaryKey);
    }

    DataSource? SourceOf(string logicalName) =>
        _model.DataSources?.FirstOrDefault(s => s.Columns != null && string.Equals(s.LogicalName, logicalName, StringComparison.OrdinalIgnoreCase));

    // Lookups et relations : lignes liées construites au type du champ, dont la profondeur est bornée (Types.LinkDepth)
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
                || !_data.TryGetValue(target.Name, out var targetRows) || Text(row, source.PrimaryKey) is not { } key)
                return Empty();
            var lookups = target.Columns!.Where(c => c.Type == "Lookup" && c.Targets is [var x]
                && string.Equals(x, source.LogicalName, StringComparison.OrdinalIgnoreCase)).Select(c => c.Name).ToList();
            return FormulaValue.NewTable(related.ToRecord(), targetRows
                .Where(r => lookups.Any(l => string.Equals(Text(r, l), key, StringComparison.OrdinalIgnoreCase)))
                .Select(r => Row(target, r, related.ToRecord())));
        }
        if (column == null || !row.TryGetValue(name, out var json) || json.ValueKind == JsonValueKind.Null) return Empty();
        switch (column.Type)
        {
            case "Lookup" when type is RecordType linked && column.Targets is [var t] && SourceOf(t) is { } target
                && _data.TryGetValue(target.Name, out var targetRows):
                var found = targetRows.FirstOrDefault(r => string.Equals(Text(r, target.PrimaryKey), json.GetString(), StringComparison.OrdinalIgnoreCase));
                return found == null ? Empty() : Row(target, found, linked);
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

    static string? Text(Dictionary<string, JsonElement> row, string? name) =>
        name != null && row.TryGetValue(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    // Table en mémoire dont une ligne est retrouvée par sa clé primaire (Patch, Remove, formulaires), sinon par ses champs de
    // valeur simple : la comparaison du moteur, champ à champ, refuse les colonnes Dataverse (image, fichier, relations…)
    sealed class KeyedTable(RecordType type, IEnumerable<RecordValue> rows, string? key)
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

        public override Task<RecordValue> FindAsync(RecordValue baseRecord, CancellationToken cancel, bool mutationCopy)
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
                    return Task.FromResult(DValue<BooleanValue>.Of(FormulaValue.NewError(new ExpressionError { Kind = ErrorKind.NotFound, Message = "Remove : ligne introuvable" })));
                _sourceMutableIndex.RemoveAt(index);
            }
            return Task.FromResult(DValue<BooleanValue>.Of(FormulaValue.New(true)));
        }

        // Copie faite par le moteur avant une modification : reste une KeyedTable
        public override bool TryShallowCopy(out FormulaValue copy)
        {
            copy = new KeyedTable(Type.ToRecord(), _sourceMutableIndex.Where(r => r.IsValue).Select(r => r.Value), key);
            return true;
        }

        // Clé générée à l'ajout (Collect, SubmitForm en création), comme Dataverse
        public override Task<DValue<RecordValue>> AppendAsync(RecordValue record, CancellationToken cancel)
        {
            if (Key is { } k && (!record.Type.FieldNames.Contains(k) || record.GetField(k) is BlankValue))
                record = FormulaValue.NewRecordFromFields(record.Fields.Where(f => f.Name != k).Append(new NamedValue(k, FormulaValue.New(Guid.NewGuid()))));
            return base.AppendAsync(record, cancel);
        }
    }
}
