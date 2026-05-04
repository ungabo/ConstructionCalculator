# Construction Calculator Suite

Three separated builds of the same construction/carpenter calculator experience:

- `web` - static HTML/CSS/JavaScript site.
- `android` - native Android WebView wrapper with local assets and a no-Gradle APK build script.
- `windows` - compiled .NET 8 WinForms wrapper with local assets.

The UI is one calculator surface with grouped buttons instead of three calculator tabs. The display stays locked at the top of the calculator and the button area scrolls below it when the window is short.

Feature groups:

- Entry / Math - number keys, operators, clear, store/recall, conversion, sqrt, x^2, 1/x, pi, D:M:S, and keyboard entry.
- Units - feet, inches, yards, metric length, pounds, kilograms, tons, and metric tons.
- Stored Measurements - length, width, height, rise, run, pitch, diagonal, and square-up.
- Layout / Geometry - slope, percent grade, drop, stairs, arcs, circles, and compound miter.
- Roof - hip/valley and jack rafters.
- Concrete / Excavation - concrete, footings, columns, loads, cut/fill, existing/proposed, bank, loose, and compacted.
- Wall Materials - studs, blocks, bricks, drywall, and paint.
- Floor / Surface - flooring, tile, custom tile, deck, gravel, and board feet.
- Linear Exterior - fence.
- Memory - M+, average, M1-M3, and tape.
- Settings / Constants - preferences, block size, board width, tile size, grout, coverage, bag yield, load size, shrink, swell, waste, weight-per-volume, and cost.

The `?` button is a latched help mode. When it is on, pressing any other button opens a help overlay and does not alter the calculator display or stored values.

Stored values appear directly on their buttons. For example, after entering `10`, `Feet`, `Length`, the Length button shows `10 ft 0 in`.

Research references used:

- Victor C6000 product/manual page: https://victortech.com/products/advanced-construction-calculator
- Victor C6000 manual table of contents and examples: https://www.manualslib.com/manual/2087349/Victor-C6000.html
- Victor C5000 product/manual page: https://www.victortech.com/product/c5000
- Victor C5000 manual table of contents and examples: https://www.manualslib.com/manual/3334022/Victor-C5000.html
- Calculated Industries HeavyCalc Pro 4325 product page: https://www.calculated.com/mobile/prd144/HeavyCalc-Pro-4325-Construction-Calculator.html
- HeavyCalc Pro 4325 manual table of contents/key definitions: https://www.manualslib.com/products/Calculated-Industries-Heavycalc-Pro-4325-5953675.html
