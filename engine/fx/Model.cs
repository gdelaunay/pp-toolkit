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
    List<string>? BooleanOptionSets,
    bool PowerFxV1 = false,
    List<string>? Screens = null,
    List<ConnectorSource>? Connectors = null,
    List<ConnectorFile>? ConnectorFiles = null);

// Connecteur d'action de l'app (source ServiceInfo du .msapr) : nom dans les formules, API (shared_office365users), WADL
record ConnectorSource(string Name, string Api, string Wadl);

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
    List<Rule>? Rules,
    Dictionary<string, ComponentFunction?>? Functions,
    Dictionary<string, string>? Defaults = null,
    string? Component = null,
    string? OuterScope = null);

// Defaults : formules par défaut du catalogue des propriétés sans formule (runtime seulement ; instance de composant : Default
// des entrées et des fonctions de l'instance). Component : définition d'une instance de composant. OuterScope : galerie
// imbriquée, portée de ses Items (galerie ou formulaire qui l'englobe).
// Screens : ordre des écrans (_EditorState), le premier est l'écran de départ à défaut de App.StartScreen.

// Fonction d'un composant (Comp.Fn(x)) : type de retour et paramètres, tous obligatoires. Behavior : action ou événement
// (appel réservé aux propriétés d'action). Scope : appelable sur la définition (definition), les instances (instance) ou les deux (all).
record ComponentFunction(string Returns, List<Parameter> Params, bool Behavior = false, string Scope = "all");
record Parameter(string Name, string Type);

// Formule d'une propriété. Expected : type attendu (vide : non vérifié). Behavior : propriété d'action (OnSelect…).
// Params : paramètres en portée (corps d'une fonction de composant).
record Rule(string Id, string Property, string Text, bool Behavior, string? Expected, Dictionary<string, string>? Params = null);

// Source de données : table Dataverse typée (columns) ou source opaque (connecteur, Excel…). PrimaryKey : nom logique de la clé
record DataSource(string Name, string Kind, string? LogicalName, List<Column>? Columns, string? PrimaryKey = null);

// Type : Text, Number, Boolean, DateTime, Date, Guid, Image, File, Untyped, Lookup et Relation (Targets : tables liées),
// Choice / Choices (OptionSet)
// Logical : nom logique d'un lookup (Name : sa propriété de navigation). Required, MaxLength, MinValue, MaxValue : DataSourceInfo.
// Default : valeur par défaut (Defaults) ; booléen, ou libellé d'un choix
record Column(string Name, string? Display, string Type, List<string>? Targets, string? OptionSet, string? Logical = null,
    bool? Required = null, double? MaxLength = null, double? MinValue = null, double? MaxValue = null, JsonElement? Default = null);

// File, Line : erreur d'un fichier de l'app hors formule (tests/connectors), Rule vide
record Diagnostic(string Rule, int Start, int End, string Severity, string Code, string Message, string? File = null, int? Line = null);

// Tests à exécuter (runtime) : propriétés globales de _app.yaml, suites de tests/*.yaml, données de tests/data
// (core/canvas-test-data.mjs : lignes par source, choix en libellé, lookup en GUID de la ligne visée), réglages de
// tests/_runtime.yaml (User(), Param())
record TestRun(AppModel App, Dictionary<string, string>? Properties, List<TestSuite> Suites,
    Dictionary<string, List<Dictionary<string, JsonElement>>>? Data = null,
    Dictionary<string, string>? User = null, Dictionary<string, string>? Params = null);
record TestSuite(string Id, string Name, string? Description, List<TestCase> Cases);
record TestCase(string Id, string Name, string? Description, List<TestStep> Steps);
record TestStep(string? Description, string Formula);
