package cn.excalibur.monitor.ui.theme

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Motion tokens (DESIGN.md §4). */
object ExcMotion {
    val standard = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
    const val standardMs = 280
    const val ringMs = 450
    const val sparkMs = 600
    val spring = spring<Float>(dampingRatio = 0.82f, stiffness = Spring.StiffnessMediumLow)
    val sheet = spring<Float>(dampingRatio = 0.9f, stiffness = Spring.StiffnessMediumLow)
}

private fun ExcColors.toScheme() = if (dark) {
    darkColorScheme(
        primary = accentA,
        onPrimary = Color.White,
        primaryContainer = accentA.copy(alpha = 0.18f),
        onPrimaryContainer = text,
        secondary = accentB,
        onSecondary = Color(0xFF04141A),
        background = bg,
        onBackground = text,
        surface = card,
        onSurface = text,
        surfaceVariant = card2,
        onSurfaceVariant = text2,
        outline = stroke,
        outlineVariant = sep,
        error = crit,
        onError = Color.White,
        scrim = Color.Black,
    )
} else {
    lightColorScheme(
        primary = accentA,
        onPrimary = Color.White,
        primaryContainer = accentA.copy(alpha = 0.12f),
        onPrimaryContainer = text,
        secondary = accentB,
        onSecondary = Color.White,
        background = bg,
        onBackground = text,
        surface = card,
        onSurface = text,
        surfaceVariant = card2,
        onSurfaceVariant = text2,
        outline = stroke,
        outlineVariant = sep,
        error = crit,
        onError = Color.White,
        scrim = Color.Black,
    )
}

private fun materialType(t: ExcType) = Typography(
    displayLarge = t.largeTitle,
    displayMedium = t.title1,
    displaySmall = t.title2,
    headlineLarge = t.title2,
    headlineMedium = t.title1,
    headlineSmall = t.title1,
    titleLarge = t.title2,
    titleMedium = t.headline,
    titleSmall = t.subhead,
    bodyLarge = t.body,
    bodyMedium = t.subhead,
    bodySmall = t.footnote,
    labelLarge = t.callout,
    labelMedium = t.footnote,
    labelSmall = t.caption,
)

@Composable
fun ExcTheme(dark: Boolean, content: @Composable () -> Unit) {
    val colors = if (dark) ExcDarkColors else ExcLightColors
    val type = ExcDefaultType
    CompositionLocalProvider(
        LocalExcColors provides colors,
        LocalExcType provides type,
        LocalContentColor provides colors.text,
        LocalTextStyle provides type.body.copy(color = colors.text),
    ) {
        MaterialTheme(
            colorScheme = colors.toScheme(),
            typography = materialType(type),
            shapes = ExcShapes,
            content = content,
        )
    }
}

object ExcTheme {
    val colors: ExcColors
        @Composable
        @ReadOnlyComposable
        get() = LocalExcColors.current

    val type: ExcType
        @Composable
        @ReadOnlyComposable
        get() = LocalExcType.current
}

/** One physical pixel, the only kind of hairline this app draws. */
@Composable
fun hairline(): Dp = with(LocalDensity.current) { (1f / density).dp }

/** Secondary text style helper: apply a colour and keep the token style. */
@Composable
fun TextStyle.tinted(color: Color): TextStyle = copy(color = color)
