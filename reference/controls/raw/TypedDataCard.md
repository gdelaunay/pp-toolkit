# Control TypedDataCard
Part of the control family Classic.

Control creation keywords:
```yaml
Control: TypedDataCard
Variant: <variant name> # (required) see below for the list of variants
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: True
- Supported immediate parents: Form, FormViewer
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is required and must be one of the following:
- `BlankCard`
- `ClassicAllowedValuesNumberEdit`
- `ClassicAllowedValuesStringEdit`
- `ClassicAttachmentsEdit`
- `ClassicAttachmentsView`
- `ClassicBlankPolymorphicEdit`
- `ClassicComboBoxEdit`
- `ClassicComboBoxMultiSelectEdit`
- `ClassicComboBoxMultiSelectView`
- `ClassicComboBoxOptionSetMultiEdit`
- `ClassicComboBoxOptionSetMultiView`
- `ClassicComboBoxOptionSetSingleEdit`
- `ClassicComboBoxOptionSetSingleView`
- `ClassicComboBoxView`
- `ClassicCurrencyEdit`
- `ClassicDateEdit`
- `ClassicDateTimeEdit`
- `ClassicEmailView`
- `ClassicFileEdit`
- `ClassicFileView`
- `ClassicImageView`
- `ClassicLargeImageView`
- `ClassicLargePicture`
- `ClassicLookupEdit`
- `ClassicLookupView`
- `ClassicNotes`
- `ClassicNumberEdit`
- `ClassicPercentageView`
- `ClassicPhoneView`
- `ClassicPicture`
- `ClassicRatingEdit`
- `ClassicRatingView`
- `ClassicRichTextEditorEdit`
- `ClassicRichTextEditorView`
- `ClassicSliderEdit`
- `ClassicSmartEmailEdit`
- `ClassicTextualEdit`
- `ClassicTextualMultilineEdit`
- `ClassicTextualView`
- `ClassicTimeEdit`
- `ClassicToggleEdit`
- `ClassicToggleView`
- `ClassicUrlEdit`
- `ClassicUrlView`
- `ClassicUSCurrencyView`
- `ClassicYesNoRadioEdit`
- `ComboBoxEdit`
- `ComboBoxMultiSelectEdit`
- `ComboBoxMultiSelectView`
- `ComboBoxOptionSetMultiEdit`
- `ComboBoxOptionSetMultiView`
- `ComboBoxOptionSetSingleEdit`
- `ComboBoxOptionSetSingleView`
- `ComboBoxView`
- `CurrencyEdit`
- `DateEdit`
- `DateTimeEdit`
- `FileEdit`
- `FileView`
- `ImageView`
- `LargeImageView`
- `LargePicture`
- `ModernAllowedValuesNumberEdit`
- `ModernAllowedValuesStringEdit`
- `ModernAttachmentsEdit`
- `ModernAttachmentsView`
- `ModernComboBoxEdit`
- `ModernComboBoxMultiSelectEdit`
- `ModernComboBoxMultiSelectView`
- `ModernComboBoxOptionSetMultiEdit`
- `ModernComboBoxOptionSetMultiView`
- `ModernComboBoxOptionSetSingleEdit`
- `ModernComboBoxOptionSetSingleView`
- `ModernComboBoxView`
- `ModernCurrencyEdit`
- `ModernDateEdit`
- `ModernEmailView`
- `ModernNumberEdit`
- `ModernPhoneView`
- `ModernRatingEdit`
- `ModernRatingView`
- `ModernSliderEdit`
- `ModernTextualEdit`
- `ModernTextualMultilineEdit`
- `ModernTextualView`
- `ModernToggleEdit`
- `ModernToggleView`
- `ModernUrlEdit`
- `ModernUrlView`
- `ModernUSCurrencyView`
- `ModernYesNoRadioEdit`
- `NumberEdit`
- `PcfCoreComboBoxEditCard`
- `PcfCoreComboBoxMultiSelectEditCard`
- `PcfCoreComboBoxMultiSelectViewCard`
- `PcfCoreComboBoxOptionSetMultiEditCard`
- `PcfCoreComboBoxOptionSetMultiViewCard`
- `PcfCoreComboBoxOptionSetSingleEditCard`
- `PcfCoreComboBoxOptionSetSingleViewCard`
- `PcfCoreComboBoxViewCard`
- `PcfCoreCurrencyEditCard`
- `PcfCoreDateEditCard`
- `PcfCoreDateTimeEditCard`
- `PcfCoreNumberEditCard`
- `PcfCoreRatingEditCard`
- `PcfCoreRatingViewCard`
- `PcfCoreSliderEditCard`
- `PcfCoreTextualEditCard`
- `PcfCoreTextualMultiLineEditCard`
- `PcfCoreTextualViewCard`
- `PcfCoreToggleEditCard`
- `PcfCoreToggleViewCard`
- `PcfCoreUrlEditCard`
- `Picture`
- `RatingEdit`
- `RatingView`
- `SliderEdit`
- `TextualEdit`
- `TextualMultilineEdit`
- `TextualView`
- `ToggleEdit`
- `ToggleView`
- `UrlEdit`

Input Properties:
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ContentLanguage: Text
      Default: ""
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 640
  - X: Number
      Default: 0
      Required: true

Additional input properties for variant `BlankCard`:
  - DataField: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
      Default: ""
  - Height: Number
      Default: 225
  - Required: Boolean
      Default: false
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Default: 0
      Required: true

Additional input properties for variant `ClassicAllowedValuesNumberEdit`:
  - AllowedValues: Table
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicAllowedValuesStringEdit`:
  - AllowedValues: Table
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicAttachmentsEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicAttachmentsView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicBlankPolymorphicEdit`:
  - DataField: Text
  - Default: Polymorphic
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 225
  - Required: Boolean
  - Update: Polymorphic
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxEdit`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxMultiSelectEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxMultiSelectView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxOptionSetMultiEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxOptionSetMultiView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxOptionSetSingleEdit`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: OptionSetValue
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxOptionSetSingleView`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicComboBoxView`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicCurrencyEdit`:
  - DataField: Text
  - Default: Currency
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Currency
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicDateEdit`:
  - DataField: Text
  - Default: Date
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Date
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicDateTimeEdit`:
  - DataField: Text
  - Default: DateTime
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: DateTime
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicEmailView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicFileEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicFileView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicImageView`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicLargeImageView`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicLargePicture`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Image
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicLookupEdit`:
  - DataField: Text
  - Default: Record
  - DisplayFields: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicLookupView`:
  - DataField: Text
  - Default: Record
  - DisplayFields: Number
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicNotes`:
  - DataField: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Image
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicNumberEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicPercentageView`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 60
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicPhoneView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicPicture`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Image
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicRatingEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Max: Number
      Default: 5
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicRatingView`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 60
  - Max: Number
      Default: 5
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicRichTextEditorEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicRichTextEditorView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicSliderEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicSmartEmailEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicTextualEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicTextualMultilineEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicTextualView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicTimeEdit`:
  - DataField: Text
  - Default: Time
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Time
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicToggleEdit`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicToggleView`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicUrlEdit`:
  - DataField: Text
  - Default: Hyperlink
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Hyperlink
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicUrlView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 40
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicUSCurrencyView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ClassicYesNoRadioEdit`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxEdit`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxMultiSelectEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxMultiSelectView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxOptionSetMultiEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxOptionSetMultiView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxOptionSetSingleEdit`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: OptionSetValue
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxOptionSetSingleView`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ComboBoxView`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `CurrencyEdit`:
  - DataField: Text
  - Default: Currency
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Currency
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `DateEdit`:
  - DataField: Text
  - Default: Date
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Date
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `DateTimeEdit`:
  - DataField: Text
  - Default: DateTime
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: DateTime
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `FileEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `FileView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ImageView`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `LargeImageView`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `LargePicture`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Image
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernAllowedValuesNumberEdit`:
  - AllowedValues: Table
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernAllowedValuesStringEdit`:
  - AllowedValues: Table
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernAttachmentsEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 80
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernAttachmentsView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 80
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxEdit`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxMultiSelectEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxMultiSelectView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxOptionSetMultiEdit`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxOptionSetMultiView`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxOptionSetSingleEdit`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: OptionSetValue
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxOptionSetSingleView`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernComboBoxView`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernCurrencyEdit`:
  - DataField: Text
  - Default: Currency
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
  - Min: Number
  - Required: Boolean
  - Update: Currency
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernDateEdit`:
  - DataField: Text
  - Default: Date
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Date
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernEmailView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernNumberEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
  - Min: Number
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernPhoneView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernRatingEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernRatingView`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernSliderEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
  - Min: Number
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernTextualEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernTextualMultilineEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 182
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernTextualView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernToggleEdit`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 80
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernToggleView`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 80
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernUrlEdit`:
  - DataField: Text
  - Default: Hyperlink
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Hyperlink
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernUrlView`:
  - DataField: Text
  - Default: Hyperlink
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernUSCurrencyView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ModernYesNoRadioEdit`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 100
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `NumberEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxEditCard`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Record
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxMultiSelectEditCard`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxMultiSelectViewCard`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxOptionSetMultiEditCard`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Table
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxOptionSetMultiViewCard`:
  - DataField: Text
  - Default: Table
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxOptionSetSingleEditCard`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: OptionSetValue
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxOptionSetSingleViewCard`:
  - DataField: Text
  - Default: OptionSetValue
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreComboBoxViewCard`:
  - DataField: Text
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreCurrencyEditCard`:
  - DataField: Text
  - Default: Currency
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Currency
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreDateEditCard`:
  - DataField: Text
  - Default: Date
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Date
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreDateTimeEditCard`:
  - DataField: Text
  - Default: DateTime
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: DateTime
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreNumberEditCard`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreRatingEditCard`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreRatingViewCard`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreSliderEditCard`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreTextualEditCard`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreTextualMultiLineEditCard`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreTextualViewCard`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreToggleEditCard`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreToggleViewCard`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `PcfCoreUrlEditCard`:
  - DataField: Text
  - Default: Hyperlink
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Hyperlink
  - WidthFit: Boolean
      Default: true
  - Y: Number
      Required: true

Additional input properties for variant `Picture`:
  - DataField: Text
  - Default: Image
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 50
  - Required: Boolean
  - Update: Image
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `RatingEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `RatingView`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 5
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `SliderEdit`:
  - DataField: Text
  - Default: Number
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - Required: Boolean
  - Update: Number
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `TextualEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - MaxLength: Number
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `TextualMultilineEdit`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 166
  - Required: Boolean
  - Update: Text
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `TextualView`:
  - DataField: Text
  - Default: Text
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ToggleEdit`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `ToggleView`:
  - DataField: Text
  - Default: Boolean
  - DisplayMode: Enum
      Default: DisplayMode.View
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties for variant `UrlEdit`:
  - DataField: Text
  - Default: Hyperlink
  - DisplayMode: Enum
      Default: Parent.DisplayMode
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayName: Text
  - Height: Number
      Default: 70
  - Required: Boolean
  - Update: Hyperlink
  - WidthFit: Boolean
      Default: false
  - Y: Number
      Required: true

Additional input properties if a child of a Vertical or Horizontal GroupContainer:
  - AlignInContainer: Enum
      Default: AlignInContainer.Stretch
      Enum name: AlignInContainer
      Enum values: Center, End, SetByContainer, Start, Stretch
  - FillPortions: Number
      Default: 1
  - LayoutMaxHeight: Number
      Default: 0
  - LayoutMaxWidth: Number
      Default: 0
  - LayoutMinHeight: Number
      Default: 112
  - LayoutMinWidth: Number
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DataField: Text - Champ mappé à la carte à partir de la source de données
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - DisplayName: Text - Texte à afficher en tant que titre pour la carte
  - Error: Text - Erreur
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Height: Number - Hauteur de l’objet visuel.
  - Required: Boolean - Définir si le champ doit obligatoirement avoir une valeur ou non
  - Valid: Boolean - Indique la validité des données.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - WidthFit: Boolean - Largeur que cette carte atteint pour s'ajuster au formulaire.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
