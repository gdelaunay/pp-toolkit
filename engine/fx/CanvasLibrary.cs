// Ce que Studio ajoute au moteur open source : fonctions canvas (Navigate, Notify, Choices…), enums globaux,
// objets App, Host et signaux. Les fonctions sont des signatures sans implémentation : seul le typage compte.
using Microsoft.PowerFx;
using Microsoft.PowerFx.Core.App.ErrorContainers;
using Microsoft.PowerFx.Core.Errors;
using Microsoft.PowerFx.Core.Functions;
using Microsoft.PowerFx.Core.Localization;
using Microsoft.PowerFx.Core.Types;
using Microsoft.PowerFx.Syntax;
using Microsoft.PowerFx.Types;

namespace PpFx;

static class CanvasLibrary
{
    enum Ret { Bool, Text, Number, DateTime, Untyped, UntypedTable, UserRecord, RowOfArg0, ChoicesOfArg0, SameAsArg0 }

    // Nom, arité min et max (-1 : illimitée), retour, fonction de comportement
    static readonly (string Name, int Min, int Max, Ret Ret, bool Behavior)[] Functions =
    [
        ("Back", 0, 2, Ret.Bool, true),
        ("Navigate", 1, 3, Ret.Bool, true),
        ("Notify", 1, 3, Ret.Bool, true),
        ("Launch", 1, -1, Ret.Bool, true),
        ("Reset", 1, 1, Ret.Bool, true),
        ("Select", 1, 3, Ret.Bool, true),
        ("SetFocus", 1, 1, Ret.Bool, true),
        ("SubmitForm", 1, 1, Ret.Bool, true),
        ("ResetForm", 1, 1, Ret.Bool, true),
        ("NewForm", 1, 1, Ret.Bool, true),
        ("EditForm", 1, 1, Ret.Bool, true),
        ("ViewForm", 1, 1, Ret.Bool, true),
        ("Exit", 0, 1, Ret.Bool, true),
        ("Download", 1, 1, Ret.Bool, true),
        ("Copy", 1, 1, Ret.Bool, true),
        ("LoadData", 2, 3, Ret.Bool, true),
        ("SaveData", 2, 2, Ret.Bool, true),
        ("ClearData", 0, 1, Ret.Bool, true),
        ("Revert", 1, 2, Ret.Bool, true),
        ("UpdateContext", 1, 1, Ret.Bool, true),
        ("Print", 0, 0, Ret.Bool, true),
        ("Concurrent", 1, -1, Ret.Bool, true),
        ("Disable", 1, 1, Ret.Bool, true),
        ("Enable", 1, 1, Ret.Bool, true),
        ("RemoveIf", 2, -1, Ret.Bool, true),
        ("UpdateIf", 2, -1, Ret.Bool, true),
        ("Update", 3, 4, Ret.Bool, true),
        ("Relate", 2, 2, Ret.Bool, true),
        ("Unrelate", 2, 2, Ret.Bool, true),
        ("RequestHide", 0, 0, Ret.Bool, true),
        ("Param", 1, 1, Ret.Text, false),
        ("User", 0, 0, Ret.UserRecord, false),
        ("Errors", 1, 2, Ret.UntypedTable, false),
        ("DataSourceInfo", 2, 3, Ret.Untyped, false),
        ("RecordInfo", 2, 2, Ret.Bool, false),
        ("Validate", 1, 3, Ret.Text, false),
        ("Choices", 1, 2, Ret.ChoicesOfArg0, false),
        ("Defaults", 1, 1, Ret.RowOfArg0, false),
        ("ParseJSON", 1, 2, Ret.Untyped, false),
        ("JSON", 1, 2, Ret.Text, false),
        ("IsMatch", 2, 3, Ret.Bool, false),
        ("Match", 2, 3, Ret.Untyped, false),
        ("MatchAll", 2, 3, Ret.UntypedTable, false),
        ("UTCNow", 0, 0, Ret.DateTime, false),
        ("UTCToday", 0, 0, Ret.DateTime, false),
        ("IsUTCToday", 1, 1, Ret.Bool, false),
        ("IsType", 2, 2, Ret.Bool, false),
        ("GroupBy", 3, -1, Ret.UntypedTable, false),
        ("Ungroup", 2, 2, Ret.UntypedTable, false),
        ("PDF", 1, 2, Ret.Untyped, false),
        ("EncodeHTML", 1, 1, Ret.Text, false),
        ("Hash", 1, 2, Ret.Text, false),
    ];

    // Espaces de noms de fonctions canvas non modélisés (Calendar.MonthsLong()…) : appels non vérifiés.
    // Connecteurs (Office365Users…) : ignorés seulement s'ils sont des sources de l'app (sources opaques)
    public static readonly HashSet<string> Namespaces = new(StringComparer.Ordinal) { "Calendar", "Clock", "Host", "Location", "Teams" };

    // Enums propres aux canvas absents du catalogue des contrôles (ceux du moteur, comme Color, sont déjà connus)
    public static readonly Dictionary<string, string[]> Enums = new()
    {
        ["ScreenTransition"] = ["Cover", "CoverRight", "Fade", "None", "UnCover", "UnCoverRight"],
        ["NotificationType"] = ["Error", "Information", "Success", "Warning"],
        ["DataSourceInfo"] = ["AllowedValues", "CreatePermission", "DeletePermission", "DisplayName", "EditPermission", "IsRequired", "MaxLength", "MaxValue", "MinValue", "ReadPermission"],
        ["RecordInfo"] = ["DeletePermission", "EditPermission", "ReadPermission"],
        ["ScreenSize"] = ["Small", "Medium", "Large", "ExtraLarge"],
        ["FormMode"] = ["Edit", "New", "View"],
        ["DisplayMode"] = ["Disabled", "Edit", "View"],
        ["LaunchTarget"] = ["New", "Replace"],
        ["SelectedState"] = ["Edit", "New", "View"],
        ["RemoveFlags"] = ["All", "First"],
        ["Direction"] = ["End", "Start"],
        ["TextFormat"] = ["Number", "Text"],
        ["Zoom"] = ["None"],
    };

    public static void AddFunctions(PowerFxConfig config, Engine engine)
    {
        var known = new HashSet<string>(engine.SupportedFunctions.FunctionNames);
        known.UnionWith(new RecalcEngine(config).GetAllFunctionNames());
        foreach (var f in Functions.Where(f => !known.Contains(f.Name)))
            config.AddFunction(new CanvasFunction(f.Name, f.Min, f.Max, f.Ret, f.Behavior));
    }

    public static readonly RecordType UserRecord = RecordType.Empty()
        .Add("FullName", FormulaType.String).Add("Email", FormulaType.String)
        .Add("Image", FormulaType.String).Add("EntraObjectId", FormulaType.Guid);

    // Objets globaux : signaux et Host. App est construit depuis le catalogue (propriétés de l'App), ScreenSize en plus.
    public static void AddGlobals(SymbolTable symbols)
    {
        symbols.AddVariable("Location", RecordType.Empty().Add("Latitude", FormulaType.Number).Add("Longitude", FormulaType.Number).Add("Altitude", FormulaType.Number));
        symbols.AddVariable("Connection", RecordType.Empty().Add("Connected", FormulaType.Boolean).Add("Metered", FormulaType.Boolean));
        symbols.AddVariable("Acceleration", RecordType.Empty().Add("X", FormulaType.Number).Add("Y", FormulaType.Number).Add("Z", FormulaType.Number));
        symbols.AddVariable("Compass", RecordType.Empty().Add("Heading", FormulaType.Number));
        symbols.AddVariable("Host", RecordType.Empty().Add("BrowserUserAgent", FormulaType.String).Add("OSType", FormulaType.String)
            .Add("SessionID", FormulaType.String).Add("TenantID", FormulaType.String).Add("OfflineEnabled", FormulaType.Boolean));
    }

    sealed class CanvasFunction : BuiltinFunction
    {
        readonly Ret _ret;
        readonly bool _behavior;

        public CanvasFunction(string name, int min, int max, Ret ret, bool behavior)
            : base(name, (_) => name, behavior ? FunctionCategories.Behavior : FunctionCategories.Information, StaticType(ret), 0, min, max < 0 ? int.MaxValue : max)
        {
            _ret = ret;
            _behavior = behavior;
        }

        public override bool IsSelfContained => !_behavior;

        public override IEnumerable<TexlStrings.StringGetter[]> GetSignatures() { yield break; }

        static DType StaticType(Ret ret) => ret switch
        {
            Ret.Bool => DType.Boolean,
            Ret.Text => DType.String,
            Ret.Number => DType.Number,
            Ret.DateTime => DType.DateTime,
            Ret.UntypedTable => DType.CreateTable(new TypedName(DType.UntypedObject, new Microsoft.PowerFx.Core.Utils.DName("Value"))),
            Ret.UserRecord => UserRecord._type,
            _ => DType.UntypedObject,
        };

        // Premier argument : un contrôle ou un écran (record), d'après compile_canvas (Navigate("Ecran2"), Reset(5) refusés)
        static readonly HashSet<string> ControlFirst = ["Navigate", "Reset", "SetFocus", "Select", "SubmitForm", "ResetForm", "NewForm", "EditForm", "ViewForm"];

        static bool Loose(DType t) => t.IsError || t.Kind is DKind.UntypedObject or DKind.Deferred or DKind.Unknown;

        // Arguments vérifiés seulement là où Studio a été confirmé (compile_canvas) ; type de retour selon le premier argument
        public override bool CheckTypes(CheckTypesContext context, TexlNode[] args, DType[] argTypes, IErrorContainer errors, out DType returnType, out Dictionary<TexlNode, DType> nodeToCoercedTypeMap)
        {
            nodeToCoercedTypeMap = null!;
            returnType = ReturnType;
            var arg0 = argTypes.Length > 0 ? argTypes[0] : DType.Invalid;
            var ok = true;
            if (ControlFirst.Contains(Name) && argTypes.Length > 0 && !arg0.IsRecord && !Loose(arg0))
            {
                errors.EnsureError(DocumentErrorSeverity.Severe, args[0], TexlStrings.ErrBadType);
                ok = false;
            }
            // Navigate(écran, transition) : la transition est un enum texte, pas un nombre ni un booléen
            if (Name == "Navigate" && argTypes.Length > 1 && argTypes[1].Kind is DKind.Number or DKind.Decimal or DKind.Boolean)
            {
                errors.EnsureError(DocumentErrorSeverity.Severe, args[1], TexlStrings.ErrBadType);
                ok = false;
            }
            if (!ok) return false;
            if (_ret == Ret.RowOfArg0 && arg0.IsTable) returnType = arg0.ToRecord();
            if (_ret == Ret.ChoicesOfArg0)
            {
                // Choices(Table.Colonne) : la colonne est une table à une colonne de valeurs de choix
                var source = arg0.IsTable ? arg0.GetNames(Microsoft.PowerFx.Core.Utils.DPath.Root).ToList() : [];
                returnType = source.Count == 1 && source[0].Type.Kind == DKind.OptionSetValue
                    ? DType.CreateTable(new TypedName(source[0].Type, new Microsoft.PowerFx.Core.Utils.DName("Value")))
                    : StaticType(Ret.UntypedTable);
            }
            return true;
        }
    }
}
