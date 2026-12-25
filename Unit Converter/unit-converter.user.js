// ==UserScript==
// @name         Universal Unit Converter
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.0.0
// @description  Select any measurement on any webpage and click the floating converter pill (or press Alt+U) to view a full conversion table above the text.
// @author       Hamza Bellouch
// @homepageURL  https://github.com/hamzabellouch/scripts
// @supportURL   https://github.com/hamzabellouch/scripts/issues
// @updateURL    https://raw.githubusercontent.com/hamzabellouch/scripts/main/Unit%20Converter/unit-converter.user.js
// @downloadURL  https://raw.githubusercontent.com/hamzabellouch/scripts/main/Unit%20Converter/unit-converter.user.js
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // 1. Unit Categories & Conversion Definitions
    // Linear units use factor relative to a base unit. Temperature uses custom functions.
    const CATEGORIES = {
        length: {
            label: 'Length / Distance',
            units: [
                { id: 'nm', name: 'Nanometer (nm)', factor: 1e-9, aliases: ['nm', 'nanometer', 'nanometers', 'نانومتر'] },
                { id: 'mm', name: 'Millimeter (mm)', factor: 0.001, aliases: ['mm', 'millimeter', 'millimeters', 'millimetre', 'millimetres', 'مم', 'ملم', 'مليمتر'] },
                { id: 'cm', name: 'Centimeter (cm)', factor: 0.01, aliases: ['cm', 'centimeter', 'centimeters', 'centimetre', 'centimetres', 'سم', 'سنتيمتر'] },
                { id: 'm', name: 'Meter (m)', factor: 1, aliases: ['m', 'meter', 'meters', 'metre', 'metres', 'متر', 'م'] },
                { id: 'km', name: 'Kilometer (km)', factor: 1000, aliases: ['km', 'kilometer', 'kilometers', 'kilometre', 'kilometres', 'كم', 'كيلومتر'] },
                { id: 'in', name: 'Inch (in)', factor: 0.0254, aliases: ['in', 'inch', 'inches', 'بوصة', 'إنش', 'انش'] },
                { id: 'ft', name: 'Foot (ft)', factor: 0.3048, aliases: ['ft', 'foot', 'feet', 'قدم'] },
                { id: 'yd', name: 'Yard (yd)', factor: 0.9144, aliases: ['yd', 'yard', 'yards', 'ياردة'] },
                { id: 'mi', name: 'Mile (mi)', factor: 1609.344, aliases: ['mi', 'mile', 'miles', 'ميل'] },
                { id: 'nmi', name: 'Nautical Mile (nmi)', factor: 1852, aliases: ['nmi', 'nautical mile', 'nautical miles'] }
            ]
        },
        weight: {
            label: 'Weight / Mass',
            units: [
                { id: 'mg', name: 'Milligram (mg)', factor: 0.000001, aliases: ['mg', 'milligram', 'milligrams', 'مجم', 'ملغ'] },
                { id: 'g', name: 'Gram (g)', factor: 0.001, aliases: ['g', 'gram', 'grams', 'gm', 'جم', 'غ', 'غرام', 'جرام'] },
                { id: 'kg', name: 'Kilogram (kg)', factor: 1, aliases: ['kg', 'kgs', 'kilogram', 'kilograms', 'كجم', 'كغ', 'كيلوغرام', 'كيلو'] },
                { id: 't', name: 'Metric Ton (t)', factor: 1000, aliases: ['t', 'ton', 'tons', 'tonne', 'tonnes', 'طن'] },
                { id: 'oz', name: 'Ounce (oz)', factor: 0.028349523125, aliases: ['oz', 'ounce', 'ounces', 'أونصة', 'اونصة', 'أوقية'] },
                { id: 'lb', name: 'Pound (lb)', factor: 0.45359237, aliases: ['lb', 'lbs', 'pound', 'pounds', 'باوند', 'رطل'] },
                { id: 'st', name: 'Stone (st)', factor: 6.35029318, aliases: ['st', 'stone', 'stones'] }
            ]
        },
        temperature: {
            label: 'Temperature',
            isTemp: true,
            units: [
                {
                    id: 'C',
                    name: 'Celsius (°C)',
                    aliases: ['°c', '℃', 'c', 'celsius', 'centigrade', 'سيلسيوس', 'مئوية', 'مئوي'],
                    toBase: (v) => v,
                    fromBase: (v) => v
                },
                {
                    id: 'F',
                    name: 'Fahrenheit (°F)',
                    aliases: ['°f', '℉', 'f', 'fahrenheit', 'فهرنهايت'],
                    toBase: (v) => (v - 32) * (5 / 9),
                    fromBase: (v) => v * (9 / 5) + 32
                },
                {
                    id: 'K',
                    name: 'Kelvin (K)',
                    aliases: ['k', 'kelvin', 'كلفن'],
                    toBase: (v) => v - 273.15,
                    fromBase: (v) => v + 273.15
                }
            ]
        },
        power: {
            label: 'Power',
            units: [
                { id: 'mW', name: 'Milliwatt (mW)', factor: 0.001, aliases: ['milliwatt', 'milliwatts'], caseSensitiveAliases: ['mW'] },
                { id: 'W', name: 'Watt (W)', factor: 1, aliases: ['w', 'watt', 'watts', 'واط', 'وات'] },
                { id: 'kW', name: 'Kilowatt (kW)', factor: 1000, aliases: ['kw', 'kilowatt', 'kilowatts', 'كيلوواط', 'كيلووات'] },
                { id: 'MW', name: 'Megawatt (MW)', factor: 1000000, aliases: ['megawatt', 'megawatts', 'ميجاواط'], caseSensitiveAliases: ['MW'] },
                { id: 'hp', name: 'Horsepower (hp)', factor: 745.699872, aliases: ['hp', 'horsepower', 'حصان'] },
                { id: 'btuh', name: 'BTU/h', factor: 0.29307107, aliases: ['btu/h', 'btuh'] }
            ]
        },
        energy: {
            label: 'Energy',
            units: [
                { id: 'J', name: 'Joule (J)', factor: 1, aliases: ['j', 'joule', 'joules', 'جول'] },
                { id: 'kJ', name: 'Kilojoule (kJ)', factor: 1000, aliases: ['kj', 'kilojoule', 'kilojoules', 'كيلوجول'] },
                { id: 'cal', name: 'Calorie (cal)', factor: 4.184, aliases: ['cal', 'calorie', 'calories', 'سعرة'] },
                { id: 'kcal', name: 'Kilocalorie (kcal)', factor: 4184, aliases: ['kcal', 'kilocalorie', 'kilocalories'] },
                { id: 'Wh', name: 'Watt-hour (Wh)', factor: 3600, aliases: ['wh', 'watt-hour', 'watthour'] },
                { id: 'kWh', name: 'Kilowatt-hour (kWh)', factor: 3600000, aliases: ['kwh', 'kilowatt-hour', 'كيلوواط ساعة'] },
                { id: 'BTU', name: 'BTU', factor: 1055.05585, aliases: ['btu'] },
                { id: 'eV', name: 'Electronvolt (eV)', factor: 1.602176634e-19, aliases: ['ev', 'electronvolt', 'electronvolts'] },
                { id: 'keV', name: 'Kiloelectronvolt (keV)', factor: 1.602176634e-16, aliases: ['kev'] },
                { id: 'MeV', name: 'Megaelectronvolt (MeV)', factor: 1.602176634e-13, aliases: ['mev'] },
                { id: 'GeV', name: 'Gigaelectronvolt (GeV)', factor: 1.602176634e-10, aliases: ['gev'] }
            ]
        },
        speed: {
            label: 'Speed',
            units: [
                { id: 'mps', name: 'm/s', factor: 1, aliases: ['m/s', 'mps'] },
                { id: 'kmh', name: 'km/h', factor: 1 / 3.6, aliases: ['km/h', 'kph', 'kmh', 'كم/س'] },
                { id: 'mph', name: 'mph', factor: 0.44704, aliases: ['mph', 'ميل/س'] },
                { id: 'kn', name: 'Knots (kn)', factor: 0.514444, aliases: ['kn', 'kt', 'kts', 'knot', 'knots', 'عقدة'] },
                { id: 'fps', name: 'ft/s', factor: 0.3048, aliases: ['ft/s', 'fps'] }
            ]
        },
        volume: {
            label: 'Volume',
            units: [
                { id: 'ml', name: 'Milliliter (mL)', factor: 0.001, aliases: ['ml', 'milliliter', 'milliliters', 'millilitre', 'مل', 'ملل'] },
                { id: 'L', name: 'Liter (L)', factor: 1, aliases: ['l', 'liter', 'liters', 'litre', 'litres', 'لتر'] },
                { id: 'm3', name: 'Cubic Meter (m³)', factor: 1000, aliases: ['m3', 'm³', 'cubic meter', 'cubic meters'] },
                { id: 'tsp', name: 'Teaspoon (tsp)', factor: 0.00492892, aliases: ['tsp', 'teaspoon', 'teaspoons'] },
                { id: 'tbsp', name: 'Tablespoon (tbsp)', factor: 0.0147868, aliases: ['tbsp', 'tablespoon', 'tablespoons'] },
                { id: 'floz', name: 'Fluid Ounce (fl oz)', factor: 0.0295735, aliases: ['fl oz', 'fl. oz', 'floz', 'fluid ounce'] },
                { id: 'cup', name: 'Cup (US)', factor: 0.236588, aliases: ['cup', 'cups', 'كوب'] },
                { id: 'pt', name: 'Pint (pt)', factor: 0.473176, aliases: ['pt', 'pint', 'pints'] },
                { id: 'qt', name: 'Quart (qt)', factor: 0.946353, aliases: ['qt', 'quart', 'quarts'] },
                { id: 'gal', name: 'Gallon (gal)', factor: 3.785411784, aliases: ['gal', 'gallon', 'gallons', 'غالون', 'جالون'] }
            ]
        },
        area: {
            label: 'Area',
            units: [
                { id: 'mm2', name: 'mm²', factor: 0.000001, aliases: ['mm2', 'mm²', 'sq mm'] },
                { id: 'cm2', name: 'cm²', factor: 0.0001, aliases: ['cm2', 'cm²', 'sq cm'] },
                { id: 'm2', name: 'm²', factor: 1, aliases: ['m2', 'm²', 'sq m', 'sqm', 'م2', 'م²'] },
                { id: 'km2', name: 'km²', factor: 1000000, aliases: ['km2', 'km²', 'sq km', 'كم2', 'كم²'] },
                { id: 'ha', name: 'Hectare (ha)', factor: 10000, aliases: ['ha', 'hectare', 'hectares', 'هكتار'] },
                { id: 'ac', name: 'Acre', factor: 4046.8564224, aliases: ['ac', 'acre', 'acres', 'فدان'] },
                { id: 'ft2', name: 'ft² (sq ft)', factor: 0.09290304, aliases: ['ft2', 'ft²', 'sq ft', 'sqft'] },
                { id: 'mi2', name: 'mi² (sq mi)', factor: 2589988.110336, aliases: ['mi2', 'mi²', 'sq mi', 'sqmi'] }
            ]
        },
        data: {
            label: 'Digital Storage',
            units: [
                { id: 'bit', name: 'Bit (b)', factor: 0.125, aliases: ['bit', 'bits', 'بت'] },
                { id: 'Kb', name: 'Kilobit (Kb)', factor: 128, aliases: ['kilobit', 'kilobits'], caseSensitiveAliases: ['Kb', 'Kbit'] },
                { id: 'Mb', name: 'Megabit (Mb)', factor: 131072, aliases: ['megabit', 'megabits'], caseSensitiveAliases: ['Mb', 'Mbit'] },
                { id: 'Gb', name: 'Gigabit (Gb)', factor: 134217728, aliases: ['gigabit', 'gigabits'], caseSensitiveAliases: ['Gb', 'Gbit'] },
                { id: 'B', name: 'Byte (B)', factor: 1, aliases: ['byte', 'bytes', 'بايت'], caseSensitiveAliases: ['B'] },
                { id: 'KB', name: 'Kilobyte (KB)', factor: 1024, aliases: ['kilobyte', 'kilobytes', 'كيلوبايت'], caseSensitiveAliases: ['KB'] },
                { id: 'MB', name: 'Megabyte (MB)', factor: 1048576, aliases: ['megabyte', 'megabytes', 'ميجابايت'], caseSensitiveAliases: ['MB'] },
                { id: 'GB', name: 'Gigabyte (GB)', factor: 1073741824, aliases: ['gigabyte', 'gigabytes', 'جيجابايت'], caseSensitiveAliases: ['GB'] },
                { id: 'TB', name: 'Terabyte (TB)', factor: 1099511627776, aliases: ['tb', 'terabyte', 'terabytes', 'تيرابايت'] },
                { id: 'PB', name: 'Petabyte (PB)', factor: 1125899906842624, aliases: ['pb', 'petabyte', 'petabytes'] }
            ]
        },
        dataRate: {
            label: 'Data Transfer Rate',
            units: [
                { id: 'bps', name: 'bps', factor: 1, aliases: ['bps', 'bit/s'], caseSensitiveAliases: ['b/s'] },
                { id: 'Kbps', name: 'Kbps', factor: 1000, aliases: ['kbps', 'kbit/s'], caseSensitiveAliases: ['Kb/s', 'kb/s'] },
                { id: 'Mbps', name: 'Mbps', factor: 1000000, aliases: ['mbps', 'mbit/s'], caseSensitiveAliases: ['Mb/s', 'mb/s'] },
                { id: 'Gbps', name: 'Gbps', factor: 1000000000, aliases: ['gbps', 'gbit/s'], caseSensitiveAliases: ['Gb/s', 'gb/s'] },
                { id: 'B/s', name: 'B/s', factor: 8, aliases: [], caseSensitiveAliases: ['B/s'] },
                { id: 'KB/s', name: 'KB/s', factor: 8000, aliases: [], caseSensitiveAliases: ['KB/s'] },
                { id: 'MB/s', name: 'MB/s', factor: 8000000, aliases: [], caseSensitiveAliases: ['MB/s'] },
                { id: 'GB/s', name: 'GB/s', factor: 8000000000, aliases: [], caseSensitiveAliases: ['GB/s'] }
            ]
        },
        pressure: {
            label: 'Pressure',
            units: [
                { id: 'Pa', name: 'Pascal (Pa)', factor: 1, aliases: ['pa', 'pascal', 'pascals', 'باسكال'] },
                { id: 'kPa', name: 'Kilopascal (kPa)', factor: 1000, aliases: ['kpa', 'kilopascal', 'كيلوباسكال'] },
                { id: 'MPa', name: 'Megapascal (MPa)', factor: 1000000, aliases: ['mpa', 'megapascal'] },
                { id: 'bar', name: 'Bar', factor: 100000, aliases: ['bar', 'bars', 'بار'] },
                { id: 'psi', name: 'PSI', factor: 6894.75729, aliases: ['psi'] },
                { id: 'atm', name: 'Atmosphere (atm)', factor: 101325, aliases: ['atm', 'atmosphere'] },
                { id: 'mmHg', name: 'mmHg', factor: 133.322387, aliases: ['mmhg'] }
            ]
        },
        time: {
            label: 'Time',
            units: [
                { id: 'ms', name: 'Millisecond (ms)', factor: 0.001, aliases: ['ms', 'millisecond', 'milliseconds'] },
                { id: 's', name: 'Second (s)', factor: 1, aliases: ['s', 'sec', 'secs', 'second', 'seconds', 'ثانية', 'ثوان'] },
                { id: 'min', name: 'Minute (min)', factor: 60, aliases: ['min', 'mins', 'minute', 'minutes', 'دقيقة', 'دقائق'] },
                { id: 'h', name: 'Hour (hr)', factor: 3600, aliases: ['h', 'hr', 'hrs', 'hour', 'hours', 'ساعة', 'ساعات'] },
                { id: 'day', name: 'Day', factor: 86400, aliases: ['day', 'days', 'يوم', 'أيام'] },
                { id: 'wk', name: 'Week', factor: 604800, aliases: ['wk', 'wks', 'week', 'weeks', 'أسبوع', 'أسابيع'] },
                { id: 'yr', name: 'Year', factor: 31536000, aliases: ['yr', 'yrs', 'year', 'years', 'سنة', 'سنوات'] }
            ]
        },
        angles: {
            label: 'Angles (Math)',
            units: [
                { id: 'deg', name: 'Degree (°)', factor: 1, aliases: ['°', 'deg', 'degree', 'degrees', 'درجة'] },
                { id: 'rad', name: 'Radian (rad)', factor: 180 / Math.PI, aliases: ['rad', 'radian', 'radians', 'راديان'] },
                { id: 'grad', name: 'Gradian (grad)', factor: 0.9, aliases: ['grad', 'gradian', 'gradians'] },
                { id: 'arcmin', name: 'Arcminute (′)', factor: 1 / 60, aliases: ['arcmin', 'arcminute', 'arcminutes'] },
                { id: 'arcsec', name: 'Arcsecond (″)', factor: 1 / 3600, aliases: ['arcsec', 'arcsecond', 'arcseconds'] }
            ]
        },
        frequency: {
            label: 'Frequency (Physics)',
            units: [
                { id: 'Hz', name: 'Hertz (Hz)', factor: 1, aliases: ['hz', 'hertz', 'هرتز'] },
                { id: 'kHz', name: 'Kilohertz (kHz)', factor: 1000, aliases: ['khz', 'kilohertz', 'كيلوهرتز'] },
                { id: 'MHz', name: 'Megahertz (MHz)', factor: 1000000, aliases: ['mhz', 'megahertz', 'ميجاهرتز'] },
                { id: 'GHz', name: 'Gigahertz (GHz)', factor: 1000000000, aliases: ['ghz', 'gigahertz', 'جيجاهرتز'] },
                { id: 'RPM', name: 'RPM', factor: 1 / 60, aliases: ['rpm'] }
            ]
        },
        force: {
            label: 'Force (Physics)',
            units: [
                { id: 'N', name: 'Newton (N)', factor: 1, aliases: ['newton', 'newtons', 'نيوتن'], caseSensitiveAliases: ['N'] },
                { id: 'kN', name: 'Kilonewton (kN)', factor: 1000, aliases: ['kilonewton', 'kilonewtons', 'كيلونيوتن'], caseSensitiveAliases: ['kN'] },
                { id: 'kgf', name: 'Kilogram-force (kgf)', factor: 9.80665, aliases: ['kgf'] },
                { id: 'lbf', name: 'Pound-force (lbf)', factor: 4.4482216, aliases: ['lbf'] },
                { id: 'dyn', name: 'Dyne (dyn)', factor: 0.00001, aliases: ['dyn', 'dyne', 'dynes'] }
            ]
        },
        torque: {
            label: 'Torque (Mechanics)',
            units: [
                { id: 'N·m', name: 'Newton-meter (N·m)', factor: 1, aliases: ['n·m', 'n*m', 'n-m'] },
                { id: 'kN·m', name: 'kN·m', factor: 1000, aliases: ['kn·m', 'kn*m', 'kn-m'] },
                { id: 'ft·lb', name: 'Foot-pound (ft·lb)', factor: 1.355818, aliases: ['ft·lb', 'ft-lb', 'ft·lbs', 'ft-lbs'] },
                { id: 'in·lb', name: 'Inch-pound (in·lb)', factor: 0.112985, aliases: ['in·lb', 'in-lb', 'in·lbs', 'in-lbs'] }
            ]
        },
        density: {
            label: 'Density (Chem / Phys)',
            units: [
                { id: 'kg/m³', name: 'kg/m³', factor: 1, aliases: ['kg/m3', 'kg/m³'] },
                { id: 'g/cm³', name: 'g/cm³', factor: 1000, aliases: ['g/cm3', 'g/cm³', 'g/cc'] },
                { id: 'g/mL', name: 'g/mL', factor: 1000, aliases: ['g/ml'] },
                { id: 'lb/ft³', name: 'lb/ft³', factor: 16.018463, aliases: ['lb/ft3', 'lb/ft³'] }
            ]
        },
        concentration: {
            label: 'Concentration (Chem)',
            units: [
                { id: 'mol/L', name: 'mol/L (M)', factor: 1, aliases: ['mol/l', 'molar'] },
                { id: 'mmol/L', name: 'mmol/L (mM)', factor: 0.001, aliases: ['mmol/l'] },
                { id: 'µmol/L', name: 'µmol/L (µM)', factor: 0.000001, aliases: ['umol/l', 'µmol/l'] },
                { id: 'ppm', name: 'ppm (mg/L)', factor: 0.001, aliases: ['ppm'] },
                { id: 'ppb', name: 'ppb (µg/L)', factor: 0.000001, aliases: ['ppb'] }
            ]
        },
        charge: {
            label: 'Electric Charge',
            units: [
                { id: 'C', name: 'Coulomb (C)', factor: 1, aliases: ['coulomb', 'coulombs', 'كولوم'] },
                { id: 'mAh', name: 'Milliamp-hour (mAh)', factor: 3.6, aliases: ['mah'] },
                { id: 'Ah', name: 'Amp-hour (Ah)', factor: 3600, aliases: ['ah'] }
            ]
        },
        illuminance: {
            label: 'Illuminance (Optics)',
            units: [
                { id: 'lx', name: 'Lux (lx)', factor: 1, aliases: ['lx', 'lux', 'لوكس'] },
                { id: 'fc', name: 'Foot-candle (fc)', factor: 10.76391, aliases: ['fc', 'foot-candle', 'footcandle'] }
            ]
        },
        magnetic: {
            label: 'Magnetic Flux (Physics)',
            units: [
                { id: 'T', name: 'Tesla (T)', factor: 1, aliases: ['tesla', 'teslas', 'تسلا'], caseSensitiveAliases: ['T'] },
                { id: 'mT', name: 'Millitesla (mT)', factor: 0.001, aliases: ['millitesla'], caseSensitiveAliases: ['mT'] },
                { id: 'µT', name: 'Microtesla (µT)', factor: 0.000001, aliases: ['ut', 'µt', 'microtesla'] },
                { id: 'G', name: 'Gauss (G)', factor: 0.0001, aliases: ['gauss', 'جاوس'] }
            ]
        },
        radioactivity: {
            label: 'Radioactivity (Physics)',
            units: [
                { id: 'Bq', name: 'Becquerel (Bq)', factor: 1, aliases: ['bq', 'becquerel'] },
                { id: 'kBq', name: 'Kilobecquerel (kBq)', factor: 1000, aliases: ['kbq'] },
                { id: 'MBq', name: 'Megabecquerel (MBq)', factor: 1000000, aliases: ['mbq'] },
                { id: 'Ci', name: 'Curie (Ci)', factor: 3.7e10, aliases: ['ci', 'curie', 'curies'] },
                { id: 'mCi', name: 'Millicurie (mCi)', factor: 3.7e7, aliases: ['mci'] }
            ]
        },
        fuel: {
            label: 'Fuel Economy',
            isCustom: true,
            units: [
                {
                    id: 'km/L',
                    name: 'km/L',
                    aliases: ['km/l'],
                    toBase: (v) => v,
                    fromBase: (v) => v
                },
                {
                    id: 'L/100km',
                    name: 'L/100km',
                    aliases: ['l/100km'],
                    toBase: (v) => (v === 0 ? Infinity : v > 0 ? 100 / v : NaN),
                    fromBase: (v) => (v === Infinity ? 0 : v === 0 ? Infinity : v > 0 ? 100 / v : NaN)
                },
                {
                    id: 'mpg (US)',
                    name: 'mpg (US)',
                    aliases: ['mpg'],
                    toBase: (v) => v * 0.4251437,
                    fromBase: (v) => v / 0.4251437
                },
                {
                    id: 'mpg (UK)',
                    name: 'mpg (UK)',
                    aliases: ['mpg uk'],
                    toBase: (v) => v * 0.3540062,
                    fromBase: (v) => v / 0.3540062
                }
            ]
        }
    };

    // Build fast lookup tables sorted by alias length (longest first)
    const exactLookup = new Map();
    const lowerLookup = new Map();
    const allAliases = [];

    for (const [catKey, cat] of Object.entries(CATEGORIES)) {
        for (const unit of cat.units) {
            if (unit.caseSensitiveAliases) {
                for (const alias of unit.caseSensitiveAliases) {
                    exactLookup.set(alias, { catKey, unit });
                    allAliases.push(alias);
                }
            }
            for (const alias of unit.aliases) {
                lowerLookup.set(alias.toLowerCase(), { catKey, unit });
                allAliases.push(alias);
            }
        }
    }

    const uniqueAliases = Array.from(new Set(allAliases)).sort((a, b) => b.length - a.length);
    const escapedAliases = uniqueAliases.map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const UNIT_REGEX = new RegExp(
        `(^|[\\s(])(-?\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|-?\\d+(?:\\.\\d+)?)\\s*(${escapedAliases.join('|')})(?=$|[\\s),.;:!?،؛؟])`,
        'i'
    );

    /**
     * Parses a selected string for a number + unit. Returns null if not recognized.
     */
    function parseMeasurement(text) {
        if (!text || text.length > 80) return null;
        const match = text.trim().match(UNIT_REGEX);
        if (!match) return null;

        const rawNum = match[2].replace(/,/g, '');
        const value = parseFloat(rawNum);
        if (Number.isNaN(value)) return null;

        const rawUnit = match[3];
        const found = exactLookup.get(rawUnit) || lowerLookup.get(rawUnit.toLowerCase());
        if (!found) return null;

        return {
            value,
            rawText: `${match[2]} ${rawUnit}`,
            catKey: found.catKey,
            sourceUnit: found.unit
        };
    }

    /**
     * Formats converted numbers cleanly without ugly floating-point noise.
     * Preserves very small positive values (e.g. eV -> J) in scientific notation.
     */
    function formatConverted(num) {
        if (Number.isNaN(num)) return '—';
        if (!Number.isFinite(num)) return num > 0 ? '∞' : '-∞';
        if (num === 0) return '0';
        const abs = Math.abs(num);
        if (abs >= 1000000 || abs < 0.0001) {
            return Number(num.toPrecision(5)).toString();
        }
        return Number(num.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
    }

    /**
     * Computes all conversions in the same category.
     */
    function computeConversions(parsed) {
        const cat = CATEGORIES[parsed.catKey];
        if (!cat) return [];

        if (cat.isTemp || cat.isCustom) {
            const baseVal = parsed.sourceUnit.toBase(parsed.value);
            return cat.units.map((u) => ({
                id: u.id,
                name: u.name,
                formatted: formatConverted(u.fromBase(baseVal)),
                isSource: u.id === parsed.sourceUnit.id
            }));
        }

        const baseVal = parsed.value * parsed.sourceUnit.factor;
        return cat.units.map((u) => ({
            id: u.id,
            name: u.name,
            formatted: formatConverted(baseVal / u.factor),
            isSource: u.id === parsed.sourceUnit.id
        }));
    }

    // 2. Shadow DOM UI (Floating Trigger Pill + Conversion Table Popover)
    let hostEl = null;
    let triggerBtn = null;
    let popoverEl = null;
    let lastParsed = null;
    let lastRect = null;
    let selectionTimer = null;

    function ensureUI() {
        if (hostEl) return;

        hostEl = document.createElement('div');
        hostEl.setAttribute('data-uuc-host', 'true');
        hostEl.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;';

        const shadow = hostEl.attachShadow({ mode: 'closed' });
        const style = document.createElement('style');
        style.textContent = `
            .uuc-trigger {
                pointer-events: auto;
                position: fixed;
                display: none;
                align-items: center;
                gap: 5px;
                padding: 5px 10px;
                border: 1px solid rgba(0, 0, 0, 0.12);
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.94);
                color: #111827;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                font-size: 12px;
                font-weight: 600;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
                backdrop-filter: blur(8px);
                cursor: pointer;
                user-select: none;
                transition: transform 0.12s ease;
            }
            .uuc-trigger:hover {
                transform: translateY(-1px);
            }
            .uuc-popover {
                pointer-events: auto;
                position: fixed;
                display: none;
                flex-direction: column;
                min-width: 240px;
                max-width: 320px;
                max-height: 320px;
                border-radius: 12px;
                border: 1px solid rgba(0, 0, 0, 0.12);
                background: rgba(255, 255, 255, 0.97);
                color: #111827;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                font-size: 12.5px;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(12px);
                overflow: hidden;
            }
            .uuc-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 9px 12px;
                border-bottom: 1px solid rgba(0, 0, 0, 0.08);
                font-weight: 600;
                font-size: 12px;
                background: rgba(0, 0, 0, 0.03);
            }
            .uuc-close {
                border: none;
                background: transparent;
                color: inherit;
                opacity: 0.55;
                font-size: 16px;
                line-height: 1;
                cursor: pointer;
                padding: 0 4px;
            }
            .uuc-close:hover {
                opacity: 1;
            }
            .uuc-table-wrap {
                overflow-y: auto;
                padding: 4px 0;
            }
            table {
                width: 100%;
                border-collapse: collapse;
            }
            tr {
                cursor: pointer;
                transition: background 0.12s ease;
            }
            tr:hover {
                background: rgba(59, 130, 246, 0.08);
            }
            tr.uuc-source {
                background: rgba(59, 130, 246, 0.12);
                font-weight: 600;
            }
            td {
                padding: 6px 12px;
                border-bottom: 1px solid rgba(0, 0, 0, 0.04);
            }
            td.uuc-val {
                text-align: right;
                font-variant-numeric: tabular-nums;
                font-weight: 600;
                color: #2563eb;
            }
            .uuc-hint {
                padding: 5px 12px;
                font-size: 10.5px;
                opacity: 0.55;
                text-align: center;
                border-top: 1px solid rgba(0, 0, 0, 0.06);
            }
            @media (prefers-color-scheme: dark) {
                .uuc-trigger, .uuc-popover {
                    background: rgba(24, 24, 27, 0.95);
                    color: #f3f4f6;
                    border-color: rgba(255, 255, 255, 0.14);
                    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
                }
                .uuc-header {
                    background: rgba(255, 255, 255, 0.04);
                    border-bottom-color: rgba(255, 255, 255, 0.08);
                }
                td {
                    border-bottom-color: rgba(255, 255, 255, 0.05);
                }
                td.uuc-val {
                    color: #60a5fa;
                }
                .uuc-hint {
                    border-top-color: rgba(255, 255, 255, 0.08);
                }
            }
        `;

        triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.className = 'uuc-trigger';
        triggerBtn.textContent = '⇄ Convert';
        triggerBtn.title = 'Show unit conversion table (Alt+U)';

        triggerBtn.addEventListener('mousedown', (e) => e.preventDefault());
        triggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (lastParsed && lastRect) {
                showPopover(lastParsed, lastRect);
            }
        });

        popoverEl = document.createElement('div');
        popoverEl.className = 'uuc-popover';
        popoverEl.addEventListener('mousedown', (e) => e.stopPropagation());
        popoverEl.addEventListener('mouseup', (e) => e.stopPropagation());
        popoverEl.addEventListener('click', (e) => e.stopPropagation());

        shadow.appendChild(style);
        shadow.appendChild(triggerBtn);
        shadow.appendChild(popoverEl);
        document.documentElement.appendChild(hostEl);
    }

    function hideTrigger() {
        if (triggerBtn) triggerBtn.style.display = 'none';
    }

    function hidePopover() {
        if (popoverEl) popoverEl.style.display = 'none';
    }

    function hideAll() {
        hideTrigger();
        hidePopover();
        lastParsed = null;
        lastRect = null;
    }

    function positionElementAbove(el, rect, widthFallback = 100, heightFallback = 32) {
        const margin = 8;
        const elWidth = el.offsetWidth || widthFallback;
        const elHeight = el.offsetHeight || heightFallback;

        let left = rect.left + (rect.width - elWidth) / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - elWidth - 8));

        let top = rect.top - elHeight - margin;
        if (top < 8) {
            top = rect.bottom + margin;
        }

        el.style.left = `${Math.round(left)}px`;
        el.style.top = `${Math.round(top)}px`;
    }

    function showTrigger(parsed, rect) {
        ensureUI();
        if (popoverEl && popoverEl.style.display === 'flex') return;
        lastParsed = parsed;
        lastRect = rect;

        triggerBtn.style.display = 'inline-flex';
        positionElementAbove(triggerBtn, rect, 90, 28);
    }

    function showPopover(parsed, rect) {
        ensureUI();
        hideTrigger();

        const cat = CATEGORIES[parsed.catKey];
        const rows = computeConversions(parsed);

        popoverEl.replaceChildren();

        const header = document.createElement('div');
        header.className = 'uuc-header';
        const title = document.createElement('span');
        title.textContent = `${cat.label} — ${parsed.rawText}`;
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'uuc-close';
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', hidePopover);
        header.appendChild(title);
        header.appendChild(closeBtn);

        const wrap = document.createElement('div');
        wrap.className = 'uuc-table-wrap';
        const table = document.createElement('table');

        for (const row of rows) {
            const tr = document.createElement('tr');
            if (row.isSource) tr.className = 'uuc-source';

            const tdName = document.createElement('td');
            tdName.textContent = row.name;

            const tdVal = document.createElement('td');
            tdVal.className = 'uuc-val';
            tdVal.textContent = row.formatted;

            tr.appendChild(tdName);
            tr.appendChild(tdVal);

            tr.addEventListener('click', () => {
                const textToCopy = `${row.formatted} ${row.id}`;
                const showStatus = (label) => {
                    tdVal.textContent = label;
                    setTimeout(() => {
                        tdVal.textContent = row.formatted;
                    }, 700);
                };

                const fallbackCopy = () => {
                    try {
                        const ta = document.createElement('textarea');
                        ta.value = textToCopy;
                        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
                        document.body.appendChild(ta);
                        ta.select();
                        const ok = document.execCommand('copy');
                        ta.remove();
                        showStatus(ok ? 'Copied!' : 'Failed');
                    } catch {
                        showStatus('Failed');
                    }
                };

                if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                    navigator.clipboard.writeText(textToCopy)
                        .then(() => showStatus('Copied!'))
                        .catch(fallbackCopy);
                } else {
                    fallbackCopy();
                }
            });

            table.appendChild(tr);
        }

        wrap.appendChild(table);

        const hint = document.createElement('div');
        hint.className = 'uuc-hint';
        hint.textContent = 'Click any row to copy';

        popoverEl.appendChild(header);
        popoverEl.appendChild(wrap);
        popoverEl.appendChild(hint);

        popoverEl.style.display = 'flex';
        positionElementAbove(popoverEl, rect, 260, 220);
    }

    function checkSelection() {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
            hideTrigger();
            return;
        }

        const text = sel.toString().trim();
        const parsed = parseMeasurement(text);
        if (!parsed) {
            hideTrigger();
            return;
        }

        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (!rect || (rect.width === 0 && rect.height === 0)) {
            hideTrigger();
            return;
        }

        showTrigger(parsed, rect);
    }

    document.addEventListener('mouseup', (e) => {
        if (hostEl && (e.target === hostEl || hostEl.contains(e.target))) return;
        clearTimeout(selectionTimer);
        selectionTimer = setTimeout(checkSelection, 50);
    }, { passive: true });

    document.addEventListener('keyup', (e) => {
        if (e.key === 'Escape') {
            hideAll();
            return;
        }
        if (e.altKey && e.key.toLowerCase() === 'u') {
            const sel = window.getSelection();
            const text = sel?.toString().trim() || '';
            const parsed = parseMeasurement(text);
            if (parsed && sel.rangeCount > 0) {
                e.preventDefault();
                showPopover(parsed, sel.getRangeAt(0).getBoundingClientRect());
            }
            return;
        }
        clearTimeout(selectionTimer);
        selectionTimer = setTimeout(checkSelection, 80);
    });

    document.addEventListener('mousedown', (e) => {
        if (hostEl && e.target !== hostEl && !hostEl.contains(e.target)) {
            hidePopover();
        }
    }, true);
})();
