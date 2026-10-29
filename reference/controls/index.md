# Index des contrôles canvas

Généré par `scripts/controls-index.mjs` depuis `controls.json` et `app-screen.json` : ne pas éditer.

Par contrôle : propriétés principales et événements. Le détail (types, défauts, enums, apparence, sorties) est dans sa page. Communs à presque tous, omis : `X`, `Y`, `Width`, `Height`, `Visible`, `AccessibleLabel`, `DisplayMode`, `Tooltip`, `TabIndex` ; l'apparence (couleurs, bordures, police, marges) n'est listée que dans les pages.

## App et Screen

| Contrôle | Variantes | Propriétés | Événements |
|---|---|---|---|
| [App](pages/App.md) |  | BackEnabled, ConfirmExit, ConfirmExitMessage, Formulas, MinScreenHeight, MinScreenWidth, SizeBreakpoints, StartScreen, Theme | OnError, OnStart |
| [Screen](pages/Screen.md) |  | BackgroundImage, ImagePosition, LoadingSpinner | OnHidden, OnVisible |

## Modernes

Contrôles modernes (Fluent), à préférer pour une nouvelle app.

| Contrôle | Variantes | Propriétés | Événements |
|---|---|---|---|
| [DataWedgeScanner](pages/DataWedgeScanner.md) |  | Decoders, EnableHardwareTrigger, ProfileName, Scanning, TimeoutMs | OnError, OnScan, OnScanComplete |
| [Geolocation](pages/Geolocation.md) |  | distanceFilterMeters, intervalMs, persistAcrossRestarts, startTracking, stopTracking, trackInBackground |  |
| [ModernAttachments](pages/ModernAttachments.md) |  | AcceptedFileTypes, DropShadow, DropZoneText, Items, MaxAttachments, MaxAttachmentSize, MaxAttachmentsText, NoAttachmentsText, ShowFooter | OnAddFile, OnError, OnRemoveFile, OnSelect, OnUndoRemoveFile |
| [ModernAvatar](pages/ModernAvatar.md) |  | Badge, Image, Name, Shape | OnSelect |
| [ModernBadge](pages/ModernBadge.md) |  | Content, Icon, IconPosition, Intent, Shape | OnSelect |
| [ModernButton](pages/ModernButton.md) |  | Icon, IconRotation, IconStyle, Layout, Text | OnSelect |
| [ModernCard](pages/ModernCard.md) |  | Description, DescriptionSize, DropShadow, HeaderImage, HeaderImageAccessibleLabel, Image, ImageAccessibleLabel, ImagePlacement, ImagePosition, ImageRatio, LayoutDirection, Subtitle, SubtitleSize, Title, TitleSize | OnSelect |
| [ModernCheckbox](pages/ModernCheckbox.md) |  | CheckboxSize, Default, Label | OnCheck, OnUncheck |
| [ModernCombobox](pages/ModernCombobox.md) |  | AllowExternalSelectedItems, DefaultSelectedItems, DelayOutput, InputTextPlaceholder, IsSearchable, ItemDisplayText, Items, MultiValueDelimiter, Required, SelectMultiple, ValidationState | OnChange |
| [ModernDataGrid](pages/ModernDataGrid.md) |  | AllowExternalSelectedItems, DefaultSelectedItems, Items, Required, Searchable, SelectMultiple, ShowAIRowSummary, ShowHeaders, ShowSelector, Sortable | OnChange |
| [ModernDataGridColumn](pages/ModernDataGridColumn.md) | Boolean, Button, ComplexOptionSet… (12) | FieldDisplayName, FieldName, FieldVariantName |  |
| [ModernDatePicker](pages/ModernDatePicker.md) |  | DateTimeZone, DefaultDate, EndDate, Format, IsEditable, Placeholder, StartDate, StartOfWeek, ValidationState | OnChange |
| [ModernDropdown](pages/ModernDropdown.md) |  | Default, ItemDisplayText, Items, Required, ValidationState | OnChange |
| [ModernIcon](pages/ModernIcon.md) |  | Icon, IconStyle, Rotation | OnSelect |
| [ModernInformationButton](pages/ModernInformationButton.md) |  | Content | OnSelect |
| [ModernLink](pages/ModernLink.md) |  | AutoHeight, Text, Type, URL, Wrap |  |
| [ModernNumberInput](pages/ModernNumberInput.md) |  | Default, HintText, Max, Min, Precision, Step, ValidationState | OnChange |
| [ModernProgressBar](pages/ModernProgressBar.md) |  | Indeterminate, Max, Shape, Thickness, Value |  |
| [ModernRadio](pages/ModernRadio.md) |  | Default, ItemDisplayText, Items, Layout, RadioSize, Required | OnChange |
| [ModernRating](pages/ModernRating.md) |  | Default, Icon, Max, Step | OnChange |
| [ModernSlider](pages/ModernSlider.md) |  | Default, LayoutDirection, Max, Min | OnChange |
| [ModernSpinner](pages/ModernSpinner.md) |  | Label, LabelPosition |  |
| [ModernTabList](pages/ModernTabList.md) |  | Alignment, Default, ItemDisplayText, Items, TabSize | OnChange, OnSelect |
| [ModernText](pages/ModernText.md) |  | AutoHeight, Text, Wrap | OnSelect |
| [ModernTextInput](pages/ModernTextInput.md) |  | Default, MaxLength, Placeholder, Required, TriggerOutput, Type, ValidationState | OnChange |
| [ModernToggle](pages/ModernToggle.md) |  | Default, Label, LabelPosition, ToggleSize | OnCheck, OnUncheck |
| [NativePdfViewer](pages/NativePdfViewer.md) |  | ButtonLabel, DocumentTitle, EnableCache, MaxFileSize, PdfUrl |  |
| [NativePenInput](pages/NativePenInput.md) |  | ButtonText, StrokeWidth |  |

## Fluent V9

Contrôles Fluent UI v9 publiés à part des modernes.

| Contrôle | Variantes | Propriétés | Événements |
|---|---|---|---|
| [Breadcrumb](pages/Breadcrumb.md) |  | DefaultSelectedItems, Items | OnChange, OnSelect |
| [Header](pages/Header.md) |  | IsLogoVisible, IsProfilePictureVisible, IsTitleVisible, Logo, LogoMaxHeight, LogoTooltip, Style, Title, TitleFontSize, TitleRole, UserEmail, UserImage, UserImageAltText, UserName | OnSelectLogo |
| [InteractiveText](pages/InteractiveText.md) |  | AcceptsFocus, AutoHeight, Text, Wrap | OnSelect |
| [IoTDeviceManager](pages/IoTDeviceManager.md) |  | AutoRefresh, AutoRefreshMinutes, Columns, DefaultDeviceID, DeviceID, IoTCentralApplicationID, Layout, SectionHeaderFontSize, ShowCommands, ShowDetails, ShowProperties, ShowRefreshButton, ShowSectionHeaders, ShowTelemetry, SnapToColumns | OnChange, OnCommandRun, OnDataRefresh |
| [PowerVirtualAgentsChat](pages/PowerVirtualAgentsChat.md) |  | AgentChatBubbleFontSize, BotDisplayName, BotId, UserChatBubbleFontSize | OnChange |
| [SpinButton](pages/SpinButton.md) |  | DelayOutput, Max, Min, Precision, Step, Value | OnChange |
| [StreamVideo](pages/StreamVideo.md) |  | Autoplay, ShowTitle, StartTime, StreamUrl |  |
| [Switch](pages/Switch.md) |  | Checked, Label, LabelPosition | OnChange, OnCheck, OnSelect, OnUncheck |
| [Toolbar](pages/Toolbar.md) |  | Alignment, DefaultSelectedItems, ItemAppearance, ItemDisabled, ItemDisplayName, ItemIconName, ItemIconStyle, ItemKey, Items, ItemTooltip, ItemVisible, Layout | OnSelect |

## Classiques

Anciens contrôles, conservés pour les apps existantes.

| Contrôle | Variantes | Propriétés | Événements |
|---|---|---|---|
| [AddMedia](pages/AddMedia.md) |  | ChangePictureText, Reset, Text, UseMobileCamera | OnChange, OnSelect |
| [Arrow](pages/Arrow.md) | BackArrow |  | OnSelect |
| [Attachments](pages/Attachments.md) |  | AddAttachmentText, Default, DropTargetBorderStyle, DropTargetBorderThickness, Items, ItemSpacing, MaxAttachments, MaxAttachmentSize, MaxAttachmentsText, NoAttachmentsText, Reset | OnAddFile, OnRemoveFile, OnUndoRemoveFile |
| [Audio](pages/Audio.md) |  | AutoStart, Image, ImagePosition, Loop, Media, Reset, ShowControls, Start, StartTime | OnEnd, OnPause, OnStart |
| [BarChart](pages/BarChart.md) |  | GridStyle, Items, ItemsGap, Markers, MarkerSuffix, MinimumBarWidth, NumberOfSeries, SeriesAxisMax, SeriesAxisMin, XLabelAngle, YLabelAngle | OnSelect |
| [Barcode](pages/Barcode.md) |  | BarcodeType, Camera, ScanRate, ShowLiveBarcodeDetection |  |
| [BarcodeScanner](pages/BarcodeScanner.md) |  | AssumeGS1, BarcodeType, FlashlightEnabled, PreferFrontCamera, Reset, Text | OnCancel, OnScan |
| [Camera](pages/Camera.md) |  | Camera, StreamRate | OnSelect, OnStream |
| [Circle](pages/Circle.md) |  |  | OnSelect |
| [Classic/Button](pages/Classic-Button.md) |  | AutoDisableOnSelect, Text | OnSelect |
| [Classic/CheckBox](pages/Classic-CheckBox.md) |  | CheckboxSize, Default, Reset, Text | OnCheck, OnSelect, OnUncheck |
| [Classic/ComboBox](pages/Classic-ComboBox.md) |  | Default, DefaultSelectedItems, DisplayFields, InputTextPlaceholder, IsSearchable, Items, MultiValueDelimiter, NoSelectionText, Reset, SearchFields, SelectMultiple | OnChange, OnSelect |
| [Classic/DatePicker](pages/Classic-DatePicker.md) |  | DateTimeZone, DefaultDate, EndYear, Format, InputTextPlaceholder, IsEditable, Language, Reset, StartOfWeek, StartYear | OnChange, OnSelect |
| [Classic/DropDown](pages/Classic-DropDown.md) |  | AllowEmptySelection, Default, Items, Reset | OnChange, OnSelect |
| [Classic/Icon](pages/Classic-Icon.md) |  | AutoDisableOnSelect, Icon, Rotation | OnSelect |
| [Classic/Radio](pages/Classic-Radio.md) |  | Default, Items, Layout, RadioSize, Reset | OnChange, OnSelect |
| [Classic/Slider](pages/Classic-Slider.md) |  | Default, HandleSize, Layout, Max, Min, RailThickness, Reset, ShowValue | OnChange, OnSelect |
| [Classic/StreamVideo](pages/Classic-StreamVideo.md) |  | AutoStart, StartTime, StreamUrl |  |
| [Classic/TextInput](pages/Classic-TextInput.md) |  | Clear, Default, DelayOutput, EnableSpellCheck, Format, HintText, MaxLength, Mode, Reset, VirtualKeyboardMode | OnChange, OnSelect |
| [Classic/Toggle](pages/Classic-Toggle.md) |  | Default, FalseText, LabelPaddingLeft, LabelPaddingRight, Reset, ShowLabel, TextPosition, TrueText | OnChange, OnCheck, OnSelect, OnUncheck |
| [DataCard](pages/DataCard.md) | BlankCard | Update, WidthFit |  |
| [DataGrid](pages/DataGrid.md) *(déconseillé)* |  | HeadingFont, HeadingFontWeight, HeadingSize, Items, NoDataText |  |
| [DataTable](pages/DataTable.md) *(déconseillé)* |  | HeadingFont, HeadingFontWeight, HeadingSize, Items, NoDataText |  |
| [DataTableColumn](pages/DataTableColumn.md) | Boolean, ComplexOptionSet, ComplexType… (10) | AutoWidth, FieldDisplayName, FieldName, IsHyperlink, Order, Text | OnSelect |
| [EntityForm](pages/EntityForm.md) |  | DataSource, Item, Pattern, SelectableFields | OnFailure, OnFieldSelect, OnSuccess |
| [Export](pages/Export.md) |  | Data, Text | OnSelect |
| [FluidGrid](pages/FluidGrid.md) |  | AcceptsFocus |  |
| [Form](pages/Form.md) | Classic, Modern | AcceptsFocus, DataSource, DefaultMode, Item, NumberOfColumns, SnapToColumns | OnFailure, OnReset, OnSuccess |
| [FormsPro](pages/FormsPro.md) |  | Contextparameters, SurveyID | OnSelect |
| [FormViewer](pages/FormViewer.md) | Vertical, Horizontal | AcceptsFocus, DataSource, Item, NumberOfColumns, SnapToColumns |  |
| [Gallery](pages/Gallery.md) | Horizontal, VariableHeight, Vertical… (17) | Default, NavigationStep, Selectable, ShowNavigation, Transition |  |
| [GroupContainer](pages/GroupContainer.md) | AutoLayout, GridLayout, ManualLayout | DropShadow, EnableChildFocus |  |
| [Hexagon](pages/Hexagon.md) |  |  | OnSelect |
| [HtmlViewer](pages/HtmlViewer.md) |  | AutoHeight, HtmlText | OnSelect |
| [Image](pages/Image.md) |  | ApplyEXIFOrientation, AutoDisableOnSelect, CalculateOriginalDimensions, FlipHorizontal, FlipVertical, Image, ImagePosition, ImageRotation, Transparency | OnSelect |
| [Import](pages/Import.md) |  | Text | OnSelect |
| [Label](pages/Label.md) |  | AutoHeight, Live, Overflow, Role, Text, Wrap | OnSelect |
| [Legend](pages/Legend.md) |  | Items |  |
| [LineChart](pages/LineChart.md) |  | GridStyle, Items, Markers, NumberOfSeries, ShowValues, XLabelAngle, YAxisMax, YAxisMin, YLabelAngle | OnSelect |
| [ListBox](pages/ListBox.md) |  | Default, ItemPaddingLeft, Items, Reset, SelectMultiple | OnChange, OnSelect |
| [Lookup](pages/Lookup.md) |  | AllowEmptySelection, DataField, DataSource, Default, DisplayFields, Reset, Valid | OnChange, OnSelect |
| [Microphone](pages/Microphone.md) |  | Image, ImagePosition, Mic, Reset | OnSelect, OnStart, OnStop |
| [Octagon](pages/Octagon.md) |  |  | OnSelect |
| [PartialCircle](pages/PartialCircle.md) | HalfCircle, QuarterCircle, ThreeQuarterCircle |  | OnSelect |
| [PDFViewer](pages/PDFViewer.md) |  | Document, FindNext, FindPrevious, FindText, Page, Password, ShowControls, ShowPasswordPrompt, Zoom | OnStateChange |
| [PenInput](pages/PenInput.md) |  | Input, Mode, Reset, ShowControls | OnSelect |
| [Pentagon](pages/Pentagon.md) |  |  | OnSelect |
| [PieChart](pages/PieChart.md) |  | Explode, ItemBorderThickness, Items, LabelPosition, ShowLabels | OnSelect |
| [PowerBI](pages/PowerBI.md) |  | AllowNewAPI, DashboardId, LoadPowerBIContent, PowerBIInteractions, Reset, TileUrl, WorkspaceId | OnSelect |
| [Rating](pages/Rating.md) |  | Default, Max, Reset, ShowValue | OnChange, OnSelect |
| [Rectangle](pages/Rectangle.md) |  |  | OnSelect |
| [RichTextEditor](pages/RichTextEditor.md) |  | Default, EnableSpellCheck | OnChange |
| [SalesNavigatorAccount](pages/SalesNavigatorAccount.md) |  | AuthenticationToken, CompanyName, CompanyWebsite, CrmOrganizationId, CrmRecordId, Industry, IsConnectionsTabVisible, IsNewsTabVisible, IsRecommendedLeadsTabVisible, IsTopCardVisible, Location |  |
| [SalesNavigatorLead](pages/SalesNavigatorLead.md) |  | AuthenticationToken, CompanyName, CrmOrganizationId, CrmRecordId, Email, FirstName, IsGetIntroducedTabVisible, IsIcebreakersTabVisible, IsRelatedLeadsTabVisible, IsTopCardVisible, LastName, Title |  |
| [SpeechControl](pages/SpeechControl.md) |  | Text |  |
| [Star](pages/Star.md) | 12Points, 5Points, 6Points, 8Points |  | OnSelect |
| [Timer](pages/Timer.md) |  | AutoPause, AutoStart, Duration, Repeat, Reset, Start, Text | OnSelect, OnTimerEnd, OnTimerStart |
| [Triangle](pages/Triangle.md) | RightAngled |  | OnSelect |
| [TypedDataCard](pages/TypedDataCard.md) | BlankCard, ClassicAllowedValuesNumberEdit, ClassicAllowedValuesStringEdit… (123) |  |  |
| [Video](pages/Video.md) |  | AutoStart, ClosedCaptionsUrl, Image, ImagePosition, Loop, Media, Reset, ShowControls, Start, StartTime | OnEnd, OnPause, OnStart |

## Réalité mixte et IA

Contrôles de réalité mixte, AI Builder et Copilot.

| Contrôle | Variantes | Propriétés | Événements |
|---|---|---|---|
| [AddressInput](pages/AddressInput.md) |  | AddressDataSource, CountrySet, Default, HintText, Language, Latitude, Longitude, SearchResultLimit, SearchWithinRadius | OnAddressSelect, OnChange |
| [AnnotateInMR](pages/AnnotateInMR.md) |  | DisplayType, Text | OnChange, OnMixedRealitySelect |
| [BarcodeReader](pages/BarcodeReader.md) |  | BarcodeType, BeepOnScan, PreferFrontCamera, ScanningMode, ScanningQuality, Text, VibrateOnScan | OnCancel, OnChange, OnScan |
| [BusinessCardReader](pages/BusinessCardReader.md) |  | DefaultImage, ImageDisplayed, ShowControls, Text | OnChange |
| [Chatbot](pages/Chatbot.md) |  | Endpoint, EnvironmentId, HeaderLabel, SchemaName |  |
| [Copilot](pages/Copilot.md) |  | BotSchemaName, DataDescription, Items, UserName | OnChange, OnSelect |
| [CopilotAnswer](pages/CopilotAnswer.md) |  | Items, LoadingMode, Question, Title |  |
| [FormProcessor](pages/FormProcessor.md) |  | DefaultImage, ImageDisplayed, ModelId, ShowBoundingBoxes, ShowConfidence, ShowControls, Text | OnChange |
| [Map](pages/Map.md) |  | AddressDataSource, Clustering, Compass, CurrentLocation, CurrentLocationLatitude, CurrentLocationLongitude, DefaultLatitude, DefaultLocation, DefaultLongitude, DefaultZoomLevel, InfoCards, Items, ItemsAddresses, ItemsColors, ItemsIcons, ItemsLabels, ItemsLatitudes, ItemsLongitudes, MapStyle, Pitch, RouteMaintainOrder, RouteOptimization, RouteTravelMode, RouteWaypointsAddresses, RouteWaypointsLabels, RouteWaypointsLatitudes, RouteWaypointsLongitudes, RouteWaypoints_Items, SatelliteView, ShapeColors, ShapeDrawing, ShapeEditingDeleting, ShapeGeoJSONObjects, ShapeLabels, Shapes_Items, ShowRoutePins, ShowShapeLabels, ShowShapes, Transparency, UseRouting, Zoom | OnChange, OnItemsChange, OnLoad, OnMapClick, OnRouteDirectionChange, OnSelect, OnShapeCreated, OnShapeDeleted, OnShapeEdited, OnShapeSelected |
| [MeasureInMR](pages/MeasureInMR.md) |  | BoxDraw, DisplayType, EnableShadows, Items, ItemsBoxDraw, ItemsLabels, ItemsMeasurementType, MeasurementType, Text, Units | OnChange, OnMixedRealitySelect, OnSelect |
| [ObjectDetector](pages/ObjectDetector.md) |  | DefaultImage, ImageDisplayed, LabelFontSize, LabelFontWeight, LabelVisible, ModelId, ShowBoundingBoxes, ShowControls, Text | OnChange |
| [ReceiptProcessor](pages/ReceiptProcessor.md) |  | DefaultImage, ImageDisplayed, ShowBoundingBoxes, ShowControls, Text | OnChange |
| [TextRecognizer](pages/TextRecognizer.md) |  | DefaultImage, ImageDisplayed, ShowBoundingBoxes, ShowControls, Text | OnChange |
| [ViewIn3D](pages/ViewIn3D.md) |  | AltText, Items, MaxPins, ObjectDepth, ObjectHeight, ObjectWidth, PinsX, PinsY, PinsZ, ShowPins, ShowReset, Source, Units | OnChange, OnModelLoad, OnSelect |
| [ViewInMR](pages/ViewInMR.md) |  | AltText, DisplayType, EnableMarkerDetection, EnableOcclusion, EnableShadows, Items, ItemsLabel, ItemsObjectDepth, ItemsObjectHeight, ItemsObjectWidth, ItemsSource, ItemsThumbnail, ObjectDepth, ObjectHeight, ObjectWidth, Source, Text, Units | OnChange, OnMixedRealitySelect, OnSelect |
| [ViewShapeInMR](pages/ViewShapeInMR.md) |  | AltText, DisplayType, EnableMarkerDetection, EnableOcclusion, EnableShadows, ShapeDepth, ShapeHeight, ShapeWidth, Text, Units | OnChange, OnMixedRealitySelect |
