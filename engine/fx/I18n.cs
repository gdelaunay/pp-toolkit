// Messages en français (langue de référence, écrits dans le code) ou en anglais : même catalogue que la CLI
// (i18n/en.json, chemin dans PP_I18N), langue dans PP_LANG (fr ou en), transmis par engine/fx/index.mjs.
// T($"texte {a}") : la clé est le texte français, valeurs remplacées par {0}, {1}… ; texte absent du catalogue : français.
// Toujours avec $, même sans valeur : T n'accepte qu'une chaîne interpolée (FormattableString).
global using static PpFx.I18n;
using System.Globalization;
using System.Text.Json;

namespace PpFx;

static class I18n
{
    public static readonly bool English = Environment.GetEnvironmentVariable("PP_LANG") == "en";

    // Culture des messages de Power Fx (diagnostics et erreurs d'exécution)
    public static readonly CultureInfo Culture = new(English ? "en-US" : "fr-FR");

    static readonly Lazy<Dictionary<string, string>> Catalog = new(() =>
        Environment.GetEnvironmentVariable("PP_I18N") is { } path && File.Exists(path)
            ? JsonSerializer.Deserialize<Dictionary<string, string>>(File.ReadAllText(path)) ?? []
            : []);

    public static string T(FormattableString text) =>
        English && Catalog.Value.TryGetValue(text.Format, out var en) && en.Length > 0
            ? string.Format(CultureInfo.InvariantCulture, en, text.GetArguments())
            : text.ToString(CultureInfo.InvariantCulture);
}
