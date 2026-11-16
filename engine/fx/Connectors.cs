// Connecteurs d'action de l'app (Office 365 Users, connecteurs personnalisés…), d'après la description WADL que Studio
// enregistre dans le .msapr (WadlMetadata.WadlXml d'une source ServiceInfo) : opérations en fonctions Power Fx dans l'espace de
// noms du connecteur ('Utilisateursd’Office365'.MyProfileV2()), comme Studio : paramètres obligatoires en arguments, dans
// l'ordre de la WADL, optionnels dans un dernier argument record ({top: 5}) ; résultat d'après le type de la réponse, true
// sans réponse. Écriture (méthode autre que GET) : réservée aux formules d'action. Exécution : IConnectorHost (RuntimeConnectors.cs).
using System.Xml.Linq;
using Microsoft.PowerFx;
using Microsoft.PowerFx.Core.App.ErrorContainers;
using Microsoft.PowerFx.Core.Errors;
using Microsoft.PowerFx.Core.Functions;
using Microsoft.PowerFx.Core.Localization;
using Microsoft.PowerFx.Core.Types;
using Microsoft.PowerFx.Core.Utils;
using Microsoft.PowerFx.Functions;
using Microsoft.PowerFx.Syntax;
using Microsoft.PowerFx.Types;

namespace PpFx;

// Name : nom dans les formules (espace de noms des opérations). Api : nom de l'API (shared_office365users). Types : types
// nommés des paramètres et des réponses. Unsupported : opérations ignorées (corps binaire), appels non vérifiés
sealed record Connector(string Name, string Api, IReadOnlyList<Operation> Operations, IReadOnlyDictionary<string, WadlType> Types,
    IReadOnlySet<string> Unsupported);

// Response : null si l'opération ne renvoie rien. Behavior : écriture, réservée aux formules d'action
sealed record Operation(string Name, string Method, IReadOnlyList<OperationParam> Params, WadlType? Response)
{
    public bool Behavior => Method != "GET";
}

sealed record OperationParam(string Name, WadlType Type, bool Required);

// Types JSON de la WADL : scalaire (string, number, integer, boolean, dateTimeString, dateString, untypedObject, image),
// tableau, objet, type nommé (Connector.Types)
abstract record WadlType;
sealed record WadlScalar(string Kind) : WadlType;
sealed record WadlArray(WadlType Items) : WadlType;
sealed record WadlObject(IReadOnlyList<(string Name, WadlType Type)> Properties) : WadlType;
sealed record WadlRef(string Name) : WadlType;

// Lecture de la WADL : types JSON (grammars/jsonTypes), opérations (resources), paramètres fixés par l'hôte (template :
// connectionId), absents des appels
static class Wadl
{
    public static Connector Read(string name, string api, string xml)
    {
        var root = XDocument.Parse(xml).Root!;
        var types = new Dictionary<string, WadlType>(StringComparer.Ordinal);
        foreach (var t in Children(Child(Child(root, "grammars"), "jsonTypes")))
            if (Attr(t, "name") is { } typeName) types[typeName] = Type(t);

        var hidden = Descendants(Child(root, "template"), "modifyParams").Where(m => Attr(m, "attribute") == "fixed")
            .Select(m => Attr(m, "name")).OfType<string>().ToHashSet(StringComparer.Ordinal);
        var operations = new List<Operation>();
        var unsupported = new HashSet<string>(StringComparer.Ordinal);
        foreach (var resource in Children(Child(root, "resources"), "resource"))
            foreach (var method in Children(resource, "method"))
            {
                var request = Child(method, "request");
                var body = Child(request, "representation");
                if (body != null && Attr(body, "mediaType") != "application/json")
                {
                    if (Attr(method, "id") is { } id) unsupported.Add(id);
                    continue;
                }
                var parameters = Children(resource, "param").Concat(Children(request, "param")).Concat(Children(body, "param"))
                    .Where(p => Attr(p, "name") is { } n && !hidden.Contains(n))
                    .Select(p => new OperationParam(Attr(p, "name")!, ParamType(Attr(p, "type")), Attr(p, "required") == "true"))
                    .ToList();
                var response = Child(Child(method, "response"), "representation");
                WadlType? result = response == null ? null
                    : Attr(response, "dtype") == "image" ? new WadlScalar("image")
                    : Attr(response, "element") is { } element ? new WadlRef(element[(element.IndexOf(':') + 1)..])
                    : new WadlScalar("untypedObject");
                operations.Add(new Operation(Attr(method, "id")!, Attr(method, "name")!, parameters, result));
            }
        return new Connector(name, api, operations, types, unsupported);
    }

    // Type nommé de jsonTypes : object (property : type ou typeRef), array (type ou typeRef), scalaire (nom de l'élément)
    static WadlType Type(XElement e) => e.Name.LocalName switch
    {
        "object" => new WadlObject([.. Children(e, "property").Where(p => Attr(p, "name") != null).Select(p => (Attr(p, "name")!, Reference(p)))]),
        "array" => new WadlArray(Reference(e)),
        var kind => new WadlScalar(kind),
    };

    static WadlType Reference(XElement e) => Attr(e, "typeRef") is { } r ? new WadlRef(r) : new WadlScalar(Attr(e, "type") ?? "untypedObject");

    // Type d'un paramètre : xs:… (scalaire), service:… (type nommé)
    static WadlType ParamType(string? type) => type?.Split(':') switch
    {
        ["xs", "int" or "integer" or "long" or "short"] => new WadlScalar("integer"),
        ["xs", "double" or "float" or "decimal" or "number"] => new WadlScalar("number"),
        ["xs", "boolean"] => new WadlScalar("boolean"),
        ["xs", "dateTime"] => new WadlScalar("dateTimeString"),
        ["xs", "date"] => new WadlScalar("dateString"),
        ["xs", _] => new WadlScalar("string"),
        [_, var name] => new WadlRef(name),
        _ => new WadlScalar("untypedObject"),
    };

    // Éléments et attributs par nom local : la WADL mêle plusieurs espaces de noms (wadl, siena)
    static XElement? Child(XElement? e, string name) => Children(e, name).FirstOrDefault();

    static IEnumerable<XElement> Children(XElement? e, string? name = null) =>
        e?.Elements().Where(c => name == null || c.Name.LocalName == name) ?? [];

    static IEnumerable<XElement> Descendants(XElement? e, string name) => e?.Descendants().Where(c => c.Name.LocalName == name) ?? [];

    static string? Attr(XElement e, string name) => e.Attributes().FirstOrDefault(a => a.Name.LocalName == name)?.Value;
}

// Appels des connecteurs : fournis par le runtime (service du RuntimeConfig). Args : obligatoires puis, s'il est passé, le
// record des optionnels
interface IConnectorHost
{
    Task<FormulaValue> InvokeAsync(Connector connector, Operation operation, IReadOnlyList<FormulaValue> args, FormulaType returnType);
}

sealed class ConnectorFunction : BuiltinFunction, IFunctionInvoker
{
    // Types imbriqués suivis (réponses récursives : responsable d'un utilisateur…) ; au-delà, objet non typé
    const int MaxDepth = 6;

    readonly Connector _connector;
    readonly Operation _operation;
    readonly int _required;
    readonly Dictionary<string, DType> _optional;

    ConnectorFunction(Connector connector, Operation operation, DType returns, DType[] required, Dictionary<string, DType> optional)
        : base(new DPath().Append(new DName(connector.Name)), operation.Name, operation.Name, _ => operation.Name,
            operation.Behavior ? FunctionCategories.Behavior : FunctionCategories.Information, returns, 0, required.Length,
            required.Length + (optional.Count > 0 ? 1 : 0), required)
    {
        _connector = connector;
        _operation = operation;
        _required = required.Length;
        _optional = optional;
    }

    public static ConnectorFunction Create(Connector connector, Operation operation)
    {
        var required = operation.Params.Where(p => p.Required).Select(p => Type(connector, p.Type)._type).ToArray();
        var optional = operation.Params.Where(p => !p.Required).ToDictionary(p => p.Name, p => Type(connector, p.Type)._type, StringComparer.Ordinal);
        var returns = operation.Response is { } response ? Type(connector, response) : FormulaType.Boolean;
        return new ConnectorFunction(connector, operation, returns._type, required, optional);
    }

    // Type Power Fx d'un type de la WADL : tableau de scalaires en table à une colonne Value, comme Studio
    public static FormulaType Type(Connector connector, WadlType type, int depth = 0) => type switch
    {
        _ when depth > MaxDepth => FormulaType.UntypedObject,
        WadlRef r => connector.Types.TryGetValue(r.Name, out var named) ? Type(connector, named, depth) : FormulaType.UntypedObject,
        WadlScalar { Kind: "string" or "image" } => FormulaType.String,
        WadlScalar { Kind: "number" or "integer" } => FormulaType.Number,
        WadlScalar { Kind: "boolean" } => FormulaType.Boolean,
        WadlScalar { Kind: "dateTimeString" } => FormulaType.DateTime,
        WadlScalar { Kind: "dateString" } => FormulaType.Date,
        WadlArray a => Type(connector, a.Items, depth + 1) is RecordType row ? row.ToTable() : TableType.Empty().Add("Value", Type(connector, a.Items, depth + 1)),
        WadlObject o => o.Properties.Where(p => DName.IsValidDName(p.Name)).DistinctBy(p => p.Name)
            .Aggregate(RecordType.Empty(), (record, p) => record.Add(p.Name, Type(connector, p.Type, depth + 1))),
        _ => FormulaType.UntypedObject,
    };

    public override bool IsSelfContained => !_operation.Behavior;

    public override IEnumerable<TexlStrings.StringGetter[]> GetSignatures()
    {
        yield return Enumerable.Repeat<TexlStrings.StringGetter>(_ => Name, MaxArity).ToArray();
    }

    // Obligatoires : vérifiés et convertis comme pour une fonction standard ; record des optionnels : champs connus, de type accepté
    public override bool CheckTypes(CheckTypesContext context, TexlNode[] args, DType[] argTypes, IErrorContainer errors, out DType returnType, out Dictionary<TexlNode, DType> nodeToCoercedTypeMap)
    {
        var ok = base.CheckTypes(context, args[.._required], argTypes[.._required], errors, out returnType, out nodeToCoercedTypeMap);
        if (args.Length == _required) return ok;
        var options = argTypes[_required];
        if (!options.IsRecord)
        {
            errors.EnsureError(DocumentErrorSeverity.Severe, args[_required], TexlStrings.ErrNeedRecord);
            return false;
        }
        foreach (var field in options.GetNames(DPath.Root))
        {
            if (!_optional.TryGetValue(field.Name.Value, out var expected))
            {
                errors.EnsureError(DocumentErrorSeverity.Severe, args[_required], TexlStrings.ErrBadSchema_AdditionalField, args[_required].ToString(), field.Name.Value);
                ok = false;
            }
            else if (!expected.Accepts(field.Type, exact: true, useLegacyDateTimeAccepts: false, usePowerFxV1CompatibilityRules: true))
            {
                errors.EnsureError(DocumentErrorSeverity.Severe, args[_required], TexlStrings.ErrColumnTypeMismatch_ColName_ExpectedType_ActualType, field.Name.Value, expected.GetKindString(), field.Type.GetKindString());
                ok = false;
            }
        }
        return ok;
    }

    public Task<FormulaValue> InvokeAsync(FunctionInvokeInfo info, CancellationToken cancel) =>
        info.FunctionServices?.GetService(typeof(IConnectorHost)) is IConnectorHost host
            ? host.InvokeAsync(_connector, _operation, info.Args, info.ReturnType)
            : Task.FromResult<FormulaValue>(FormulaValue.NewError(new ExpressionError { Message = T($"{_connector.Name}.{Name} : pas de runtime"), Kind = ErrorKind.NotSupported }, info.ReturnType));
}
