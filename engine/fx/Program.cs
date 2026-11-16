// Vérification de formules Power Fx. Entrée (stdin) en JSON :
// - modèle d'une canvas app, produit par validators/pa-formulas (contrôles, propriétés typées, formules, sources de données, enums) ;
// - { apps: [modèle, …] } : plusieurs apps en une invocation (un seul démarrage du moteur), sortie { apps: [{diagnostics}|{error}, …] } ;
// - { formulaColumns: … } : colonnes formule de tables/*.yaml, produit par core/formula-columns.mjs ;
// - { tests: { app, properties, suites } } : tests à exécuter sur le runtime (TestRunner.cs).
// Sortie (stdout) : { diagnostics: [{ rule, start, end, severity, code, message }] } ; pour les tests : { suites: [...] }.
// Positions relatives au texte de la formule (sans le '=' initial).
using System.Text;
using System.Text.Json;
using PpFx;

Console.InputEncoding = Encoding.UTF8;
Console.OutputEncoding = Encoding.UTF8;

try
{
    using var input = JsonDocument.Parse(Console.In.ReadToEnd());
    if (input.RootElement.TryGetProperty("tests", out var tests))
    {
        var run = tests.Deserialize<TestRun>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"));
        Console.Out.Write(JsonSerializer.Serialize(new { suites = await new TestRunner(run).RunAsync() }, Json.Options));
        return 0;
    }
    if (input.RootElement.TryGetProperty("apps", out var apps))
    {
        // Une invocation pour toutes les apps ; une app en échec n'empêche pas les autres (isolation par app)
        var results = new List<object>();
        foreach (var app in apps.EnumerateArray())
        {
            try
            {
                var model = app.Deserialize<AppModel>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"));
                results.Add(new { diagnostics = new AppChecker(model).Run() });
            }
            catch (Exception e)
            {
                results.Add(new { error = e.Message });
            }
        }
        Console.Out.Write(JsonSerializer.Serialize(new { apps = results }, Json.Options));
        return 0;
    }
    var diagnostics = input.RootElement.TryGetProperty("formulaColumns", out var columns)
        ? new FormulaColumnChecker(columns.Deserialize<FormulaColumnsModel>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"))).Run()
        : new AppChecker(input.RootElement.Deserialize<AppModel>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"))).Run();
    Console.Out.Write(JsonSerializer.Serialize(new { diagnostics }, Json.Options));
    return 0;
}
catch (InvalidDataException e)
{
    // Données de test invalides : message complet, sans pile
    Console.Error.Write(e.Message);
    return 2;
}
catch (Exception e)
{
    Console.Error.WriteLine(e);
    return 1;
}
