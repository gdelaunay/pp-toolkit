// Vérification des formules Power Fx d'une canvas app.
// Entrée (stdin) : modèle de l'app en JSON, produit par validators/pa-formulas (contrôles, propriétés typées,
// formules, sources de données, enums). Sortie (stdout) : { diagnostics: [{ rule, start, end, severity, code, message }] }.
// Positions relatives au texte de la formule (sans le '=' initial).
using System.Text;
using System.Text.Json;
using PpFx;

Console.InputEncoding = Encoding.UTF8;
Console.OutputEncoding = Encoding.UTF8;

try
{
    var request = JsonSerializer.Deserialize<AppModel>(Console.In.ReadToEnd(), Json.Options)
        ?? throw new InvalidOperationException("entrée vide");
    var diagnostics = new AppChecker(request).Run();
    Console.Out.Write(JsonSerializer.Serialize(new { diagnostics }, Json.Options));
    return 0;
}
catch (Exception e)
{
    Console.Error.WriteLine(e);
    return 1;
}
