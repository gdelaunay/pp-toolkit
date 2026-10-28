// Modèle d'app reçu de validators/pa-formulas (voir ce validateur pour la construction)
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PpFx;

static class Json
{
    public static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };
}

record AppModel(
    List<Element> Elements,
    Dictionary<string, List<string>>? Enums,
    List<DataSource>? DataSources,
    Dictionary<string, List<string>>? OptionSets,
    List<string>? BooleanOptionSets);

// App, écran ou contrôle. Props : propriétés lisibles (entrées et sorties) et leur type du catalogue
// (Text, Number, Boolean, Color, Enum:<nom>, Record, Table…). Control null : type inconnu ou non décrit (composant).
record Element(
    string Name,
    string Kind,
    string? Control,
    string? Parent,
    string? Screen,
    string? ItemScope,
    string? Items,
    Dictionary<string, string>? Props,
    List<Rule>? Rules);

// Formule d'une propriété. Expected : type attendu (vide : non vérifié). Behavior : propriété d'action (OnSelect…).
record Rule(string Id, string Property, string Text, bool Behavior, string? Expected);

// Source de données : table Dataverse typée (columns) ou source opaque (connecteur, Excel…)
record DataSource(string Name, string Kind, string? LogicalName, List<Column>? Columns);

// Type : Text, Number, Boolean, DateTime, Date, Guid, Image, File, Untyped, Lookup et Relation (Targets : tables liées),
// Choice / Choices (OptionSet)
record Column(string Name, string? Display, string Type, List<string>? Targets, string? OptionSet);

record Diagnostic(string Rule, int Start, int End, string Severity, string Code, string Message);
