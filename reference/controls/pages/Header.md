# Header

Famille : Fluent V9.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| IsLogoVisible | Boolean | `true` |
| IsProfilePictureVisible | Boolean | `true` |
| IsTitleVisible | Boolean | `true` |
| Logo | Record |  |
| LogoMaxHeight | Number | `70` |
| LogoTooltip | Text | `"L’image du logo"` |
| Style | Header.Style : Light, Neutral, Primary | `"Primary"` |
| Title | Text | `App.ActiveScreen.Name` |
| TitleFontSize | Number | `20` |
| TitleRole | Text |  |
| UserEmail | Text | `User().Email` |
| UserImage | Record | `User().Image` |
| UserImageAltText | Text | `User().FullName &" profile picture"` |
| UserName | Text | `User().FullName` |

## Événements

OnSelectLogo

## Apparence

Align, BasePaletteColor, BorderColor, BorderRadiusBottomLeft, BorderRadiusBottomRight, BorderRadiusTopLeft, BorderRadiusTopRight, BorderStyle, BorderThickness, ContentLanguage, Fill, Font, FontColor, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
