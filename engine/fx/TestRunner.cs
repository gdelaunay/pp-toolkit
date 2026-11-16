// Exécution des tests Test Studio sur le runtime. Chaque cas part d'une app neuve (OnStart, écran de départ), joue
// OnTestCaseStart, ses étapes dans l'ordre (arrêt au premier Assert faux ou à la première erreur ; timers avancés après chaque
// étape, RuntimeTimers.cs), puis OnTestCaseComplete.
// OnTestSuiteComplete après le dernier cas de la suite. Erreur de OnTestCaseComplete : le cas échoue ; de OnTestSuiteComplete :
// champ error de la suite.
using Microsoft.PowerFx.Types;

namespace PpFx;

record CaseReport(string Id, string Name, string Status, int? Step, string? Message, List<TraceReport> Traces, List<string> Notifications, List<string> Launches);
record TraceReport(string Message, DateTime Timestamp);
record SuiteReport(string Id, string Name, int Passed, int Failed, List<CaseReport> Cases, string? Error = null);

sealed class TestRunner(TestRun run)
{
    readonly Runtime _runtime = new(run.App, run.Data, run.User, run.Params);

    string? Property(string name) => run.Properties?.TryGetValue(name, out var text) == true ? text : null;

    public async Task<List<SuiteReport>> RunAsync()
    {
        var suites = new List<SuiteReport>();
        foreach (var suite in run.Suites)
        {
            var start = DateTime.UtcNow;
            var cases = new List<CaseReport>();
            foreach (var c in suite.Cases) cases.Add(await RunCaseAsync(suite, c));
            var passed = cases.Count(c => c.Status == "passed");
            var failed = cases.Count(c => c.Status == "failed");
            string? error = null;
            if (Property("OnTestSuiteComplete") is { } onComplete)
            {
                var result = FormulaValue.NewRecordFromFields(AppChecker.TestSuiteResultType,
                    new NamedValue("TestSuiteName", FormulaValue.New(suite.Name)),
                    new NamedValue("TestSuiteDescription", FormulaValue.New(suite.Description ?? "")),
                    new NamedValue("TestSuiteId", FormulaValue.New(suite.Id)),
                    new NamedValue("StartTime", FormulaValue.New(start)),
                    new NamedValue("EndTime", FormulaValue.New(DateTime.UtcNow)),
                    new NamedValue("TestsPassed", FormulaValue.New((double)passed)),
                    new NamedValue("TestsFailed", FormulaValue.New((double)failed)));
                _runtime.AssertFailures.Clear();
                if (Failure(await _runtime.EvalAsync(null, onComplete, true, null, Locals("TestSuiteResult", result))) is { } hookError)
                    error = $"OnTestSuiteComplete : {hookError}";
            }
            suites.Add(new SuiteReport(suite.Id, suite.Name, passed, failed, cases, error));
        }
        return suites;
    }

    async Task<CaseReport> RunCaseAsync(TestSuite suite, TestCase c)
    {
        _runtime.Reset();
        var start = DateTime.UtcNow;
        CaseReport Report(string status, int? step, string? message) => new(c.Id, c.Name, status, step, message,
            _runtime.Traces.Select(t => new TraceReport(t.Message, t.Timestamp)).ToList(), [.. _runtime.Notifications], [.. _runtime.Launches]);

        // Cas sans étape : non jouable dans Test Studio
        if (c.Steps.Count == 0) return Report("skipped", null, T($"aucune étape"));

        int? failedStep = null;
        string? failure = null;
        if (await _runtime.StartAsync() is { } startError) failure = T($"démarrage de l'app : {startError}");
        else if (Property("OnTestCaseStart") is { } onStart && Failure(await _runtime.EvalAsync(null, onStart, true, null)) is { } e)
            failure = $"OnTestCaseStart : {e}";
        else
            for (var i = 0; i < c.Steps.Count; i++)
                if ((Failure(await _runtime.EvalAsync(null, c.Steps[i].Formula, true, null))
                    ?? Failure(await _runtime.AdvanceTimersAsync())) is { } message)
                {
                    (failedStep, failure) = (i + 1, message);
                    break;
                }

        if (Property("OnTestCaseComplete") is { } onComplete)
        {
            var traces = _runtime.Traces.Select(t => FormulaValue.NewRecordFromFields(
                new NamedValue("Message", FormulaValue.New(t.Message)), new NamedValue("Timestamp", FormulaValue.New(t.Timestamp))));
            var result = FormulaValue.NewRecordFromFields(AppChecker.TestCaseResultType,
                new NamedValue("TestCaseName", FormulaValue.New(c.Name)),
                new NamedValue("TestCaseDescription", FormulaValue.New(c.Description ?? "")),
                new NamedValue("TestCaseId", FormulaValue.New(c.Id)),
                new NamedValue("TestSuiteName", FormulaValue.New(suite.Name)),
                new NamedValue("TestSuiteDescription", FormulaValue.New(suite.Description ?? "")),
                new NamedValue("TestSuiteId", FormulaValue.New(suite.Id)),
                new NamedValue("StartTime", FormulaValue.New(start)),
                new NamedValue("EndTime", FormulaValue.New(DateTime.UtcNow)),
                new NamedValue("Traces", FormulaValue.NewTable((RecordType)((TableType)AppChecker.TestCaseResultType.GetFieldType("Traces")).ToRecord(), traces)),
                new NamedValue("Success", FormulaValue.New(failure == null)),
                new NamedValue("TestFailureMessage", FormulaValue.New(failure ?? "")));
            if (Failure(await _runtime.EvalAsync(null, onComplete, true, null, Locals("TestCaseResult", result))) is { } hookError && failure == null)
                failure = $"OnTestCaseComplete : {hookError}";
        }
        return Report(failure == null ? "passed" : "failed", failedStep, failure);
    }

    // Échec d'une formule : erreur d'évaluation ou Assert faux (le premier message)
    string? Failure(FormulaValue value)
    {
        if (value is ErrorValue error) return Runtime.Errors(error);
        return _runtime.AssertFailures.Count > 0 ? _runtime.AssertFailures[0] : null;
    }

    static RecordValue Locals(string name, RecordValue value) => FormulaValue.NewRecordFromFields(new NamedValue(name, value));
}
