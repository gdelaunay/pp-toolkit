// Entrées et sorties de l'hôte JSON (Program.cs). Le modèle d'app n'existe plus ici : Pp.Canvas charge l'app
// depuis son dossier (AppLoader) et les règles de position viennent de l'hôte Node (AppChecker, RuleRef).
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

// Offsets relatifs au texte de la formule (sans le '=' initial) ; rule : id opaque de l'hôte Node
record Diagnostic(string Rule, int Start, int End, string Severity, string Code, string Message);

// Colonnes formule Dataverse (tables/*.yaml), construit par core/formula-columns.mjs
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
