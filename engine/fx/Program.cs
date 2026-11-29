// Hôte JSON du moteur : entrée stdin, sortie stdout (engine/fx/index.mjs).
// - { dir, rules, powerFxV1? } : vérification des formules d'une app — le dossier est chargé par la lib (AppLoader),
//   les règles viennent de l'hôte Node (id opaque + écran/élément/propriété, formule de test avec son texte) ;
// - { apps: [entrée, …] } : plusieurs apps en une invocation (un seul démarrage du moteur), isolation par app ;
// - { formulaColumns: … } : colonnes formule de tables/*.yaml, produit par core/formula-columns.mjs (inchangé) ;
// - { tests: { dir } } : tests Test Studio de l'app (la lib lit tests/, données et réponses simulées), sérialisés
//   ici au format du toolkit.
// Sortie : { diagnostics: [{ rule, start, end, severity, code, message }] } ; pour les tests : { suites: [...] }.
// Positions relatives au texte de la formule (sans le '=' initial).
using System.Text;
using System.Text.Json;
using PpCanvas.Loading;
using PpCanvas.Testing;
using PpFx;

Console.InputEncoding = Encoding.UTF8;
Console.OutputEncoding = Encoding.UTF8;
// Langue des messages de la lib : PP_LANG (transmis par engine/fx/index.mjs). Sans ça, la lib suit la culture
// du système — anglais sur un runner Linux, français sur un runner Windows : mêmes apps, messages différents.
PpCanvas.I18n.UseTerminalLanguage();

try
{
    using var input = JsonDocument.Parse(Console.In.ReadToEnd());
    if (input.RootElement.TryGetProperty("dumpCatalog", out _))
    {
        // Copie toolkit à garder synchronisée : app-screen.json, embarqué sans voie fichier (controls.json est livré en contentFiles)
        var asm = typeof(PpCanvas.Loading.Catalog).Assembly;
        Console.Out.Write(JsonSerializer.Serialize(new { appScreen = CatalogResource(asm, "app-screen.json") }, Json.Options));
        return 0;
    }
    if (input.RootElement.TryGetProperty("tests", out var tests))
    {
        var run = tests.Deserialize<TestInput>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"));
        var app = AppLoader.Load(run.Dir);
        var loaded = TestLoader.Load(run.Dir, app);
        var reports = await new TestRunner(app, loaded).RunAsync();
        Console.Out.Write(JsonSerializer.Serialize(new { suites = reports.Select(Suite) }, Json.Options));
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
                var entry = app.Deserialize<AppInput>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"));
                results.Add(new { diagnostics = new AppChecker(entry.Dir, entry.Rules, entry.PowerFxV1).Run() });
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
        : Single(input.RootElement);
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

// Catalogue embarqué : reference/<fichier>, lu dans l'assembly de la lib (mêmes ressources que Catalog)
static string CatalogResource(System.Reflection.Assembly asm, string file) =>
    asm.GetManifestResourceStream($"reference/{file}") is not { } stream
        ? throw new InvalidOperationException(T($"reference/{file} absent de l'assembly"))
        : new StreamReader(stream).ReadToEnd();

// Une app seule, à la racine de l'entrée (mêmes champs que les entrées de apps)
static List<Diagnostic> Single(JsonElement root)
{
    var entry = root.Deserialize<AppInput>(Json.Options) ?? throw new InvalidOperationException(T($"entrée vide"));
    return new AppChecker(entry.Dir, entry.Rules, entry.PowerFxV1).Run();
}

// Sérialisation « à la sauce toolkit » des rapports de la lib : statuts en texte, sans durées
static object Suite(PpCanvas.Testing.SuiteReport r) => new
{
    id = r.Id,
    name = r.Name,
    passed = r.Count(CaseStatus.Passed),
    failed = r.Count(CaseStatus.Failed),
    cases = r.Cases.Select(Case).ToList(),
    error = r.Error,
};

static object Case(PpCanvas.Testing.CaseReport c) => new
{
    id = c.Id,
    name = c.Name,
    status = c.Status switch { CaseStatus.Passed => "passed", CaseStatus.Failed => "failed", _ => "skipped" },
    step = c.Step,
    message = c.Message,
    traces = c.Traces.Select(t => new { message = t.Message, timestamp = t.Timestamp }).ToList(),
    notifications = c.Notifications,
    launches = c.Launches,
};

// Entrée de vérification : dossier de l'app, règles de l'hôte Node, indicateur powerfxv1 de l'app (mode compatibilité)
record AppInput(string Dir, List<RuleRef> Rules, bool PowerFxV1 = false);

record TestInput(string Dir);
