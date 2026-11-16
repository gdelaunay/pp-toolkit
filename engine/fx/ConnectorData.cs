// Réponses simulées des connecteurs : tests/connectors/*.yaml, un fichier par connecteur (lu par validators/pa-formulas/model.mjs),
// vérifiées d'après la WADL de l'app (opérations, paramètres, types des réponses). Appel d'une opération : premier cas dont
// Args correspond aux arguments passés.
//
//   Connector: Utilisateursd’Office365   # nom dans l'app, ou de l'API (office365users) ; défaut : nom du fichier
//   Operations:
//     MyProfileV2:                       # un cas, ou une liste de cas
//       Response: { displayName: Alice }
//     UserProfileV2:
//       - Args: { id: bob@contoso.com }  # paramètres obligatoires ou optionnels ; sans Args : tout appel
//         Response: { displayName: Bob }
//       - Error: Utilisateur introuvable # appel refusé : erreur de la formule
using System.Globalization;
using System.Text.Json.Nodes;
using Microsoft.PowerFx.Types;
using YamlDotNet.Core;
using YamlDotNet.RepresentationModel;

namespace PpFx;

// Fichier de tests/connectors : chemin relatif à l'app, texte
record ConnectorFile(string File, string Text);

// Erreur d'un fichier de réponses simulées, ligne 1-based
record ConnectorDataError(string File, int Line, string Message)
{
    public override string ToString() => $"{File}:{Line} : {Message}";
}

// Réponse simulée d'une opération : appel dont les arguments contiennent Args (tous si null), réponse ou erreur
sealed record ConnectorCase(IReadOnlyDictionary<string, JsonNode?>? Args, JsonNode? Response, string? Error);

static class ConnectorData
{
    // Cas par connecteur (Connector.Name) puis opération ; erreurs de tous les fichiers
    public static Dictionary<string, Dictionary<string, List<ConnectorCase>>> Load(IEnumerable<ConnectorFile> files,
        IReadOnlyList<Connector> connectors, List<ConnectorDataError> errors)
    {
        var result = new Dictionary<string, Dictionary<string, List<ConnectorCase>>>(StringComparer.Ordinal);
        foreach (var (file, text) in files)
        {
            void Error(YamlNode? node, string message) => errors.Add(new(file, node == null ? 1 : (int)node.Start.Line, message));
            YamlMappingNode root;
            try
            {
                var yaml = new YamlStream();
                yaml.Load(new StringReader(text));
                if (yaml.Documents.FirstOrDefault()?.RootNode is not YamlMappingNode map)
                {
                    Error(null, T($"clés Connector et Operations attendues"));
                    continue;
                }
                root = map;
            }
            catch (YamlException e)
            {
                errors.Add(new(file, (int)e.Start.Line, e.Message));
                continue;
            }
            foreach (var key in root.Children.Keys.Where(k => Text(k) is not ("Connector" or "Operations")))
                Error(key, T($"clé inconnue {Text(key)} (Connector, Operations)"));
            var nameNode = Child(root, "Connector");
            var name = nameNode is YamlScalarNode c ? c.Value! : Path.GetFileNameWithoutExtension(file);
            var connector = connectors.FirstOrDefault(x => new[] { x.Name, x.Api, x.Api.Replace("shared_", "") }.Any(n => string.Equals(n, name, StringComparison.OrdinalIgnoreCase)));
            if (connector == null)
            {
                Error(nameNode, T($"connecteur {name} absent de l'app (connecteurs : {(connectors.Count > 0 ? string.Join(", ", connectors.Select(x => x.Name)) : T($"aucun"))})"));
                continue;
            }
            var operations = result.TryGetValue(connector.Name, out var existing) ? existing : result[connector.Name] = new(StringComparer.Ordinal);
            foreach (var (key, value) in Entries(Child(root, "Operations")))
            {
                if (connector.Operations.FirstOrDefault(o => o.Name == Text(key)) is not { } operation)
                {
                    Error(key, T($"{Text(key)} : opération inconnue de {connector.Name}"));
                    continue;
                }
                var cases = value is YamlSequenceNode list ? list.Children : [value];
                operations[operation.Name] = [.. cases.Select(node => Case(connector, operation, node, (n, m) => Error(n, $"{operation.Name} : {m}")))];
            }
        }
        return result;
    }

    static ConnectorCase Case(Connector connector, Operation operation, YamlNode node, Action<YamlNode, string> error)
    {
        if (node is not YamlMappingNode map)
        {
            error(node, T($"Args, Response ou Error attendus"));
            return new ConnectorCase(null, null, null);
        }
        foreach (var key in map.Children.Keys.Where(k => Text(k) is not ("Args" or "Response" or "Error")))
            error(key, T($"clé inconnue {Text(key)} (Args, Response, Error)"));
        Dictionary<string, JsonNode?>? args = null;
        if (Child(map, "Args") is { } argsNode)
        {
            args = new Dictionary<string, JsonNode?>(StringComparer.Ordinal);
            foreach (var (key, value) in Entries(argsNode))
            {
                if (operation.Params.FirstOrDefault(p => p.Name == Text(key)) is { } param)
                    args[param.Name] = Json(value, ConnectorFunction.Type(connector, param.Type), $"Args.{param.Name}", error);
                else
                    error(key, $"Args : paramètre {Text(key)} inconnu ({string.Join(", ", operation.Params.Select(p => p.Name))})");
            }
        }
        JsonNode? response = null;
        if (Child(map, "Response") is { } responseNode)
        {
            if (operation.Response == null) error(responseNode, T($"Response : l'opération ne renvoie rien"));
            else response = Json(responseNode, ConnectorFunction.Type(connector, operation.Response), "Response", error);
        }
        var message = Child(map, "Error") is YamlScalarNode e ? e.Value : null;
        return new ConnectorCase(args, response, message);
    }

    // YAML → JSON du type attendu (texte, nombre, booléen, date, record, table) ; objet non typé : valeurs simples devinées
    static JsonNode? Json(YamlNode node, FormulaType type, string where, Action<YamlNode, string> error)
    {
        JsonNode? Fail(string expected)
        {
            error(node, $"{where} : {expected}");
            return null;
        }
        if (node is YamlScalarNode { Style: ScalarStyle.Plain, Value: null or "" or "~" or "null" }) return null;
        switch (type)
        {
            case RecordType record when node is YamlMappingNode map:
                var o = new JsonObject();
                foreach (var (key, value) in map.Children)
                {
                    if (record.FieldNames.Contains(Text(key))) o[Text(key)] = Json(value, record.GetFieldType(Text(key)), $"{where}.{Text(key)}", error);
                    else error(key, $"{where} : champ {Text(key)} inconnu");
                }
                return o;
            case RecordType:
                return Fail(T($"record attendu"));
            case TableType table when node is YamlSequenceNode list:
                var row = table.ToRecord();
                var scalar = row.FieldNames.SequenceEqual(["Value"]);
                return new JsonArray([.. list.Children.Select((item, i) => Json(item, scalar ? row.GetFieldType("Value") : row, $"{where}[{i}]", error))]);
            case TableType:
                return Fail(T($"liste attendue"));
        }
        if (type == FormulaType.UntypedObject) return Untyped(node);
        if (node is not YamlScalarNode { Value: { } text }) return Fail(T($"valeur simple attendue"));
        if (type == FormulaType.String) return text;
        if (type == FormulaType.Number)
            return double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) ? n : Fail(T($"nombre attendu"));
        if (type == FormulaType.Boolean) return bool.TryParse(text, out var b) ? b : Fail(T($"booléen attendu (true, false)"));
        if (type == FormulaType.DateTime || type == FormulaType.Date)
            return DateTime.TryParse(text, CultureInfo.InvariantCulture, DateTimeStyles.None, out _) ? text : Fail(T($"date attendue (2026-11-05, 2026-11-05T10:00:00Z)"));
        return Fail($"{type._type.GetKindString()} attendu");
    }

    static JsonNode? Untyped(YamlNode node) => node switch
    {
        YamlMappingNode map => new JsonObject(map.Children.Select(c => KeyValuePair.Create(Text(c.Key), Untyped(c.Value)))),
        YamlSequenceNode list => new JsonArray([.. list.Children.Select(Untyped)]),
        YamlScalarNode { Style: not ScalarStyle.Plain, Value: var text } => text,
        YamlScalarNode { Value: var text } when double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) => n,
        YamlScalarNode { Value: var text } when bool.TryParse(text, out var b) => b,
        YamlScalarNode { Value: var text } => text,
        _ => null,
    };

    static IEnumerable<KeyValuePair<YamlNode, YamlNode>> Entries(YamlNode? node) => (node as YamlMappingNode)?.Children ?? Enumerable.Empty<KeyValuePair<YamlNode, YamlNode>>();

    static YamlNode? Child(YamlMappingNode map, string key) => map.Children.FirstOrDefault(c => Text(c.Key) == key).Value;

    static string Text(YamlNode node) => (node as YamlScalarNode)?.Value ?? "";
}
