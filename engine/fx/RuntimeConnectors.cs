// Appels des connecteurs (ConnectorFunction) : arguments convertis en JSON, réponse simulée (ConnectorData) convertie d'après
// le type de l'opération : champs absents vides, champs en trop ignorés. Appel sans cas, ou cas Error : erreur
// ErrorKind.Network avec son message.
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Functions;
using Microsoft.PowerFx.Types;

namespace PpFx;

sealed partial class Runtime : IConnectorHost
{
    readonly Dictionary<string, Dictionary<string, List<ConnectorCase>>> _connectorCases;

    public Task<FormulaValue> InvokeAsync(Connector connector, Operation operation, IReadOnlyList<FormulaValue> args, FormulaType returnType)
    {
        var named = new Dictionary<string, JsonNode?>(StringComparer.Ordinal);
        var required = operation.Params.Where(p => p.Required).ToList();
        for (var i = 0; i < required.Count; i++) named[required[i].Name] = Json(args[i]);
        if (args.Count > required.Count && args[^1] is RecordValue options)
            foreach (var field in options.Fields.Where(f => f.Value is not BlankValue)) named[field.Name] = Json(field.Value);

        var match = _connectorCases.GetValueOrDefault(connector.Name)?.GetValueOrDefault(operation.Name)?.FirstOrDefault(c =>
            c.Args == null || c.Args.All(a => JsonNode.DeepEquals(a.Value, named.GetValueOrDefault(a.Key))));
        var error = match == null ? T($"{connector.Name}.{operation.Name} : appel non simulé ({Describe(named)}), à déclarer dans tests/connectors")
            : match.Error;
        if (error != null) return Task.FromResult<FormulaValue>(FormulaValue.NewError(new ExpressionError { Kind = ErrorKind.Network, Message = error }, returnType));
        if (operation.Response == null) return Task.FromResult<FormulaValue>(FormulaValue.New(true));
        try { return Task.FromResult(Value(match!.Response?.DeepClone(), returnType)); }
        catch (JsonException e)
        {
            return Task.FromResult<FormulaValue>(FormulaValue.NewError(new ExpressionError { Kind = ErrorKind.InvalidJSON, Message = T($"{connector.Name}.{operation.Name} : réponse invalide ({e.Message})") }, returnType));
        }
    }

    static string Describe(IReadOnlyDictionary<string, JsonNode?> args) =>
        args.Count == 0 ? T($"sans argument") : string.Join(", ", args.Select(a => $"{a.Key}: {a.Value?.ToJsonString() ?? T($"vide")}"));

    // Valeur Power Fx → JSON : table à une colonne Value en tableau de scalaires, date en ISO 8601
    static JsonNode? Json(FormulaValue value) => value switch
    {
        BlankValue => null,
        StringValue s => s.Value,
        NumberValue n => n.Value,
        DecimalValue d => d.Value,
        BooleanValue b => b.Value,
        DateValue d => d.GetConvertedValue(null).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        DateTimeValue d => d.GetConvertedValue(null).ToUniversalTime().ToString("o", CultureInfo.InvariantCulture),
        GuidValue g => g.Value.ToString(),
        OptionSetValue o => o.Option,
        RecordValue r => new JsonObject(r.Fields.Where(f => f.Value is not BlankValue).Select(f => KeyValuePair.Create(f.Name, Json(f.Value)))),
        TableValue t => new JsonArray([.. t.Rows.Select(row => row.Value is RecordValue { Type.FieldNames: var names } r && names.Count() == 1 && names.First() == "Value"
            ? Json(r.GetField("Value")) : Json(row.ToFormulaValue()))]),
        _ => JsonValue.Create(value.ToObject()?.ToString()),
    };

    // JSON → valeur du type attendu ; JsonException si le JSON ne correspond pas
    static FormulaValue Value(JsonNode? json, FormulaType type) => (type, json) switch
    {
        (_, null) => FormulaValue.NewBlank(type),
        (RecordType record, JsonObject o) => FormulaValue.NewRecordFromFields(record,
            record.FieldNames.Select(name => new NamedValue(name, Value(o[name], record.GetFieldType(name))))),
        (TableType table, JsonArray a) => FormulaValue.NewTable(table.ToRecord(), a.Select(item => (RecordValue)(item is JsonObject
            ? Value(item, table.ToRecord())
            : FormulaValue.NewRecordFromFields(table.ToRecord(), new NamedValue("Value", Value(item, table.ToRecord().GetFieldType("Value"))))))),
        (_, JsonValue v) when type == FormulaType.String && v.TryGetValue<string>(out var s) => FormulaValue.New(s),
        (_, JsonValue v) when type == FormulaType.Number && v.TryGetValue<double>(out var n) => FormulaValue.New(n),
        (_, JsonValue v) when type == FormulaType.Boolean && v.TryGetValue<bool>(out var b) => FormulaValue.New(b),
        (_, JsonValue v) when type == FormulaType.DateTime && v.TryGetValue<string>(out var s)
            && DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var d) =>
            FormulaValue.New(DateTime.SpecifyKind(d, DateTimeKind.Utc).ToLocalTime()),
        (_, JsonValue v) when type == FormulaType.Date && v.TryGetValue<string>(out var s)
            && DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) => FormulaValue.NewDateOnly(d.Date),
        _ when type == FormulaType.UntypedObject => FormulaValue.New(new JsonUntypedObject(JsonDocument.Parse(json.ToJsonString()).RootElement)),
        _ => throw new JsonException($"{type._type.GetKindString()} attendu : {json.ToJsonString()}"),
    };
}
