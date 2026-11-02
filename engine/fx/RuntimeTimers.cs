// Timers du runtime, sur une horloge virtuelle : le temps n'avance qu'à la fin d'une étape de test, quand le runtime n'a plus
// rien à faire. Un timer démarre (OnTimerStart) quand son écran s'affiche avec AutoStart, ou quand Start passe à vrai ; à chaque
// avancée, chaque timer en cours de l'écran courant se termine une fois (OnTimerEnd), puis redémarre s'il est en Repeat.
// Timers des autres écrans en pause (AutoPause), Duration ignorée.
using Microsoft.PowerFx.Types;

namespace PpFx;

sealed partial class Runtime
{
    HashSet<string> _running = null!;
    Dictionary<string, bool> _starts = null!;

    void ResetTimers()
    {
        _running = new(StringComparer.Ordinal);
        _starts = new(StringComparer.Ordinal);
    }

    IEnumerable<Element> TimersOn(string screen) => _elements.Values.Where(e => e.Control == "Timer" && e.Screen == screen).ToList();

    async Task<bool> IsTrueAsync(Element e, string property) => await PropertyAsync(e, property, FormulaType.Boolean) is BooleanValue { Value: true };

    async Task<FormulaValue> StartTimerAsync(Element timer) =>
        _running.Add(timer.Name) ? await RunRuleAsync(timer, "OnTimerStart") : FormulaValue.New(true);

    // Écran affiché : timers en AutoStart ou dont Start est vrai
    async Task<FormulaValue> ShowTimersAsync(string screen)
    {
        foreach (var timer in TimersOn(screen))
        {
            var start = _starts[timer.Name] = await IsTrueAsync(timer, "Start");
            if ((start || await IsTrueAsync(timer, "AutoStart")) && await StartTimerAsync(timer) is ErrorValue error) return error;
        }
        return FormulaValue.New(true);
    }

    // Fin d'une étape : Start passé à vrai (démarrage) ou à faux (arrêt), puis avancée du temps
    public async Task<FormulaValue> AdvanceTimersAsync()
    {
        if (CurrentScreen == null) return FormulaValue.New(true);
        foreach (var timer in TimersOn(CurrentScreen))
        {
            var start = await IsTrueAsync(timer, "Start");
            var was = _starts.GetValueOrDefault(timer.Name);
            _starts[timer.Name] = start;
            if (start && !was && await StartTimerAsync(timer) is ErrorValue error) return error;
            if (!start && was) _running.Remove(timer.Name);
        }
        foreach (var timer in TimersOn(CurrentScreen).Where(t => _running.Contains(t.Name)))
        {
            var repeat = await IsTrueAsync(timer, "Repeat");
            if (!repeat) _running.Remove(timer.Name);
            if (await RunRuleAsync(timer, "OnTimerEnd") is ErrorValue end) return end;
            if (repeat && await RunRuleAsync(timer, "OnTimerStart") is ErrorValue restart) return restart;
        }
        return FormulaValue.New(true);
    }
}
