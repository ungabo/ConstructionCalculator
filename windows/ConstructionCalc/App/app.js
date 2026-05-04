(function () {
  "use strict";

  var state = {
    tab: "construction",
    welcome: true,
    help: false,
    entry: "",
    current: null,
    left: null,
    operator: null,
    awaitingEntry: false,
    justUnit: false,
    compoundLength: null,
    conv: false,
    store: false,
    recall: false,
    lastFeature: "",
    repeatCount: 0,
    dropStep: null,
    memory: 0,
    memoryCount: 0,
    m1: null,
    m2: null,
    m3: null,
    tape: [],
    variables: {
      length: null,
      width: null,
      height: null,
      rise: null,
      run: null,
      diagonal: null,
      pitch: null,
      radius: null,
      arcAngle: null,
      existing: null,
      proposed: null,
      bank: null,
      loose: null,
      compacted: null,
      loadSize: null
    },
    settings: {
      fractionDenominator: 16,
      desiredRiserFt: 7.5 / 12,
      desiredTreadFt: 10 / 12,
      headroomFt: 6 + 8 / 12,
      floorThicknessFt: 10 / 12,
      onCenterFt: 16 / 12,
      blockAreaSqFt: 128 / 144,
      blockLengthFt: 16 / 12,
      faceBrickAreaSqFt: 21 / 144,
      paverBrickAreaSqFt: 32 / 144,
      groutWidthFt: (1 / 8) / 12,
      tileWidthFt: 18 / 12,
      tileHeightFt: 18 / 12,
      paintCoverageSqFt: 350,
      boardWidthFt: 5.5 / 12,
      boardLengthFt: 12,
      wastePct: 10,
      weightPerCuYdTon: 1.5,
      loadSizeCuYd: 8,
      shrinkPct: 5,
      swellPct: 10,
      unitCost: 0,
      concreteBagYieldCuFt: 0.6,
      postSpacingFt: 8
    }
  };

  var buttonGroups = [
    {
      title: "Entry / Math",
      kind: "math",
      buttons: ["on", "clearAll", "back", "conv", "stor", "rcl", "7", "8", "9", "divide", "percent", "4", "5", "6", "multiply", "sqrt", "1", "2", "3", "minus", "square", "0", "decimal", "slash", "plus", "equals", "reciprocal", "pi", "dms"]
    },
    {
      title: "Units",
      kind: "unit",
      buttons: ["ft", "inch", "yd", "meter", "cm", "mm", "lbs", "kg", "tons", "metTons"]
    },
    {
      title: "Stored Measurements",
      kind: "measure",
      buttons: ["length", "width", "height", "rise", "run", "pitch", "diag", "squp"]
    },
    {
      title: "Layout / Geometry",
      kind: "layout",
      buttons: ["slope", "grade", "drop", "stair", "arc", "circ", "compMiter"]
    },
    {
      title: "Roof",
      kind: "roof",
      buttons: ["hip", "jack"]
    },
    {
      title: "Concrete / Excavation",
      kind: "concrete",
      buttons: ["concrete", "footing", "column", "loads", "cutFill", "existing", "proposed", "bank", "loose", "compacted"]
    },
    {
      title: "Wall Materials",
      kind: "wall",
      buttons: ["studs", "block", "brick", "drywall", "paint"]
    },
    {
      title: "Floor / Surface",
      kind: "surface",
      buttons: ["flooring", "tile", "customTile", "deck", "gravel", "bdft"]
    },
    {
      title: "Linear Exterior",
      kind: "exterior",
      buttons: ["fence"]
    },
    {
      title: "Memory",
      kind: "memoryGroup",
      buttons: ["mplus", "avg", "m1", "m2", "m3", "tape"]
    },
    {
      title: "Settings / Constants",
      kind: "settingGroup",
      buttons: ["prefs", "blockSize", "boardWidth", "tileSize", "grout", "coverage", "bagYield", "loadSize", "shrink", "swell", "waste", "wtvol", "cost"]
    }
  ];

  var labels = {
    "0": ["0", ""],
    "1": ["1", ""],
    "2": ["2", ""],
    "3": ["3", ""],
    "4": ["4", ""],
    "5": ["5", ""],
    "6": ["6", ""],
    "7": ["7", ""],
    "8": ["8", ""],
    "9": ["9", ""],
    decimal: [".", ""],
    plus: ["+", ""],
    minus: ["-", ""],
    multiply: ["x", ""],
    divide: ["/", ""],
    equals: ["=", ""],
    percent: ["%", ""],
    slash: ["/", "fraction"],
    back: ["Bksp", ""],
    on: ["Clear", ""],
    conv: ["Conv", ""],
    stor: ["Stor", ""],
    rcl: ["Rcl", ""],
    mplus: ["M+", ""],
    meter: ["m", ""],
    cm: ["cm", ""],
    mm: ["mm", ""],
    lbs: ["lbs", ""],
    kg: ["kg", ""],
    tons: ["tons", ""],
    metTons: ["met tons", ""],
    yd: ["Yds", ""],
    ft: ["Feet", ""],
    inch: ["Inch", ""],
    length: ["Length", ""],
    width: ["Width", ""],
    height: ["Height", ""],
    pitch: ["Pitch", ""],
    rise: ["Rise", ""],
    run: ["Run", ""],
    diag: ["Diag", ""],
    hip: ["Hip/V", ""],
    compMiter: ["Comp Miter", ""],
    stair: ["Stair", ""],
    arc: ["Arc", ""],
    circ: ["Circ", ""],
    jack: ["Jack", ""],
    concrete: ["Concrete", ""],
    block: ["Block", ""],
    gravel: ["Gravel", ""],
    deck: ["Deck", ""],
    fence: ["Fence", ""],
    brick: ["Brick", ""],
    studs: ["Studs", ""],
    flooring: ["Flooring", ""],
    customTile: ["Custom Tile", ""],
    tile: ["Tile", ""],
    paint: ["Paint", ""],
    bdft: ["BdFt", ""],
    drywall: ["Drywall", "sheets"],
    loads: ["Loads", ""],
    cutFill: ["Cut/Fill", ""],
    drop: ["Drop", ""],
    squp: ["Sq-Up", ""],
    slope: ["Slope", ""],
    existing: ["Exist", ""],
    proposed: ["Prop", ""],
    bank: ["Bank", ""],
    loose: ["Loose", ""],
    compacted: ["Compacted", ""],
    prefs: ["Prefs", ""],
    clearAll: ["Clear All", ""],
    blockSize: ["Block Size", ""],
    footing: ["Footing", ""],
    column: ["Column", ""],
    cost: ["Cost", ""],
    waste: ["Waste %", ""],
    wtvol: ["Wt/Vol", ""],
    dms: ["DMS", ""],
    sqrt: ["sqrt", ""],
    square: ["x^2", ""],
    reciprocal: ["1/x", ""],
    pi: ["pi", ""],
    tape: ["Tape", ""],
    m1: ["M1", ""],
    m2: ["M2", ""],
    m3: ["M3", ""],
    boardWidth: ["Board W", ""],
    tileSize: ["Tile Size", ""],
    grout: ["Grout", ""],
    coverage: ["Coverage", ""],
    bagYield: ["Bag Yield", ""],
    loadSize: ["Load Size", ""],
    grade: ["%Grade", ""],
    shrink: ["%Shrink", ""],
    swell: ["%Swell", ""],
    avg: ["Avg", ""]
  };

  var helps = {
    on: help("Clear", "Clears the current entry and pending operator without resetting saved dimensions, memory, settings, or tape. Use Clear All when you want a full reset.", ["Example: press Clear before a new calculation, then enter 10 Feet 6 Inch x 12 Feet =."]),
    conv: help("Conv", "Arms conversion mode. Press Conv and then a unit or conversion button.", ["Example: enter 25 Feet, press Conv then m to show meters.", "Use the separate utility buttons for square, reciprocal, pi, DMS, and tape."]),
    stor: help("Stor", "Stores the displayed value into the next register or job constant you press.", ["Example: enter 2, press Stor then Wt/Vol to set 2 tons per cubic yard.", "Example: enter 14.99, press Stor then Cost to set a unit price."]),
    rcl: help("Rcl", "Recalls memory, registers, or stored job constants.", ["Example: press Rcl then Block Size to see the current block area.", "Press Rcl alone to recall the running M+ memory total."]),
    mplus: help("M+", "Adds the displayed value to running memory. Repeated values can be averaged with Avg.", ["Example: enter four benchmark elevations with M+, then press Avg to get their average."]),
    back: help("Backspace", "Deletes the last digit or clears the displayed result back to entry mode.", ["Example: type 125, press <-, and the entry becomes 12."]),
    equals: help("Equals", "Completes the pending arithmetic operation. Dimensional multiplication and division preserve units when possible.", ["Example: 10 Feet x 12 Feet = gives 120 square feet.", "Example: 7 Feet 6 Inch / 2 = gives 3 feet 9 inches."]),
    plus: help("Add", "Adds numbers or like dimensions.", ["Example: 3 Feet 6 Inch + 4 Inch = gives 3 feet 10 inches."]),
    minus: help("Subtract", "Subtracts numbers or like dimensions. When pressed while entering a fraction it can also start a negative number.", ["Example: 4 Feet 2 Inch - 11 Inch = gives 3 feet 3 inches."]),
    multiply: help("Multiply", "Multiplies numbers and dimensions. Length x length gives area; area x length gives volume.", ["Example: 14 Feet x 5 Feet = gives 70 square feet."]),
    divide: help("Divide", "Divides numbers and dimensions. Use the fraction slash key for fractional inch entries.", ["Example: 7 Feet 6 Inch / 2 = gives 3 feet 9 inches.", "Example: 120 square feet / 10 Feet = gives 12 feet."]),
    slash: help("Fraction slash", "Builds a fraction in the numeric entry, mainly for inches. You can also enter decimal inches.", ["Example: type 13 / 16 then Inch for 13/16 inch.", "For 4-13/16 inches, enter 4.8125 Inch or add 4 Inch + 13 / 16 Inch."]),
    percent: help("Percent", "Calculates a percentage. With an operator pending, the percent is taken from the left side.", ["Example: 600 Feet x 20 % = gives 120 feet.", "For waste, use Waste % to apply the stored waste allowance to a material count."]),
    decimal: help("Decimal point", "Adds a decimal point to the current entry.", ["Example: enter 20.7 Feet, then Conv Feet to toggle a feet-inch-fraction display."]),
    meter: help("Meters", "Enters or converts a linear metric value. Conv m converts the current length to meters.", ["Example: 3 m stores a 3 meter length.", "Example: 10 Feet Conv m displays 3.048 m."]),
    yd: help("Yards", "Enters or converts yards. For area or volume, Conv Yds shows square yards or cubic yards.", ["Example: 2 Yds equals 6 feet.", "Example: 27 cubic feet Conv Yds gives 1 cubic yard."]),
    ft: help("Feet", "Enters or converts feet. Feet-inch-fraction is the default linear display.", ["Example: 6 Feet 4 Inch stores 6 feet 4 inches.", "Example: 20.7 Feet can be converted to feet-inch-fraction."]),
    inch: help("Inches", "Enters or converts inches. Fractional inch entries are rounded to the selected fraction resolution.", ["Example: 8.5 Inch displays as 8-1/2 inches.", "Example: 13 / 16 Inch enters 13/16 inch."]),
    cm: help("Centimeters", "Enters or converts centimeters. Conv cm converts the current length, area, or volume to metric centimeter units.", ["Example: 30 cm enters 0.984252 feet.", "Example: 1 Inch Conv cm displays 2.54 cm."]),
    mm: help("Millimeters", "Enters or converts millimeters. Conv mm converts the current length, area, or volume to millimeter units.", ["Example: 300 mm enters 0.984252 feet.", "Example: 1 Inch Conv mm displays 25.4 mm."]),
    lbs: help("Pounds", "Enters or converts weight in pounds. When a volume is displayed, lbs uses the stored weight-per-volume value.", ["Example: 7 cubic yards with 2 tons/cu yd converts to 28000 lb."]),
    kg: help("Kilograms", "Enters or converts weight in kilograms. Volume-to-weight conversions use the stored tons per cubic yard.", ["Example: 4500 lbs Conv kg displays about 2041.17 kg."]),
    tons: help("Tons", "Enters or converts US short tons. This is also the unit used by Wt/Vol.", ["Example: 2 tons equals 4000 lb."]),
    metTons: help("Metric tons", "Enters or converts metric tons.", ["Example: 1 metric ton is about 2204.62 lb."]),
    length: help("Length", "Stores or recalls the job length. With Length and Width stored, Width can calculate area, square-up diagonal, and perimeter.", ["Example: 45 Feet 6 Inch Length, 24 Feet 4 Inch Width, Sq-Up gives the diagonal.", "Store a wall length before Studs, Fence, or Loads."]),
    width: help("Width", "Stores or recalls the job width. Repeated presses after Length and Width cycle width, area, square-up, and perimeter.", ["Example: 10 Feet Length, 12 Feet Width, Width again gives 120 square feet."]),
    height: help("Height", "Stores or recalls height, depth, drop, or rise depending on the feature. With length and width, it calculates volume.", ["Example: 10 Feet Length, 12 Feet Width, 4 Inch Height gives a concrete volume."]),
    pitch: help("Pitch", "Stores roof pitch as inches of rise per 12 inches of run, or calculates pitch from stored Rise and Run.", ["Example: 6 Pitch means a 6-in-12 roof.", "Example: 3 Feet Rise and 6 Feet Run then Pitch gives 6 in 12."]),
    rise: help("Rise", "Stores the vertical rise. With Run and Pitch available, it can calculate missing rise.", ["Example: 6 Pitch, 12 Feet Run, Rise gives 6 feet."]),
    run: help("Run", "Stores the horizontal run. With Rise and Pitch available, it can calculate missing run.", ["Example: 6 Pitch, 6 Feet Rise, Run gives 12 feet."]),
    diag: help("Diagonal", "Calculates the hypotenuse/diagonal from Rise and Run, or from Length and Width.", ["Example: 9 Feet Rise and 12 Feet Run gives a 15 foot diagonal."]),
    hip: help("Hip/Valley", "Calculates a regular hip/valley rafter from roof run and pitch. For an equal-pitch roof it uses the plan diagonal run.", ["Example: 6 Pitch and 12 Feet Run gives the approximate hip/valley length for that run."]),
    jack: help("Jack Rafters", "Lists jack rafter lengths using the stored on-center spacing and roof pitch/run. The spacing defaults to 16 inches on center.", ["Example: store 6 Pitch and 12 Feet Run, then Jack to see descending jack lengths."]),
    stair: help("Stair", "Solves stair layout from total rise or total run using stored desired riser height and tread width. Defaults are 7-1/2 inch riser and 10 inch tread.", ["Example: enter 10 Feet Rise, press Stair to get riser count, actual riser height, treads, run, stringer, and angle."]),
    arc: help("Arc", "Solves circular arc values from chord/run and segment rise. It returns radius, arc angle, arc length, segment area, and chord.", ["Example: store 9 Feet 2 Inch Run and 3 Feet 11.5 Inch Rise, then Arc."]),
    circ: help("Circle", "Calculates circle circumference and area from a diameter. The current displayed length or stored diameter is used.", ["Example: 4 Feet 6 Inch Circ gives circumference and area."]),
    compMiter: help("Compound Miter", "Estimates miter and bevel angles from a wall corner angle and a pitch/spring angle. Enter a corner angle first, or use the default 90 degree corner.", ["Example: 90 Comp Miter with a 38 degree spring angle gives a common crown-style compound cut."]),
    concrete: help("Concrete", "Calculates concrete volume from Length x Width x Height, then estimates bags using the stored bag yield.", ["Example: 10 Feet Length, 12.5 Feet Width, 4 Inch Height, Concrete gives cubic yards and 80 lb bag count."]),
    block: help("Block", "Estimates concrete blocks from area or length. The default block face area is 128 square inches and block length is 16 inches.", ["Example: 20 Feet Length, 8 Feet Height, Block gives wall blocks.", "Press Stor then Block Size to change the block area."]),
    brick: help("Brick", "Estimates face or paver bricks from area using stored brick coverage. Face brick defaults to 21 square inches; paver brick defaults to 32 square inches.", ["Example: 10 Feet x 15 Feet =, Brick gives face and paver brick counts."]),
    gravel: help("Gravel", "Converts a volume to gravel tons using stored weight per volume. Default is 1.5 tons per cubic yard.", ["Example: 40 Feet Length, 120 Feet Width, 4 Inch Height, Gravel gives cubic yards and tons."]),
    deck: help("Deck", "Estimates deck boards from deck area, stored board width, stored board length, and waste allowance.", ["Example: 8 Feet Length, 12 Feet Width, Deck estimates 12 foot boards."]),
    fence: help("Fence", "Estimates fence boards, posts, and two-rail sections from a stored length.", ["Example: 46 Feet Length, Fence returns boards, posts, and rails using 8 foot post spacing."]),
    studs: help("Studs", "Estimates studs from a wall length and stored on-center spacing. Default spacing is 16 inches.", ["Example: 12 Feet 6 Inch Length, Studs gives the required 16 inch on-center studs."]),
    flooring: help("Flooring", "Estimates flooring area with waste and converts it to linear board length from stored board width.", ["Example: 12 Feet 6 Inch Length, 18 Feet Width, Flooring gives square feet and plank length."]),
    customTile: help("Custom Tile", "Stores a custom tile size when Length and Width contain tile dimensions, then estimates tile count for the room area.", ["Example: 4.5 Inch Length, 2.5 Inch Width, Stor Custom Tile; then enter the floor area and press Custom Tile."]),
    tile: help("Tile", "Estimates tile count using stored tile size, grout width, and waste allowance.", ["Example: 12 Feet Length, 16 Feet Width, Tile gives the count for the stored 18 inch tile."]),
    paint: help("Paint", "Estimates paint from area using stored coverage. Default coverage is 350 square feet per gallon.", ["Example: 12 Feet Length, 9 Feet Height, Paint gives gallons, quarts, and pints."]),
    bdft: help("Board Feet", "Calculates lumber board feet from thickness x width x length, or converts a volume to board feet.", ["Example: 2 Inch Length, 4 Inch Width, 12 Feet Height, BdFt gives 8 board feet.", "One cubic foot equals 12 board feet."]),
    drywall: help("Drywall", "Estimates drywall sheet counts for 4x8, 4x9, 4x10, and 4x12 sheets from wall area or room dimensions.", ["Example: 12 Feet Length, 18 Feet Width, 8 Feet Height, Drywall gives sheet counts for common sizes."]),
    loads: help("Loads", "Calculates truck loads from volume and stored load size. Default load size is 8 cubic yards.", ["Example: 108 Feet Length, 48 Feet Width, 1 Foot Height, Loads gives the number of truck loads."]),
    loadSize: help("Load Size", "Stores or recalls the load size used by Loads. Enter a volume before storing.", ["Example: enter 10 cubic yards, Stor Load Size, then Loads uses 10 cubic yards per load."]),
    cutFill: help("Cut/Fill", "Solves the difference between proposed and existing elevations. Fill is positive; cut is negative. With an area stored, it also calculates volume.", ["Example: 77 Feet Exist, 83 Feet Prop, Cut/Fill gives 6 feet of fill."]),
    existing: help("Existing", "Stores or recalls the existing benchmark, elevation, grade, or value for cut/fill.", ["Example: enter average existing elevation, then Exist."]),
    proposed: help("Proposed", "Stores or recalls the proposed benchmark, elevation, grade, or value for cut/fill.", ["Example: enter 83 Feet, press Prop, then Cut/Fill."]),
    drop: help("Drop", "Calculates total fall over a length from percent grade. Repeated presses accumulate the same drop step for layout sections.", ["Example: 15 Feet 5 Inch Length, 2.083 %Grade, Drop gives the drop for one section."]),
    squp: help("Square-Up", "Calculates the diagonal from stored Length and Width.", ["Example: 45 Feet 6 Inch Length, 24 Feet 4 Inch Width, Sq-Up gives 51 feet 7-3/16 inches."]),
    slope: help("Slope", "Stores or calculates slope ratio/angle from Width and Height. Percent Grade is height divided by width times 100.", ["Example: 22 Feet 10 Inch Width, 2 Feet Height, Slope gives grade, angle, and ratio."]),
    grade: help("%Grade", "Stores or calculates percent grade. It is vertical drop divided by horizontal run times 100.", ["Example: 2 Feet Height and 22 Feet 10 Inch Width, %Grade gives about 8.75%."]),
    bank: help("Bank Volume", "Stores or calculates bank volume: material in its untouched original state.", ["Example: Bank -> Loose applies the stored swell factor."]),
    loose: help("Loose Volume", "Stores or calculates loose/trucked volume. Loose volume is bank volume increased by swell.", ["Example: 100 cubic yards Bank, Loose with 10% swell gives 110 cubic yards."]),
    compacted: help("Compacted Volume", "Stores or calculates compacted volume. Compacted volume is bank volume reduced by shrink.", ["Example: 100 cubic yards Bank, Comp with 5% shrink gives 95 cubic yards."]),
    shrink: help("%Shrink", "Stores or recalls the shrink factor used between bank and compacted material. Default is 5%.", ["Example: 7 Stor %Shrink sets compacted volume to 93% of bank volume."]),
    swell: help("%Swell", "Stores or recalls the swell factor used between bank and loose material. Default is 10%.", ["Example: 12 Stor %Swell sets loose volume to 112% of bank volume."]),
    avg: help("Average", "Averages the values added with M+. This supports grid-cell cut/fill elevation workflows.", ["Example: add 75.4, 77.5, 74.6, and 80.5 with M+, then Avg gives 77."]),
    prefs: help("Preferences", "Cycles display and stored defaults such as fraction resolution. In this app it opens the current stored defaults so you can see what the feature keys are using.", ["Use Stor with a setting key to change individual job constants."]),
    clearAll: help("Clear All", "Resets job constants, registers, operators, memory, and the tape to defaults.", ["Use this before a different job when you want the defaults restored."]),
    blockSize: help("Block Size", "Stores or recalls block face area. The default is 128 square inches.", ["Example: enter 8 Inch x 16 Inch =, Stor Block Size to use a different block."]),
    footing: help("Footing", "Calculates footing concrete from stored Length, Width, and Height/Depth.", ["Example: 40 Feet Length, 16 Inch Width, 8 Inch Height, Footing gives cubic yards."]),
    column: help("Column", "Calculates a round column volume from diameter and height.", ["Example: 3 Feet 5.5 Inch Length as diameter, 10 Feet 6 Inch Height, Column gives cubic yards."]),
    cost: help("Cost", "Stores a unit price or multiplies the displayed quantity by the stored unit price.", ["Example: 14.99 Stor Cost, then display 3 gallons and press Cost for total paint cost."]),
    waste: help("Waste percent", "Stores or applies a waste allowance. Default is 10%.", ["Example: 5 Stor Waste %, then Block applies 5% extra when the feature uses waste."]),
    wtvol: help("Weight per Volume", "Stores or recalls material density in tons per cubic yard. Used by Gravel and volume-to-weight conversions.", ["Example: 2 Stor Wt/Vol, then 7 cubic yards Gravel gives 14 tons."]),
    dms: help("D:M:S", "Converts between decimal degrees and degrees:minutes:seconds style values.", ["Example: 25.74 DMS displays 25 degrees 44 minutes 24 seconds."]),
    sqrt: help("Square Root", "Finds the square root of the displayed number.", ["Example: 144 sqrt gives 12."]),
    square: help("x^2", "Squares the displayed number.", ["Example: 12 x^2 gives 144."]),
    reciprocal: help("1/x", "Finds the reciprocal of the displayed number.", ["Example: 8 1/x gives 0.125."]),
    pi: help("Pi", "Enters pi as 3.141593.", ["Example: Pi x diameter is another way to compute circumference."]),
    tape: help("Paperless Tape", "Shows the most recent calculations and feature results without changing the display.", ["Use it to check the last 20 entries while keeping the active calculation intact."]),
    m1: help("M1", "Stores or recalls register M1. Press Stor then M1 to store; Rcl then M1 to recall.", ["Example: store a common wall length in M1 for repeated room estimates."]),
    m2: help("M2", "Stores or recalls register M2. Press Stor then M2 to store; Rcl then M2 to recall.", ["Use it for a second dimension or cost value you reuse often."]),
    m3: help("M3", "Stores or recalls register M3. Press Stor then M3 to store; Rcl then M3 to recall.", ["Use it for a third reusable value such as height or depth."]),
    boardWidth: help("Board Width", "Stores or recalls board coverage width. Used by Deck, Fence, and Flooring.", ["Example: 5.5 Inch Stor Board W for nominal 1x6 deck boards."]),
    tileSize: help("Tile Size", "Stores or recalls square tile size. For rectangular custom tile, use Custom Tile with Length and Width.", ["Example: 12 Inch Stor Tile Size sets tile to 12x12 inches."]),
    grout: help("Grout Width", "Stores or recalls grout width used by Tile and Custom Tile.", ["Example: 1 / 8 Inch Stor Grout."]),
    coverage: help("Coverage", "Stores or recalls paint coverage in square feet per gallon.", ["Example: 400 Stor Coverage for paint rated at 400 square feet per gallon."]),
    bagYield: help("Bag Yield", "Stores or recalls concrete bag yield in cubic feet.", ["Example: 0.6 Stor Bag Yield for many 80 lb concrete bags."])
  };

  var guides = {
    on: ["Press Clear once to clear the current entry or pending arithmetic.", "Saved dimensions such as Length, Width, Height, Rise, and Run stay saved.", "Press Clear All when you want to reset saved dimensions, memory, settings, and tape."],
    conv: ["Press the value first.", "Press Conv.", "Press the unit or conversion button you want, such as m, cm, mm, lbs, kg, tons, or Yds."],
    stor: ["Enter or calculate the value you want to save.", "Press Stor.", "Press the target button, such as Length, Width, M1, Cost, Board W, Wt/Vol, Coverage, or Load Size.", "The saved value appears in small text on that button."],
    rcl: ["Press Rcl.", "Press the saved value button you want, such as Length, Width, M1, Cost, Board W, Wt/Vol, or Load Size.", "The recalled value becomes the active display value."],
    mplus: ["Enter or calculate a value.", "Press M+ to add it to running memory.", "Repeat for more values.", "Press Avg to average all values added with M+."],
    m1: ["To store: enter a value, press Stor, then M1.", "To recall: press Rcl, then M1.", "Use M1 for a value you will reuse often, such as a wall length."],
    m2: ["To store: enter a value, press Stor, then M2.", "To recall: press Rcl, then M2.", "Use M2 for another reusable value, such as wall height or room width."],
    m3: ["To store: enter a value, press Stor, then M3.", "To recall: press Rcl, then M3.", "Use M3 for a third reusable value, such as depth or unit cost."],
    tape: ["Press Tape to see recent calculations.", "The tape does not change the current display value."],
    length: ["Type the number.", "Press a unit button such as Feet, Inch, Yds, m, cm, or mm.", "Press Length to save it.", "For a wall, Length means the horizontal run of the wall, not wall thickness.", "For a floor, Length is one side of the floor area."],
    width: ["Type the number.", "Press a unit button.", "Press Width to save it.", "For a wall material count, Width is usually not wall thickness; use Height for wall height and Length for the wall run.", "For a floor, Width is the second side of the floor area."],
    height: ["Type the number.", "Press a unit button.", "Press Height to save it.", "For walls, Height is wall height.", "For concrete, Height is usually slab thickness or footing depth.", "For column volume, Height is the column height."],
    rise: ["Type the vertical rise.", "Press a unit button.", "Press Rise.", "Then enter Run and press Pitch if you want pitch from rise/run."],
    run: ["Type the horizontal run.", "Press a unit button.", "Press Run.", "Then enter Rise and press Pitch if you want pitch from rise/run."],
    pitch: ["To calculate pitch: enter the vertical rise, press a unit, press Rise; enter the horizontal run, press a unit, press Run; then press Pitch.", "The result is inches of rise per 12 inches of run.", "To enter a known pitch instead, type the pitch number and press Pitch, such as 6 Pitch for a 6-in-12 roof."],
    diag: ["Save two sides first: usually Rise and Run, or Length and Width.", "Press Diag.", "The result is the diagonal or hypotenuse."],
    squp: ["Enter floor or rectangle Length.", "Enter floor or rectangle Width.", "Press Sq-Up.", "The result is the diagonal measurement used to square the layout."],
    slope: ["Enter the horizontal distance as Width or Run.", "Enter the vertical change as Height or Rise.", "Press Slope.", "The overlay shows ratio, percent grade, and angle."],
    grade: ["Enter horizontal distance as Width or Run.", "Enter vertical change as Height or Rise.", "Press %Grade.", "Or type a percent number and press %Grade to store it for Drop."],
    drop: ["Store a Length first.", "Store or calculate %Grade.", "Press Drop.", "The result is the vertical fall over that length."],
    existing: ["Type the existing elevation or benchmark.", "Press a unit if it is a length/elevation.", "Press Exist.", "Use this with Prop and Cut/Fill."],
    proposed: ["Type the proposed elevation or benchmark.", "Press a unit if it is a length/elevation.", "Press Prop.", "Use this with Exist and Cut/Fill."],
    cutFill: ["Store Existing elevation.", "Store Proposed elevation.", "Optionally store Length and Width for the area.", "Press Cut/Fill.", "Positive means fill; negative means cut."],
    studs: ["For a wall, enter the wall run as Length.", "Press Studs.", "The calculator uses the stored on-center spacing, default 16 inches.", "Wall thickness is not needed for a stud count."],
    fence: ["Enter the fence run as Length.", "Press Fence.", "The calculator estimates boards from board width and posts from post spacing."],
    block: ["For a wall, enter wall run as Length and wall height as Height.", "Press Block.", "The calculator uses block face area and waste to estimate block count."],
    brick: ["Enter wall or paving area as Length x Width, or enter wall run as Length and wall height as Height.", "Press Brick.", "The overlay shows face-brick and paver-brick counts."],
    drywall: ["Enter room Length, Width, and wall Height for all walls, or enter a single wall Length and Height.", "Press Drywall.", "The overlay shows common sheet counts."],
    flooring: ["Enter floor Length.", "Enter floor Width.", "Press Flooring.", "Height is not used for flooring."],
    tile: ["Enter floor or wall Length.", "Enter Width for a floor, or Height for a wall.", "Press Tile.", "The calculator uses stored tile size, grout width, and waste."],
    customTile: ["To set a rectangular tile: enter tile Length, press Length; enter tile Width, press Width; press Stor, then Custom Tile.", "To estimate: enter the surface area as Length and Width or Length and Height, then press Custom Tile."],
    paint: ["Enter wall Length and Height for one wall, or room Length, Width, and Height for all walls.", "Press Paint.", "The calculator uses stored square-feet-per-gallon coverage."],
    concrete: ["Enter slab or footing Length.", "Enter Width.", "Enter Height as concrete thickness/depth.", "Press Concrete.", "Example: for a 4 inch slab, enter 4 Inch, then Height."],
    footing: ["Enter footing Length.", "Enter footing Width.", "Enter footing depth as Height.", "Press Footing."],
    column: ["Enter column diameter as Length.", "Enter column height as Height.", "Press Column."],
    deck: ["Enter deck Length.", "Enter deck Width.", "Press Deck.", "The calculator uses board width, board length, and waste."],
    gravel: ["Enter Length, Width, and Height/depth for the area.", "Press Gravel.", "The calculator converts volume to tons using Wt/Vol."],
    loads: ["Enter Length, Width, and Height/depth, or display an existing volume.", "Press Loads.", "The calculator divides volume by Load Size."],
    bank: ["Enter or calculate a volume.", "Press Bank to store original in-place material volume.", "Press Loose or Compacted to convert using swell or shrink."],
    loose: ["Store or display Bank volume first.", "Press Loose.", "The calculator applies stored %Swell."],
    compacted: ["Store or display Bank volume first.", "Press Compacted.", "The calculator applies stored %Shrink."],
    cost: ["To store unit cost: type the price, press Stor, then Cost.", "To calculate total cost: display a quantity, then press Cost.", "The button shows the currently stored unit cost."],
    wtvol: ["To store density: type tons per cubic yard, press Stor, then Wt/Vol.", "Gravel and weight conversions use this value."],
    waste: ["Type a waste percent.", "Press Stor.", "Press Waste %.", "Material counts that support waste use this percentage."],
    blockSize: ["To change block face area, calculate or enter the area, press Stor, then Block Size.", "The default is 128 square inches."],
    boardWidth: ["Type board coverage width, press a unit, press Stor, then Board W.", "Deck, Fence, and Flooring use this value."],
    tileSize: ["Type square tile size, press a unit, press Stor, then Tile Size.", "For rectangular tiles, use Custom Tile."],
    grout: ["Type grout width, press a unit, press Stor, then Grout.", "Tile and Custom Tile use this value."],
    coverage: ["Type square feet per gallon.", "Press Stor.", "Press Coverage.", "Paint uses this value."],
    bagYield: ["Type bag yield in cubic feet.", "Press Stor.", "Press Bag Yield.", "Concrete bag estimates use this value."],
    loadSize: ["Type load size in cubic yards or display a volume.", "Press Stor.", "Press Load Size.", "Loads uses this value."],
    shrink: ["Type shrink percent.", "Press Stor.", "Press %Shrink.", "Compacted volume uses this value."],
    swell: ["Type swell percent.", "Press Stor.", "Press %Swell.", "Loose volume uses this value."],
    ft: ["Type a number.", "Press Feet.", "To enter feet and inches, enter feet first, press Feet, then enter inches and press Inch."],
    inch: ["Type a number or fraction.", "Press Inch.", "Example fraction: 13 / 16 Inch. Example mixed measurement: 6 Feet 4 Inch."],
    yd: ["Type a number.", "Press Yds.", "Use Conv Yds to convert a displayed length, area, or volume to yards."],
    meter: ["Type a number.", "Press m.", "Use Conv m to convert a displayed length, area, or volume to metric."],
    cm: ["Type a number.", "Press cm.", "Use Conv cm to convert displayed values to centimeters."],
    mm: ["Type a number.", "Press mm.", "Use Conv mm to convert displayed values to millimeters."],
    lbs: ["Type a number, then press lbs to enter weight.", "With a volume displayed, press lbs to convert using Wt/Vol."],
    kg: ["Type a number, then press kg to enter weight.", "With weight displayed, press Conv then kg to convert."],
    tons: ["Type a number, then press tons to enter US short tons.", "With volume displayed, press tons to convert using Wt/Vol."],
    metTons: ["Type a number, then press met tons to enter metric tons.", "With weight displayed, press Conv then met tons to convert."]
  };

  function help(title, body, examples) {
    return { title: title, body: body, examples: examples || [] };
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function init() {
    renderPad();
    byId("helpToggle").onclick = function () { toggleHelp(); };
    byId("closeOverlay").onclick = function () { hideOverlay(); };
    byId("overlay").onclick = function (event) {
      if (event.target === byId("overlay")) {
        hideOverlay();
      }
    };
    document.addEventListener("keydown", handleKeyboard);
    byId("pad").onclick = function () {
      if (document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
      }
    };
    updateDisplay();
  }

  function renderPad() {
    var pad = byId("pad");
    pad.innerHTML = "";
    for (var g = 0; g < buttonGroups.length; g += 1) {
      var section = document.createElement("section");
      section.className = "button-group " + buttonGroups[g].kind;
      var title = document.createElement("div");
      title.className = "group-title";
      title.innerHTML = escapeHtml(buttonGroups[g].title);
      section.appendChild(title);
      for (var b = 0; b < buttonGroups[g].buttons.length; b += 1) {
        section.appendChild(makeButton(buttonGroups[g].buttons[b], buttonGroups[g].kind));
      }
      pad.appendChild(section);
    }
    updateButtonValues();
  }

  function makeButton(id, groupKind) {
    var data = labels[id] || [id, ""];
    var button = document.createElement("button");
    var kind = buttonKind(id, groupKind);
    button.type = "button";
    button.className = "calc-button " + kind;
    button.setAttribute("data-id", id);
    button.title = data[0];
    button.innerHTML = '<span class="sub" data-sub="' + escapeHtml(id) + '">' + escapeHtml(data[1]) + '</span><span class="label">' + escapeHtml(data[0]) + '</span>';
    button.onclick = function () { press(id); };
    return button;
  }

  function buttonKind(id, groupKind) {
    if (id === "on") { return "command"; }
    if (id === "clearAll") { return "command"; }
    if (id === "conv") { return "convert"; }
    if (id === "stor" || id === "rcl" || id === "mplus" || id === "m1" || id === "m2" || id === "m3" || id === "avg" || id === "tape") { return "memory"; }
    if (id.length === 1 && id >= "0" && id <= "9") { return "digit"; }
    if (id === "decimal") { return "digit"; }
    if (id === "plus" || id === "minus" || id === "multiply" || id === "divide" || id === "equals" || id === "percent" || id === "slash") { return "operator"; }
    if (isSettingButton(id)) { return "setting"; }
    if (groupKind === "math") { return "utility"; }
    if (groupKind === "unit") { return "unit"; }
    if (groupKind === "measure") { return "measure"; }
    if (groupKind === "layout") { return "layout"; }
    if (groupKind === "roof") { return "roof"; }
    if (groupKind === "concrete") { return "concrete"; }
    if (groupKind === "wall") { return "wall"; }
    if (groupKind === "surface") { return "surface"; }
    if (groupKind === "exterior") { return "exterior"; }
    if (groupKind === "settingGroup") { return "setting"; }
    return "feature";
  }

  function isSettingButton(id) {
    return id === "prefs" || id === "blockSize" || id === "boardWidth" || id === "tileSize" || id === "grout" || id === "coverage" || id === "bagYield" || id === "loadSize" || id === "shrink" || id === "swell" || id === "waste" || id === "wtvol" || id === "cost";
  }

  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function press(id) {
    if (id === "help") {
      toggleHelp();
      return;
    }
    if (state.help) {
      showHelp(id);
      return;
    }
    state.welcome = false;
    if (id.length === 1 && id >= "0" && id <= "9") {
      inputDigit(id);
    } else if (id === "decimal") {
      inputDecimal();
    } else if (id === "slash") {
      inputSlash();
    } else if (id === "on") {
      clearEntry();
    } else if (id === "back") {
      backspace();
    } else if (id === "conv") {
      state.conv = !state.conv;
      state.store = false;
      state.recall = false;
    } else if (id === "stor") {
      state.store = true;
      state.recall = false;
      state.conv = false;
    } else if (id === "rcl") {
      if (state.current || state.entry) {
        state.recall = true;
        state.store = false;
        state.conv = false;
      } else {
        setCurrent(numValue(state.memory), "RCL M");
      }
    } else if (id === "mplus") {
      addMemory();
    } else if (isUnitKey(id)) {
      handleUnit(id);
    } else if (isOperator(id)) {
      handleOperator(id);
    } else {
      handleFeature(id);
    }
    updateDisplay();
  }

  function handleKeyboard(event) {
    var key = event.key || "";
    var code = event.keyCode || event.which || 0;
    if (!key || key === "Unidentified") {
      if (code >= 48 && code <= 57) { key = String(code - 48); }
      else if (code >= 96 && code <= 105) { key = String(code - 96); }
      else if (code === 190 || code === 110) { key = "."; }
      else if (code === 187) { key = event.shiftKey ? "+" : "="; }
      else if (code === 189 || code === 109) { key = "-"; }
      else if (code === 106) { key = "*"; }
      else if (code === 191 || code === 111) { key = event.shiftKey ? "?" : "/"; }
      else if (code === 13) { key = "Enter"; }
      else if (code === 8) { key = "Backspace"; }
      else if (code === 27) { key = "Escape"; }
    }
    if (byId("overlay").className.indexOf("hidden") < 0 && key !== "Escape") {
      return;
    }
    var id = null;
    if (key >= "0" && key <= "9") { id = key; }
    else if (key === ".") { id = "decimal"; }
    else if (key === "+") { id = "plus"; }
    else if (key === "-") { id = "minus"; }
    else if (key === "*") { id = "multiply"; }
    else if (key === "x" || key === "X") { id = "multiply"; }
    else if (key === "/") { id = "divide"; }
    else if (key === "Enter" || key === "=") { id = "equals"; }
    else if (key === "Backspace") { id = "back"; }
    else if (key === "Escape") {
      if (byId("overlay").className.indexOf("hidden") < 0) {
        hideOverlay();
      } else {
        press("on");
      }
      event.preventDefault();
      return;
    } else if (key === "?") {
      toggleHelp();
      event.preventDefault();
      return;
    } else if (key === "%") {
      id = "percent";
    }
    if (id) {
      press(id);
      event.preventDefault();
    }
  }

  function toggleHelp() {
    state.help = !state.help;
    var button = byId("helpToggle");
    button.className = state.help ? "help-toggle active" : "help-toggle";
    button.setAttribute("aria-pressed", state.help ? "true" : "false");
    if (state.help) {
      showHelpModeIntro();
    }
    updateDisplay();
  }

  function showHelpModeIntro() {
    byId("overlayKicker").innerHTML = "HELP MODE";
    byId("overlayTitle").innerHTML = "What the ? button does";
    byId("overlayBody").innerHTML = "<p>The <code>?</code> button turns button help on and off.</p><ol><li>Press <code>?</code> once to lock help mode on.</li><li>While help is on, press any calculator button to see instructions and examples for that button.</li><li>Those help presses do not change the calculator display, saved dimensions, memory, or tape.</li><li>Press <code>?</code> again to turn help mode off and continue calculating.</li></ol>";
    byId("overlay").className = "overlay";
  }

  function showHelp(id) {
    var data = helps[id] || help((labels[id] || [id])[0], "This button is part of the construction calculator keypad.", ["Use it as part of a normal dimensional or feature calculation."]);
    var html = "";
    html += "<p>" + escapeHtml(data.body) + "</p>";
    var steps = guides[id] || genericGuide(id);
    if (steps.length) {
      html += "<p><b>Button order:</b></p><ol>";
      for (var s = 0; s < steps.length; s += 1) {
        html += "<li>" + escapeHtml(steps[s]) + "</li>";
      }
      html += "</ol>";
    }
    if (data.examples && data.examples.length) {
      html += "<ul>";
      for (var i = 0; i < data.examples.length; i += 1) {
        html += "<li>" + escapeHtml(data.examples[i]) + "</li>";
      }
      html += "</ul>";
    }
    html += "<p><code>?</code> help mode is latched on, so this popup did not change the calculator display or stored values.</p>";
    byId("overlayKicker").innerHTML = "BUTTON HELP";
    byId("overlayTitle").innerHTML = escapeHtml(data.title);
    byId("overlayBody").innerHTML = html;
    byId("overlay").className = "overlay";
  }

  function genericGuide(id) {
    if (id.length === 1 && id >= "0" && id <= "9") {
      return ["Press digits to build the number shown on the display.", "Then press a unit, operator, memory key, or feature key."];
    }
    if (id === "plus" || id === "minus" || id === "multiply" || id === "divide") {
      return ["Enter the first value.", "Press this operator.", "Enter the second value.", "Press =."];
    }
    if (id === "equals") {
      return ["Use = after entering a left value, an operator, and a right value."];
    }
    if (id === "decimal") {
      return ["Press . while entering a number.", "Then continue typing digits or press a unit/function button."];
    }
    if (id === "slash") {
      return ["Use / for fractions.", "Example: press 1, /, 2, Inch for one-half inch."];
    }
    return ["Enter or recall the needed values first.", "Use units for measurements before storing Length, Width, Height, Rise, or Run.", "Then press this feature button."];
  }

  function showMessage(title, bodyHtml) {
    byId("overlayKicker").innerHTML = "RESULT";
    byId("overlayTitle").innerHTML = escapeHtml(title);
    byId("overlayBody").innerHTML = bodyHtml;
    byId("overlay").className = "overlay";
  }

  function hideOverlay() {
    byId("overlay").className = "overlay hidden";
  }

  function inputDigit(digit) {
    if (state.awaitingEntry) {
      if (state.justUnit && state.current && state.current.kind === "length" && !state.operator) {
        state.compoundLength = state.current.amount;
      } else {
        state.compoundLength = null;
      }
      state.entry = "";
      state.awaitingEntry = false;
    }
    if (state.entry === "0") {
      state.entry = digit;
    } else {
      state.entry += digit;
    }
    state.current = null;
    state.justUnit = false;
    clearModes();
  }

  function inputDecimal() {
    if (state.awaitingEntry) {
      if (state.justUnit && state.current && state.current.kind === "length" && !state.operator) {
        state.compoundLength = state.current.amount;
      } else {
        state.compoundLength = null;
      }
      state.entry = "";
      state.awaitingEntry = false;
    }
    var lastSlash = state.entry.lastIndexOf("/");
    var check = lastSlash >= 0 ? state.entry.substring(lastSlash + 1) : state.entry;
    if (check.indexOf(".") < 0) {
      state.entry += state.entry ? "." : "0.";
    }
    state.current = null;
    state.justUnit = false;
    clearModes();
  }

  function inputSlash() {
    if (state.awaitingEntry) {
      if (state.justUnit && state.current && state.current.kind === "length" && !state.operator) {
        state.compoundLength = state.current.amount;
      } else {
        state.compoundLength = null;
      }
      state.entry = "";
      state.awaitingEntry = false;
    }
    if (state.entry.indexOf("/") < 0) {
      state.entry += state.entry ? "/" : "0/";
    }
    state.current = null;
    state.justUnit = false;
    clearModes();
  }

  function clearEntry() {
    state.welcome = false;
    state.entry = "";
    state.current = null;
    state.left = null;
    state.operator = null;
    state.awaitingEntry = false;
    state.justUnit = false;
    state.compoundLength = null;
    state.conv = false;
    state.store = false;
    state.recall = false;
    state.lastFeature = "";
    state.repeatCount = 0;
  }

  function clearAll() {
    var fresh = {
      fractionDenominator: 16,
      desiredRiserFt: 7.5 / 12,
      desiredTreadFt: 10 / 12,
      headroomFt: 6 + 8 / 12,
      floorThicknessFt: 10 / 12,
      onCenterFt: 16 / 12,
      blockAreaSqFt: 128 / 144,
      blockLengthFt: 16 / 12,
      faceBrickAreaSqFt: 21 / 144,
      paverBrickAreaSqFt: 32 / 144,
      groutWidthFt: (1 / 8) / 12,
      tileWidthFt: 18 / 12,
      tileHeightFt: 18 / 12,
      paintCoverageSqFt: 350,
      boardWidthFt: 5.5 / 12,
      boardLengthFt: 12,
      wastePct: 10,
      weightPerCuYdTon: 1.5,
      loadSizeCuYd: 8,
      shrinkPct: 5,
      swellPct: 10,
      unitCost: 0,
      concreteBagYieldCuFt: 0.6,
      postSpacingFt: 8
    };
    state.settings = fresh;
    state.variables = {
      length: null,
      width: null,
      height: null,
      rise: null,
      run: null,
      diagonal: null,
      pitch: null,
      radius: null,
      arcAngle: null,
      existing: null,
      proposed: null,
      bank: null,
      loose: null,
      compacted: null,
      loadSize: null
    };
    state.memory = 0;
    state.memoryCount = 0;
    state.m1 = null;
    state.m2 = null;
    state.m3 = null;
    state.tape = [];
    clearEntry();
  }

  function backspace() {
    if (state.entry) {
      state.entry = state.entry.substring(0, state.entry.length - 1);
    } else {
      state.current = null;
    }
    clearModes();
  }

  function clearModes() {
    state.conv = false;
    state.store = false;
    state.recall = false;
  }

  function isUnitKey(id) {
    return id === "ft" || id === "inch" || id === "yd" || id === "meter" || id === "cm" || id === "mm" || id === "lbs" || id === "kg" || id === "tons" || id === "metTons";
  }

  function isOperator(id) {
    return id === "plus" || id === "minus" || id === "multiply" || id === "divide" || id === "equals" || id === "percent";
  }

  function handleUnit(id) {
    if (isWeightUnit(id)) {
      handleWeightUnit(id);
      return;
    }
    if (state.conv) {
      convertCurrent(id);
      clearModes();
      return;
    }
    var number = readNumber();
    if (number === null) {
      if (state.current) {
        convertCurrent(id);
      }
      clearModes();
      return;
    }
    var value;
    if (id === "ft") {
      value = lengthValue(number);
    } else if (id === "inch") {
      value = lengthValue(number / 12);
    } else if (id === "yd") {
      value = lengthValue(number * 3);
    } else if (id === "meter") {
      value = lengthValue(number / 0.3048);
      value.unit = "m";
    } else if (id === "cm") {
      value = lengthValue(number / 30.48);
      value.unit = "cm";
    } else {
      value = lengthValue(number / 304.8);
      value.unit = "mm";
    }
    if (state.compoundLength !== null) {
      value.amount += state.compoundLength;
      value.unit = "ffi";
    }
    setCurrent(value, unitName(id).toUpperCase());
    state.entry = "";
    state.awaitingEntry = true;
    state.justUnit = true;
  }

  function isWeightUnit(id) {
    return id === "lbs" || id === "kg" || id === "tons" || id === "metTons";
  }

  function handleWeightUnit(id) {
    var value;
    if (state.conv && state.current && state.current.kind === "weight") {
      value = cloneValue(state.current);
      value.unit = id;
      setCurrent(value, "CONV " + unitName(id).toUpperCase());
      clearModes();
      return;
    }
    if (state.current && state.current.kind === "volume") {
      var pounds = (state.current.amount / 27) * state.settings.weightPerCuYdTon * 2000;
      value = makeValue("weight", pounds, id);
      setCurrent(value, "WT/VOL");
      clearModes();
      return;
    }
    var number = readNumber();
    if (number === null) {
      if (state.current && state.current.kind === "weight") {
        value = cloneValue(state.current);
        value.unit = id;
        setCurrent(value, "CONV " + unitName(id).toUpperCase());
      }
      clearModes();
      return;
    }
    var poundsIn = number;
    if (id === "kg") { poundsIn = number * 2.2046226218; }
    if (id === "tons") { poundsIn = number * 2000; }
    if (id === "metTons") { poundsIn = number * 2204.6226218; }
    setCurrent(makeValue("weight", poundsIn, id), unitName(id).toUpperCase());
    state.entry = "";
    state.awaitingEntry = true;
    state.justUnit = true;
    clearModes();
  }

  function convertCurrent(id) {
    var value = ensureValue();
    if (!value) { return; }
    value = cloneValue(value);
    if (value.kind === "length") {
      value.unit = id === "ft" ? "ffi" : id === "inch" ? "in" : id === "yd" ? "yd" : id === "meter" ? "m" : id === "cm" ? "cm" : "mm";
    } else if (value.kind === "area") {
      value.unit = id === "ft" ? "sqft" : id === "inch" ? "sqin" : id === "yd" ? "sqyd" : id === "meter" ? "sqm" : id === "cm" ? "sqcm" : "sqmm";
    } else if (value.kind === "volume") {
      value.unit = id === "ft" ? "cuft" : id === "inch" ? "cuin" : id === "yd" ? "cuyd" : id === "meter" ? "cum" : id === "cm" ? "cucm" : "cumm";
    }
    setCurrent(value, "CONV " + unitName(id).toUpperCase());
  }

  function unitName(id) {
    if (id === "ft") { return "feet"; }
    if (id === "inch") { return "inch"; }
    if (id === "yd") { return "yards"; }
    if (id === "cm") { return "centimeters"; }
    if (id === "mm") { return "millimeters"; }
    if (id === "lbs") { return "pounds"; }
    if (id === "kg") { return "kilograms"; }
    if (id === "tons") { return "tons"; }
    if (id === "metTons") { return "metric tons"; }
    return "meters";
  }

  function handleOperator(id) {
    if (id === "equals") {
      finishOperation();
      return;
    }
    if (id === "percent") {
      percentOperation();
      return;
    }
    var value = ensureValue();
    if (!value) {
      if (id === "minus") {
        state.entry = state.entry === "" ? "-" : state.entry;
      }
      return;
    }
    if (state.left && state.operator && !state.awaitingEntry) {
      finishOperation();
      value = state.current;
    }
    state.left = cloneValue(value);
    state.operator = id;
    state.entry = "";
    state.awaitingEntry = true;
    state.justUnit = false;
    state.compoundLength = null;
    clearModes();
  }

  function finishOperation() {
    if (!state.left || !state.operator) { return; }
    var right = ensureValue();
    if (!right) { return; }
    var result = binaryOperation(state.left, right, state.operator);
    if (result) {
      setCurrent(result, "RESULT");
      addTape(operatorLabel(state.operator), result);
    }
    state.left = null;
    state.operator = null;
    state.entry = "";
    state.awaitingEntry = true;
    state.justUnit = false;
    state.compoundLength = null;
    clearModes();
  }

  function percentOperation() {
    var value = ensureValue();
    if (!value) { return; }
    var result;
    if (state.left && state.operator) {
      result = numValue(numericAmount(state.left) * numericAmount(value) / 100);
    } else {
      result = numValue(numericAmount(value) / 100);
    }
    setCurrent(result, "PERCENT");
    state.entry = "";
    state.awaitingEntry = true;
    clearModes();
  }

  function binaryOperation(left, right, op) {
    if (op === "plus" || op === "minus") {
      if (left.kind !== right.kind) {
        return errorValue("DIM ERROR");
      }
      return makeValue(left.kind, op === "plus" ? left.amount + right.amount : left.amount - right.amount, left.unit || right.unit);
    }
    if (op === "multiply") {
      if (left.kind === "number" && right.kind === "number") { return numValue(left.amount * right.amount); }
      if (left.kind === "number") { return makeValue(right.kind, left.amount * right.amount, right.unit); }
      if (right.kind === "number") { return makeValue(left.kind, left.amount * right.amount, left.unit); }
      if (left.kind === "length" && right.kind === "length") { return makeValue("area", left.amount * right.amount, "sqft"); }
      if (left.kind === "area" && right.kind === "length") { return makeValue("volume", left.amount * right.amount, "cuyd"); }
      if (left.kind === "length" && right.kind === "area") { return makeValue("volume", left.amount * right.amount, "cuyd"); }
      return errorValue("DIM ERROR");
    }
    if (op === "divide") {
      if (right.amount === 0) { return errorValue("DIVIDE BY ZERO"); }
      if (left.kind === "number" && right.kind === "number") { return numValue(left.amount / right.amount); }
      if (right.kind === "number") { return makeValue(left.kind, left.amount / right.amount, left.unit); }
      if (left.kind === "area" && right.kind === "length") { return lengthValue(left.amount / right.amount); }
      if (left.kind === "volume" && right.kind === "area") { return lengthValue(left.amount / right.amount); }
      if (left.kind === "volume" && right.kind === "length") { return makeValue("area", left.amount / right.amount, "sqft"); }
      if (left.kind === right.kind) { return numValue(left.amount / right.amount); }
      return errorValue("DIM ERROR");
    }
    return null;
  }

  function operatorLabel(op) {
    if (op === "plus") { return "+"; }
    if (op === "minus") { return "-"; }
    if (op === "multiply") { return "x"; }
    if (op === "divide") { return "/"; }
    return op;
  }

  function handleFeature(id) {
    if (state.store || state.recall) {
      if (handleStoreRecall(id)) {
        clearModes();
        return;
      }
    }
    if (state.conv && id === "multiply") {
      clearAll();
      return;
    }
    var fn = featureHandlers[id];
    if (fn) {
      fn();
    }
    state.justUnit = false;
    state.compoundLength = null;
    clearModes();
  }

  function handleStoreRecall(id) {
    var value = ensureValue();
    var name = "";
    if (id === "m1" || id === "m2" || id === "m3") {
      if (state.store) {
        state[id] = value ? cloneValue(value) : numValue(0);
        setCurrent(state[id], "STORED " + id.toUpperCase());
      } else {
        setCurrent(state[id] || numValue(0), "RCL " + id.toUpperCase());
      }
      return true;
    }
    if (id === "length" || id === "width" || id === "height" || id === "rise" || id === "run" || id === "existing" || id === "proposed" || id === "bank" || id === "loose" || id === "compacted") {
      name = id === "compacted" ? "compacted" : id;
      if (state.store) {
        storeVariable(name, value);
      } else {
        recallVariable(name);
      }
      return true;
    }
    if (id === "pitch") {
      if (state.store) {
        state.variables.pitch = value ? numericAmount(value) : readNumber();
        setCurrent(numValue(state.variables.pitch), "STORED PITCH");
      } else {
        setCurrent(numValue(state.variables.pitch || 0), "RCL PITCH");
      }
      return true;
    }
    if (id === "blockSize") {
      settingArea("blockAreaSqFt", "BLOCK SIZE", value);
      return true;
    }
    if (id === "boardWidth") {
      settingLength("boardWidthFt", "BOARD WIDTH", value);
      return true;
    }
    if (id === "tileSize") {
      settingLength("tileWidthFt", "TILE SIZE", value);
      if (state.store && value && value.kind === "length") { state.settings.tileHeightFt = value.amount; }
      return true;
    }
    if (id === "grout") {
      settingLength("groutWidthFt", "GROUT", value);
      return true;
    }
    if (id === "coverage") {
      settingNumber("paintCoverageSqFt", "COVERAGE", value);
      return true;
    }
    if (id === "bagYield") {
      settingNumber("concreteBagYieldCuFt", "BAG YIELD", value);
      return true;
    }
    if (id === "loadSize") {
      if (state.store && value) {
        state.settings.loadSizeCuYd = value.kind === "volume" ? value.amount / 27 : numericAmount(value);
      }
      setCurrent(makeValue("volume", state.settings.loadSizeCuYd * 27, "cuyd"), (state.store ? "STORED " : "RCL ") + "LOAD SIZE");
      return true;
    }
    if (id === "grade" || id === "shrink" || id === "swell" || id === "waste" || id === "wtvol" || id === "cost") {
      var map = {
        grade: ["gradePct", "GRADE"],
        shrink: ["shrinkPct", "SHRINK"],
        swell: ["swellPct", "SWELL"],
        waste: ["wastePct", "WASTE"],
        wtvol: ["weightPerCuYdTon", "WT/VOL"],
        cost: ["unitCost", "COST"]
      };
      var item = map[id];
      if (state.store && value) {
        state.settings[item[0]] = numericAmount(value);
      }
      setCurrent(numValue(state.settings[item[0]] || 0), (state.store ? "STORED " : "RCL ") + item[1]);
      return true;
    }
    return false;
  }

  function settingLength(key, label, value) {
    if (state.store && value) {
      state.settings[key] = value.kind === "length" ? value.amount : numericAmount(value);
    }
    setCurrent(lengthValue(state.settings[key]), (state.store ? "STORED " : "RCL ") + label);
  }

  function settingArea(key, label, value) {
    if (state.store && value) {
      state.settings[key] = value.kind === "area" ? value.amount : numericAmount(value) / 144;
    }
    setCurrent(makeValue("area", state.settings[key], "sqin"), (state.store ? "STORED " : "RCL ") + label);
  }

  function settingNumber(key, label, value) {
    if (state.store && value) {
      state.settings[key] = numericAmount(value);
    }
    setCurrent(numValue(state.settings[key]), (state.store ? "STORED " : "RCL ") + label);
  }

  function storeVariable(name, value) {
    if (!value) { return; }
    state.variables[name] = cloneValue(value);
    setCurrent(state.variables[name], "STORED " + name.toUpperCase());
  }

  function recallVariable(name) {
    var value = state.variables[name] || numValue(0);
    setCurrent(value, "RCL " + name.toUpperCase());
  }

  var featureHandlers = {
    length: function () { dimensionFeature("length"); },
    width: function () { dimensionFeature("width"); },
    height: function () { dimensionFeature("height"); },
    rise: function () { riseFeature(); },
    run: function () { runFeature(); },
    pitch: function () { pitchFeature(); },
    diag: function () { diagonalFeature(); },
    squp: function () { squareUpFeature(); },
    hip: function () { hipFeature(); },
    jack: function () { jackFeature(); },
    stair: function () { stairFeature(); },
    arc: function () { arcFeature(); },
    circ: function () { circleFeature(); },
    compMiter: function () { compoundMiterFeature(); },
    concrete: function () { concreteFeature(); },
    footing: function () { concreteFeature("FOOTING"); },
    column: function () { columnFeature(); },
    block: function () { blockFeature(); },
    brick: function () { brickFeature(); },
    gravel: function () { gravelFeature(); },
    deck: function () { deckFeature(); },
    fence: function () { fenceFeature(); },
    studs: function () { studsFeature(); },
    flooring: function () { flooringFeature(); },
    customTile: function () { customTileFeature(); },
    tile: function () { tileFeature(); },
    paint: function () { paintFeature(); },
    bdft: function () { boardFeetFeature(); },
    drywall: function () { drywallFeature(); },
    loads: function () { loadsFeature(); },
    cutFill: function () { cutFillFeature(); },
    drop: function () { dropFeature(); },
    slope: function () { slopeFeature(); },
    grade: function () { gradeFeature(); },
    existing: function () { variableFeature("existing"); },
    proposed: function () { variableFeature("proposed"); },
    bank: function () { soilFeature("bank"); },
    loose: function () { soilFeature("loose"); },
    compacted: function () { soilFeature("compacted"); },
    prefs: function () { prefsFeature(); },
    clearAll: function () { clearAll(); },
    blockSize: function () { settingArea("blockAreaSqFt", "BLOCK SIZE", ensureValue()); },
    boardWidth: function () { settingLength("boardWidthFt", "BOARD WIDTH", ensureValue()); },
    tileSize: function () { settingLength("tileWidthFt", "TILE SIZE", ensureValue()); state.settings.tileHeightFt = state.settings.tileWidthFt; },
    grout: function () { settingLength("groutWidthFt", "GROUT", ensureValue()); },
    coverage: function () { settingNumber("paintCoverageSqFt", "COVERAGE", ensureValue()); },
    bagYield: function () { settingNumber("concreteBagYieldCuFt", "BAG YIELD", ensureValue()); },
    loadSize: function () { handleStoreRecall("loadSize"); },
    shrink: function () { settingNumber("shrinkPct", "SHRINK", ensureValue()); },
    swell: function () { settingNumber("swellPct", "SWELL", ensureValue()); },
    waste: function () { settingNumber("wastePct", "WASTE", ensureValue()); },
    wtvol: function () { settingNumber("weightPerCuYdTon", "WT/VOL", ensureValue()); },
    cost: function () { costFeature(); },
    dms: function () { dmsFeature(); },
    sqrt: function () { unaryMath("SQRT"); },
    square: function () { unaryMath("SQUARE"); },
    reciprocal: function () { unaryMath("RECIP"); },
    pi: function () { setCurrent(numValue(Math.PI), "PI"); },
    tape: function () { tapeFeature(); },
    avg: function () { avgFeature(); },
    m1: function () { registerFeature("m1"); },
    m2: function () { registerFeature("m2"); },
    m3: function () { registerFeature("m3"); }
  };

  function dimensionFeature(name) {
    var value = ensureValue();
    if (value && value.kind === "number") {
      setCurrent(errorValue("PRESS UNIT FIRST"), name.toUpperCase());
      return;
    }
    if (value && value.kind !== "number") {
      state.variables[name] = cloneValue(value);
      setCurrent(value, name.toUpperCase());
      state.entry = "";
      state.awaitingEntry = true;
      return;
    }
    if (name === "width" && state.variables.length && state.variables.width) {
      cycleWidth();
      return;
    }
    if (name === "height" && state.variables.length && state.variables.width && state.variables.height) {
      cycleHeight();
      return;
    }
    recallVariable(name);
  }

  function cycleWidth() {
    var l = getLength("length");
    var w = getLength("width");
    nextRepeat("width");
    if (state.repeatCount === 1) {
      setCurrent(makeValue("area", l * w, "sqft"), "AREA");
    } else if (state.repeatCount === 2) {
      setCurrent(lengthValue(Math.sqrt(l * l + w * w)), "SQ-UP");
    } else {
      setCurrent(lengthValue(2 * (l + w)), "PERIM");
      state.repeatCount = 0;
    }
  }

  function cycleHeight() {
    var l = getLength("length");
    var w = getLength("width");
    var h = getLength("height");
    nextRepeat("height");
    if (state.repeatCount === 1) {
      setCurrent(makeValue("volume", l * w * h, "cuyd"), "VOLUME");
    } else if (state.repeatCount === 2) {
      setCurrent(makeValue("area", 2 * h * (l + w), "sqft"), "WALL AREA");
    } else {
      setCurrent(makeValue("area", l * w + 2 * h * (l + w), "sqft"), "ROOM AREA");
      state.repeatCount = 0;
    }
  }

  function variableFeature(name) {
    var value = ensureValue();
    if (value) {
      state.variables[name] = cloneValue(value);
      setCurrent(value, name.toUpperCase());
      state.entry = "";
      state.awaitingEntry = true;
    } else {
      recallVariable(name);
    }
  }

  function riseFeature() {
    var value = ensureValue();
    if (value && value.kind === "length") {
      state.variables.rise = cloneValue(value);
      setCurrent(value, "RISE");
      state.entry = "";
      return;
    }
    if (state.variables.run && state.variables.pitch !== null) {
      var rise = getLength("run") * (state.variables.pitch / 12);
      state.variables.rise = lengthValue(rise);
      setCurrent(state.variables.rise, "RISE");
    } else {
      recallVariable("rise");
    }
  }

  function runFeature() {
    var value = ensureValue();
    if (value && value.kind === "length") {
      state.variables.run = cloneValue(value);
      setCurrent(value, "RUN");
      state.entry = "";
      return;
    }
    if (state.variables.rise && state.variables.pitch) {
      var run = getLength("rise") / (state.variables.pitch / 12);
      state.variables.run = lengthValue(run);
      setCurrent(state.variables.run, "RUN");
    } else {
      recallVariable("run");
    }
  }

  function pitchFeature() {
    var value = ensureValue();
    if (value && value.kind === "number") {
      state.variables.pitch = value.amount;
      setCurrent(numValue(value.amount), "PITCH IN 12");
      state.entry = "";
      return;
    }
    if (state.variables.rise && state.variables.run) {
      var pitch = (getLength("rise") / getLength("run")) * 12;
      state.variables.pitch = pitch;
      setCurrent(numValue(pitch), "PITCH IN 12");
    } else {
      setCurrent(numValue(state.variables.pitch || 0), "PITCH IN 12");
    }
  }

  function diagonalFeature() {
    var a = state.variables.rise ? getLength("rise") : getLength("length");
    var b = state.variables.run ? getLength("run") : getLength("width");
    if (!a || !b) {
      setCurrent(errorValue("NEED TWO LENGTHS"), "DIAG");
      return;
    }
    state.variables.diagonal = lengthValue(Math.sqrt(a * a + b * b));
    setCurrent(state.variables.diagonal, "DIAG");
    addTape("DIAG", state.variables.diagonal);
  }

  function squareUpFeature() {
    var l = getLength("length");
    var w = getLength("width");
    if (!l || !w) {
      setCurrent(errorValue("NEED LENGTH WIDTH"), "SQ-UP");
      return;
    }
    setCurrent(lengthValue(Math.sqrt(l * l + w * w)), "SQ-UP");
    addTape("SQ-UP", state.current);
  }

  function hipFeature() {
    var run = getLength("run") || getLength("width") || getLength("length");
    var pitch = state.variables.pitch || null;
    if (!run || !pitch) {
      setCurrent(errorValue("NEED RUN + PITCH"), "HIP/V");
      return;
    }
    var rise = run * pitch / 12;
    var plan = Math.sqrt(run * run + run * run);
    var hip = Math.sqrt(plan * plan + rise * rise);
    setCurrent(lengthValue(hip), "HIP/V");
    addTape("HIP/V", state.current);
  }

  function jackFeature() {
    var run = getLength("run") || getLength("width") || getLength("length");
    var pitch = state.variables.pitch || 0;
    if (!run || !pitch) {
      setCurrent(errorValue("NEED RUN + PITCH"), "JACK");
      return;
    }
    var step = state.settings.onCenterFt * Math.sqrt(1 + Math.pow(pitch / 12, 2));
    var common = Math.sqrt(run * run + Math.pow(run * pitch / 12, 2));
    var rows = [];
    var i;
    for (i = 1; i <= 8; i += 1) {
      var len = common - step * i;
      if (len <= 0) { break; }
      rows.push("J" + i + ": " + formatFeet(len));
    }
    setCurrent(lengthValue(common), "COMMON RAFTER");
    showMessage("Jack Rafters", "<p>Common rafter: <code>" + escapeHtml(formatFeet(common)) + "</code></p><p>On-center spacing: <code>" + escapeHtml(formatFeet(state.settings.onCenterFt)) + "</code></p><ul><li>" + rows.join("</li><li>") + "</li></ul>");
    addTape("JACK", state.current);
  }

  function stairFeature() {
    var totalRise = getLength("rise") || getLength("height") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
    var totalRun = getLength("run") || 0;
    if (!totalRise && !totalRun) {
      setCurrent(errorValue("NEED RISE OR RUN"), "STAIR");
      return;
    }
    var risers;
    var treads;
    if (totalRise) {
      risers = Math.max(1, Math.round(totalRise / state.settings.desiredRiserFt));
      treads = Math.max(1, risers - 1);
      totalRun = treads * state.settings.desiredTreadFt;
    } else {
      treads = Math.max(1, Math.round(totalRun / state.settings.desiredTreadFt));
      risers = treads + 1;
      totalRise = risers * state.settings.desiredRiserFt;
    }
    var actualRiser = totalRise / risers;
    var stringer = Math.sqrt(totalRise * totalRise + totalRun * totalRun);
    var angle = radiansToDegrees(Math.atan2(totalRise, totalRun));
    var html = "<ul>";
    html += "<li>Risers: <code>" + risers + "</code></li>";
    html += "<li>Actual riser height: <code>" + escapeHtml(formatFeet(actualRiser)) + "</code></li>";
    html += "<li>Treads: <code>" + treads + "</code></li>";
    html += "<li>Total run: <code>" + escapeHtml(formatFeet(totalRun)) + "</code></li>";
    html += "<li>Stringer: <code>" + escapeHtml(formatFeet(stringer)) + "</code></li>";
    html += "<li>Incline: <code>" + formatNumber(angle) + " deg</code></li>";
    html += "</ul>";
    setCurrent(lengthValue(stringer), "STAIR STRG");
    showMessage("Stair Layout", html);
    addTape("STAIR", state.current);
  }

  function arcFeature() {
    var chord = getLength("run") || getLength("width") || getLength("length");
    var sagitta = getLength("rise") || getLength("height");
    if (!chord || !sagitta) {
      setCurrent(errorValue("NEED CHORD + RISE"), "ARC");
      return;
    }
    var radius = (sagitta / 2) + (chord * chord) / (8 * sagitta);
    var angle = 2 * Math.asin(chord / (2 * radius));
    var arcLength = radius * angle;
    var sectorArea = radius * radius * angle / 2;
    var triangleArea = chord * (radius - sagitta) / 2;
    var segmentArea = sectorArea - triangleArea;
    state.variables.radius = lengthValue(radius);
    state.variables.arcAngle = radiansToDegrees(angle);
    setCurrent(lengthValue(arcLength), "ARC LENGTH");
    showMessage("Arc Values", "<ul><li>Radius: <code>" + escapeHtml(formatFeet(radius)) + "</code></li><li>Arc angle: <code>" + formatNumber(radiansToDegrees(angle)) + " deg</code></li><li>Arc length: <code>" + escapeHtml(formatFeet(arcLength)) + "</code></li><li>Segment area: <code>" + formatNumber(segmentArea) + " sq ft</code></li></ul>");
    addTape("ARC", state.current);
  }

  function circleFeature() {
    var diameter = getLength("length") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
    if (!diameter) {
      setCurrent(errorValue("NEED DIAMETER"), "CIRC");
      return;
    }
    var circumference = Math.PI * diameter;
    var area = Math.PI * Math.pow(diameter / 2, 2);
    setCurrent(lengthValue(circumference), "CIRC");
    showMessage("Circle", "<ul><li>Diameter: <code>" + escapeHtml(formatFeet(diameter)) + "</code></li><li>Circumference: <code>" + escapeHtml(formatFeet(circumference)) + "</code></li><li>Area: <code>" + formatNumber(area) + " sq ft</code></li></ul>");
    addTape("CIRC", state.current);
  }

  function compoundMiterFeature() {
    var corner = ensureValue() ? numericAmount(ensureValue()) : 90;
    if (corner <= 0) { corner = 90; }
    if (corner < 25) {
      corner = 180 - (360 / corner);
    }
    var spring = state.variables.pitch ? radiansToDegrees(Math.atan(state.variables.pitch / 12)) : 38;
    var miter = radiansToDegrees(Math.atan(Math.sin(degreesToRadians(spring)) / Math.tan(degreesToRadians(corner / 2))));
    var bevel = radiansToDegrees(Math.asin(Math.cos(degreesToRadians(spring)) * Math.cos(degreesToRadians(corner / 2))));
    setCurrent(numValue(miter), "MITER DEG");
    showMessage("Compound Miter", "<ul><li>Corner angle: <code>" + formatNumber(corner) + " deg</code></li><li>Spring/pitch angle: <code>" + formatNumber(spring) + " deg</code></li><li>Miter: <code>" + formatNumber(Math.abs(miter)) + " deg</code></li><li>Bevel: <code>" + formatNumber(Math.abs(bevel)) + " deg</code></li></ul>");
    addTape("COMP MITER", state.current);
  }

  function concreteFeature(label) {
    var volume = volumeFromInputs();
    if (!volume) {
      setCurrent(errorValue("NEED L W H"), label || "CONCRETE");
      return;
    }
    var cuYd = volume / 27;
    var bags = Math.ceil(volume / state.settings.concreteBagYieldCuFt);
    setCurrent(makeValue("volume", volume, "cuyd"), label || "CONCRETE");
    showMessage(label || "Concrete", "<ul><li>Volume: <code>" + formatNumber(cuYd) + " cu yd</code></li><li>Volume: <code>" + formatNumber(volume) + " cu ft</code></li><li>Bags: <code>" + bags + "</code></li></ul>");
    addTape(label || "CONCRETE", state.current);
  }

  function columnFeature() {
    var diameter = getLength("length") || getLength("width");
    var height = getLength("height");
    if (!diameter || !height) {
      setCurrent(errorValue("NEED DIA + H"), "COLUMN");
      return;
    }
    var volume = Math.PI * Math.pow(diameter / 2, 2) * height;
    setCurrent(makeValue("volume", volume, "cuyd"), "COLUMN");
    addTape("COLUMN", state.current);
  }

  function blockFeature() {
    var area = areaFromInputs();
    var count;
    if (area) {
      count = area / state.settings.blockAreaSqFt;
    } else {
      var len = getLength("length") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
      count = len ? len / state.settings.blockLengthFt : 0;
    }
    if (!count) {
      setCurrent(errorValue("NEED AREA"), "BLOCK");
      return;
    }
    count = Math.ceil(applyWaste(count));
    setCurrent(numValue(count), "BLOCKS");
    addTape("BLOCKS", state.current);
  }

  function brickFeature() {
    var area = areaFromInputs();
    if (!area) {
      setCurrent(errorValue("NEED AREA"), "BRICK");
      return;
    }
    var face = Math.ceil(applyWaste(area / state.settings.faceBrickAreaSqFt));
    var paver = Math.ceil(applyWaste(area / state.settings.paverBrickAreaSqFt));
    setCurrent(numValue(face), "FACE BRICK");
    showMessage("Brick Counts", "<ul><li>Face bricks: <code>" + face + "</code></li><li>Paver bricks: <code>" + paver + "</code></li></ul>");
    addTape("BRICK", state.current);
  }

  function gravelFeature() {
    var volume = volumeFromInputs();
    if (!volume && state.current && state.current.kind === "volume") { volume = state.current.amount; }
    if (!volume) {
      setCurrent(errorValue("NEED VOLUME"), "GRAVEL");
      return;
    }
    var tons = (volume / 27) * state.settings.weightPerCuYdTon;
    setCurrent(numValue(tons), "TONS");
    showMessage("Gravel", "<ul><li>Volume: <code>" + formatNumber(volume / 27) + " cu yd</code></li><li>Tons: <code>" + formatNumber(tons) + "</code></li></ul>");
    addTape("GRAVEL", state.current);
  }

  function deckFeature() {
    var area = areaFromInputs();
    if (!area) {
      setCurrent(errorValue("NEED AREA"), "DECK");
      return;
    }
    var coverage = state.settings.boardWidthFt * state.settings.boardLengthFt;
    var boards = Math.ceil(applyWaste(area / coverage));
    setCurrent(numValue(boards), "BOARDS");
    addTape("DECK", state.current);
  }

  function fenceFeature() {
    var length = getLength("length") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
    if (!length) {
      setCurrent(errorValue("NEED LENGTH"), "FENCE");
      return;
    }
    var boards = Math.ceil(applyWaste(length / state.settings.boardWidthFt));
    var posts = Math.ceil(length / state.settings.postSpacingFt) + 1;
    var rails = (posts - 1) * 2;
    setCurrent(numValue(boards), "FENCE BDS");
    showMessage("Fence", "<ul><li>Boards: <code>" + boards + "</code></li><li>Posts: <code>" + posts + "</code></li><li>Rails: <code>" + rails + "</code></li></ul>");
    addTape("FENCE", state.current);
  }

  function studsFeature() {
    var length = getLength("length") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
    if (!length) {
      setCurrent(errorValue("NEED LENGTH"), "STUDS");
      return;
    }
    var studs = Math.ceil(length / state.settings.onCenterFt) + 1;
    setCurrent(numValue(studs), "STUDS");
    addTape("STUDS", state.current);
  }

  function flooringFeature() {
    var area = areaFromInputs();
    if (!area) {
      setCurrent(errorValue("NEED AREA"), "FLOORING");
      return;
    }
    var adjusted = applyWaste(area);
    var linear = adjusted / state.settings.boardWidthFt;
    setCurrent(lengthValue(linear), "FLOOR LN");
    showMessage("Flooring", "<ul><li>Area with waste: <code>" + formatNumber(adjusted) + " sq ft</code></li><li>Linear length: <code>" + escapeHtml(formatFeet(linear)) + "</code></li></ul>");
    addTape("FLOORING", state.current);
  }

  function customTileFeature() {
    if (state.store && state.variables.length && state.variables.width) {
      state.settings.tileWidthFt = getLength("length");
      state.settings.tileHeightFt = getLength("width");
    }
    tileFeature("CUSTOM TILE");
  }

  function tileFeature(label) {
    var area = areaFromInputs();
    if (!area) {
      setCurrent(errorValue("NEED AREA"), label || "TILE");
      return;
    }
    var tileArea = (state.settings.tileWidthFt + state.settings.groutWidthFt) * (state.settings.tileHeightFt + state.settings.groutWidthFt);
    var count = Math.ceil(applyWaste(area / tileArea));
    setCurrent(numValue(count), label || "TILE");
    addTape(label || "TILE", state.current);
  }

  function paintFeature() {
    var area = areaFromInputs();
    if (!area) {
      setCurrent(errorValue("NEED AREA"), "PAINT");
      return;
    }
    var gallons = applyWaste(area) / state.settings.paintCoverageSqFt;
    setCurrent(numValue(gallons), "GALLONS");
    showMessage("Paint", "<ul><li>Gallons: <code>" + formatNumber(gallons) + "</code></li><li>Quarts: <code>" + formatNumber(gallons * 4) + "</code></li><li>Pints: <code>" + formatNumber(gallons * 8) + "</code></li></ul>");
    addTape("PAINT", state.current);
  }

  function boardFeetFeature() {
    var value = ensureValue();
    var boardFeet = 0;
    if (value && value.kind === "volume") {
      boardFeet = value.amount * 12;
    } else {
      var t = getLength("length");
      var w = getLength("width");
      var l = getLength("height");
      if (t && w && l) {
        boardFeet = (t * 12) * (w * 12) * l / 12;
      }
    }
    if (!boardFeet) {
      setCurrent(errorValue("NEED T W L"), "BDFT");
      return;
    }
    setCurrent(numValue(boardFeet), "BDFT");
    addTape("BDFT", state.current);
  }

  function drywallFeature() {
    var area = roomWallArea();
    if (!area) {
      area = areaFromInputs();
    }
    if (!area) {
      setCurrent(errorValue("NEED WALL AREA"), "DRYWALL");
      return;
    }
    var s8 = Math.ceil(applyWaste(area / 32));
    var s9 = Math.ceil(applyWaste(area / 36));
    var s10 = Math.ceil(applyWaste(area / 40));
    var s12 = Math.ceil(applyWaste(area / 48));
    setCurrent(numValue(s8), "4x8 SHEETS");
    showMessage("Drywall", "<ul><li>4x8 sheets: <code>" + s8 + "</code></li><li>4x9 sheets: <code>" + s9 + "</code></li><li>4x10 sheets: <code>" + s10 + "</code></li><li>4x12 sheets: <code>" + s12 + "</code></li></ul>");
    addTape("DRYWALL", state.current);
  }

  function loadsFeature() {
    var volume = volumeFromInputs();
    if (!volume && state.current && state.current.kind === "volume") { volume = state.current.amount; }
    if (!volume) {
      setCurrent(errorValue("NEED VOLUME"), "LOADS");
      return;
    }
    var loads = volume / (state.settings.loadSizeCuYd * 27);
    setCurrent(numValue(loads), "LOADS");
    addTape("LOADS", state.current);
  }

  function cutFillFeature() {
    var ex = state.variables.existing ? numericAmount(state.variables.existing) : null;
    var pr = state.variables.proposed ? numericAmount(state.variables.proposed) : null;
    if (ex === null || pr === null) {
      setCurrent(errorValue("NEED EXIST PROP"), "CUT/FILL");
      return;
    }
    var diff = pr - ex;
    var value = lengthValue(diff);
    setCurrent(value, diff >= 0 ? "FILL" : "CUT");
    var area = areaFromInputs();
    if (area) {
      showMessage("Cut/Fill", "<ul><li>Elevation difference: <code>" + escapeHtml(formatFeet(diff)) + "</code></li><li>Volume: <code>" + formatNumber(diff * area / 27) + " cu yd</code></li></ul>");
    }
    addTape("CUT/FILL", state.current);
  }

  function dropFeature() {
    var length = getLength("length") || (ensureValue() && ensureValue().kind === "length" ? ensureValue().amount : 0);
    var grade = state.settings.gradePct || 0;
    if (!length || !grade) {
      setCurrent(errorValue("NEED LENGTH + GRADE"), "DROP");
      return;
    }
    var drop = length * grade / 100;
    if (state.lastFeature === "drop" && state.dropStep !== null) {
      drop = Math.abs(numericAmount(state.current || lengthValue(0))) + state.dropStep;
    } else {
      state.dropStep = Math.abs(drop);
    }
    setCurrent(lengthValue(drop), "DROP");
    state.lastFeature = "drop";
    addTape("DROP", state.current);
  }

  function slopeFeature() {
    var width = getLength("width") || getLength("run");
    var height = getLength("height") || getLength("rise");
    var value = ensureValue();
    if (value && value.kind === "number") {
      state.settings.gradePct = value.amount;
      setCurrent(numValue(value.amount), "GRADE %");
      return;
    }
    if (!width || !height) {
      setCurrent(errorValue("NEED WIDTH + HEIGHT"), "SLOPE");
      return;
    }
    var grade = height / width * 100;
    var angle = radiansToDegrees(Math.atan(height / width));
    var ratio = width / height;
    setCurrent(numValue(ratio), "SLOPE RATIO");
    showMessage("Slope", "<ul><li>Ratio: <code>" + formatNumber(ratio) + ":1</code></li><li>Grade: <code>" + formatNumber(grade) + "%</code></li><li>Angle: <code>" + formatNumber(angle) + " deg</code></li></ul>");
    addTape("SLOPE", state.current);
  }

  function gradeFeature() {
    var width = getLength("width") || getLength("run");
    var height = getLength("height") || getLength("rise");
    var value = ensureValue();
    if (value && value.kind === "number") {
      state.settings.gradePct = value.amount;
      setCurrent(numValue(value.amount), "GRADE %");
      return;
    }
    if (!width || !height) {
      setCurrent(numValue(state.settings.gradePct || 0), "GRADE %");
      return;
    }
    var grade = height / width * 100;
    state.settings.gradePct = grade;
    setCurrent(numValue(grade), "GRADE %");
  }

  function soilFeature(which) {
    var value = ensureValue();
    if (value && value.kind === "volume") {
      state.variables[which] = cloneValue(value);
    }
    var bank = state.variables.bank ? state.variables.bank.amount : null;
    var loose = state.variables.loose ? state.variables.loose.amount : null;
    var compacted = state.variables.compacted ? state.variables.compacted.amount : null;
    if (which === "bank") {
      if (bank === null && loose !== null) { bank = loose / (1 + state.settings.swellPct / 100); }
      if (bank === null && compacted !== null) { bank = compacted / (1 - state.settings.shrinkPct / 100); }
      if (bank !== null) { state.variables.bank = makeValue("volume", bank, "cuyd"); setCurrent(state.variables.bank, "BANK"); return; }
    }
    if (which === "loose") {
      if (loose === null && bank !== null) { loose = bank * (1 + state.settings.swellPct / 100); }
      if (loose !== null) { state.variables.loose = makeValue("volume", loose, "cuyd"); setCurrent(state.variables.loose, "LOOSE"); return; }
    }
    if (which === "compacted") {
      if (compacted === null && bank !== null) { compacted = bank * (1 - state.settings.shrinkPct / 100); }
      if (compacted !== null) { state.variables.compacted = makeValue("volume", compacted, "cuyd"); setCurrent(state.variables.compacted, "COMPACT"); return; }
    }
    setCurrent(errorValue("NEED SOIL VOL"), which.toUpperCase());
  }

  function costFeature() {
    var value = ensureValue();
    if (state.store && value) {
      state.settings.unitCost = numericAmount(value);
      setCurrent(numValue(state.settings.unitCost), "STORED COST");
      return;
    }
    if (!value) {
      setCurrent(numValue(state.settings.unitCost), "COST");
      return;
    }
    setCurrent(makeValue("currency", numericAmount(value) * state.settings.unitCost, "$"), "TOTAL COST");
    addTape("COST", state.current);
  }

  function dmsFeature() {
    var value = ensureValue();
    if (!value) { return; }
    var n = numericAmount(value);
    var deg = Math.floor(Math.abs(n));
    var minFloat = (Math.abs(n) - deg) * 60;
    var min = Math.floor(minFloat);
    var sec = (minFloat - min) * 60;
    var sign = n < 0 ? "-" : "";
    setCurrent(makeValue("text", 0, sign + deg + " deg " + min + "' " + formatNumber(sec) + '"'), "DMS");
  }

  function unaryMath(kind) {
    var value = ensureValue();
    if (!value) { return; }
    var n = numericAmount(value);
    if (kind === "SQRT") { setCurrent(numValue(Math.sqrt(n)), "SQRT"); }
    if (kind === "SQUARE") { setCurrent(numValue(n * n), "X^2"); }
    if (kind === "RECIP") { setCurrent(numValue(1 / n), "1/X"); }
    addTape(kind, state.current);
  }

  function tapeFeature() {
    var html = "<ol>";
    var start = Math.max(0, state.tape.length - 20);
    for (var i = start; i < state.tape.length; i += 1) {
      html += "<li><code>" + escapeHtml(state.tape[i]) + "</code></li>";
    }
    html += "</ol>";
    showMessage("Paperless Tape", html);
  }

  function avgFeature() {
    if (!state.memoryCount) {
      setCurrent(numValue(0), "AVG");
      return;
    }
    setCurrent(numValue(state.memory / state.memoryCount), "AVG");
    addTape("AVG", state.current);
  }

  function registerFeature(id) {
    if (state.store) {
      state[id] = cloneValue(ensureValue() || numValue(0));
      setCurrent(state[id], "STORED " + id.toUpperCase());
    } else {
      setCurrent(state[id] || numValue(0), "RCL " + id.toUpperCase());
    }
  }

  function prefsFeature() {
    var s = state.settings;
    var html = "<ul>";
    html += "<li>Fraction resolution: <code>1/" + s.fractionDenominator + "</code></li>";
    html += "<li>Riser height: <code>" + escapeHtml(formatFeet(s.desiredRiserFt)) + "</code></li>";
    html += "<li>Tread width: <code>" + escapeHtml(formatFeet(s.desiredTreadFt)) + "</code></li>";
    html += "<li>On-center spacing: <code>" + escapeHtml(formatFeet(s.onCenterFt)) + "</code></li>";
    html += "<li>Block area: <code>" + formatNumber(s.blockAreaSqFt * 144) + " sq in</code></li>";
    html += "<li>Wt/Vol: <code>" + formatNumber(s.weightPerCuYdTon) + " ton/cu yd</code></li>";
    html += "<li>Waste: <code>" + formatNumber(s.wastePct) + "%</code></li>";
    html += "<li>Swell/Shrink: <code>" + formatNumber(s.swellPct) + "% / " + formatNumber(s.shrinkPct) + "%</code></li>";
    html += "</ul>";
    showMessage("Preferences", html);
  }

  function addMemory() {
    var value = ensureValue();
    if (!value) { return; }
    state.memory += numericAmount(value);
    state.memoryCount += 1;
    setCurrent(numValue(state.memory), "M+");
    addTape("M+", state.current);
    state.entry = "";
    state.awaitingEntry = true;
    clearModes();
  }

  function areaFromInputs() {
    if (state.current && state.current.kind === "area") { return state.current.amount; }
    var l = getLength("length");
    var w = getLength("width");
    var h = getLength("height");
    if (l && w) { return l * w; }
    if (l && h) { return l * h; }
    return 0;
  }

  function roomWallArea() {
    var l = getLength("length");
    var w = getLength("width");
    var h = getLength("height");
    if (!l || !w || !h) { return 0; }
    return 2 * h * (l + w);
  }

  function volumeFromInputs() {
    if (state.current && state.current.kind === "volume") { return state.current.amount; }
    var l = getLength("length");
    var w = getLength("width");
    var h = getLength("height");
    if (l && w && h) { return l * w * h; }
    return 0;
  }

  function applyWaste(amount) {
    return amount * (1 + state.settings.wastePct / 100);
  }

  function getLength(name) {
    var value = state.variables[name];
    if (value && value.kind === "length") { return value.amount; }
    if (value && value.kind === "number") { return value.amount; }
    return 0;
  }

  function readNumber() {
    if (!state.entry || state.entry === "-") { return null; }
    return parseFraction(state.entry);
  }

  function parseFraction(text) {
    var sign = 1;
    var s = String(text);
    if (s.charAt(0) === "-") {
      sign = -1;
      s = s.substring(1);
    }
    if (s.indexOf("-") > 0 && s.indexOf("/") > s.indexOf("-")) {
      var mixed = s.split("-");
      return sign * (parseFloat(mixed[0] || "0") + parseFraction(mixed[1]));
    }
    if (s.indexOf("/") >= 0) {
      var parts = s.split("/");
      var n = parseFloat(parts[0] || "0");
      var d = parseFloat(parts[1] || "1");
      if (!d) { d = 1; }
      return sign * n / d;
    }
    var v = parseFloat(s);
    if (isNaN(v)) { return null; }
    return sign * v;
  }

  function ensureValue() {
    var number = readNumber();
    if (number !== null) {
      return numValue(number);
    }
    return state.current ? cloneValue(state.current) : null;
  }

  function numericAmount(value) {
    if (!value) { return 0; }
    return value.amount;
  }

  function makeValue(kind, amount, unit) {
    return { kind: kind, amount: amount, unit: unit || "" };
  }

  function numValue(amount) {
    return makeValue("number", amount, "");
  }

  function lengthValue(amount) {
    return makeValue("length", amount, "ffi");
  }

  function errorValue(message) {
    return makeValue("error", 0, message);
  }

  function cloneValue(value) {
    if (!value) { return null; }
    return makeValue(value.kind, value.amount, value.unit);
  }

  function setCurrent(value, mode) {
    state.current = cloneValue(value);
    state.mode = mode || "";
    state.entry = "";
    state.awaitingEntry = true;
  }

  function addTape(label, value) {
    if (!value) { return; }
    state.tape.push(label + " = " + formatValue(value));
    if (state.tape.length > 20) {
      state.tape.shift();
    }
  }

  function nextRepeat(id) {
    if (state.lastFeature === id) {
      state.repeatCount += 1;
    } else {
      state.lastFeature = id;
      state.repeatCount = 1;
    }
  }

  function updateDisplay() {
    var main = byId("mainDisplay");
    var mode = byId("modeLine");
    var detail = byId("detailDisplay");
    if (state.welcome) {
      main.innerHTML = "Welcome to GabeCalc";
      detail.innerHTML = "TYPE OR TAP A NUMBER TO START";
    } else if (state.entry) {
      main.innerHTML = escapeHtml(state.entry);
      detail.innerHTML = "ENTRY";
    } else if (state.current) {
      main.innerHTML = escapeHtml(formatValue(state.current));
      detail.innerHTML = escapeHtml(detailForValue(state.current));
    } else {
      main.innerHTML = "0";
      detail.innerHTML = "FEET-INCH-FRACTION";
    }
    var flags = [];
    if (state.mode) { flags.push(state.mode); }
    if (state.operator) { flags.push("OP " + operatorLabel(state.operator)); }
    if (state.conv) { flags.push("CONV"); }
    if (state.store) { flags.push("STOR"); }
    if (state.recall) { flags.push("RCL"); }
    if (state.help) { flags.push("HELP LOCKED"); }
    mode.innerHTML = flags.length ? escapeHtml(flags.join("  ")) : "READY";
    updateButtonValues();
  }

  function updateButtonValues() {
    if (!document.querySelectorAll) { return; }
    var spans = document.querySelectorAll("[data-sub]");
    for (var i = 0; i < spans.length; i += 1) {
      var id = spans[i].getAttribute("data-sub");
      spans[i].innerHTML = escapeHtml(buttonSubText(id));
    }
  }

  function buttonSubText(id) {
    if (id === "length") { return state.variables.length ? formatValue(state.variables.length) : "save L"; }
    if (id === "width") { return state.variables.width ? formatValue(state.variables.width) : "save W"; }
    if (id === "height") { return state.variables.height ? formatValue(state.variables.height) : "save H"; }
    if (id === "rise") { return state.variables.rise ? formatValue(state.variables.rise) : "save rise"; }
    if (id === "run") { return state.variables.run ? formatValue(state.variables.run) : "save run"; }
    if (id === "pitch") { return state.variables.pitch !== null ? formatNumber(state.variables.pitch) + " in/12" : "pitch"; }
    if (id === "existing") { return state.variables.existing ? formatValue(state.variables.existing) : "save exist"; }
    if (id === "proposed") { return state.variables.proposed ? formatValue(state.variables.proposed) : "save prop"; }
    if (id === "bank") { return state.variables.bank ? formatValue(state.variables.bank) : "bank vol"; }
    if (id === "loose") { return state.variables.loose ? formatValue(state.variables.loose) : "+swell"; }
    if (id === "compacted") { return state.variables.compacted ? formatValue(state.variables.compacted) : "-shrink"; }
    if (id === "mplus") { return state.memoryCount ? formatNumber(state.memory) : "memory"; }
    if (id === "avg") { return state.memoryCount ? state.memoryCount + " vals" : "M+ avg"; }
    if (id === "m1") { return state.m1 ? formatValue(state.m1) : "empty"; }
    if (id === "m2") { return state.m2 ? formatValue(state.m2) : "empty"; }
    if (id === "m3") { return state.m3 ? formatValue(state.m3) : "empty"; }
    if (id === "blockSize") { return formatNumber(state.settings.blockAreaSqFt * 144) + " sq in"; }
    if (id === "boardWidth") { return formatFeet(state.settings.boardWidthFt); }
    if (id === "tileSize") { return formatFeet(state.settings.tileWidthFt); }
    if (id === "grout") { return formatFeet(state.settings.groutWidthFt); }
    if (id === "coverage") { return formatNumber(state.settings.paintCoverageSqFt) + " sf/gal"; }
    if (id === "bagYield") { return formatNumber(state.settings.concreteBagYieldCuFt) + " cu ft"; }
    if (id === "loadSize") { return formatNumber(state.settings.loadSizeCuYd) + " cu yd"; }
    if (id === "shrink") { return formatNumber(state.settings.shrinkPct) + "%"; }
    if (id === "swell") { return formatNumber(state.settings.swellPct) + "%"; }
    if (id === "waste") { return formatNumber(state.settings.wastePct) + "%"; }
    if (id === "wtvol") { return formatNumber(state.settings.weightPerCuYdTon) + " t/cy"; }
    if (id === "cost") { return "$" + formatNumber(state.settings.unitCost); }
    if (id === "tape") { return state.tape.length ? state.tape.length + " lines" : "empty"; }
    return "";
  }

  function formatValue(value) {
    if (!value) { return "0"; }
    if (value.kind === "error") { return value.unit || "ERROR"; }
    if (value.kind === "text") { return value.unit; }
    if (value.kind === "currency") { return "$" + formatNumber(value.amount); }
    if (value.kind === "weight") {
      if (value.unit === "kg") { return formatNumber(value.amount / 2.2046226218) + " kg"; }
      if (value.unit === "tons") { return formatNumber(value.amount / 2000) + " tons"; }
      if (value.unit === "metTons") { return formatNumber(value.amount / 2204.6226218) + " met tons"; }
      return formatNumber(value.amount) + " lb";
    }
    if (value.kind === "number") { return formatNumber(value.amount); }
    if (value.kind === "length") {
      if (value.unit === "in") { return formatInches(value.amount * 12); }
      if (value.unit === "yd") { return formatNumber(value.amount / 3) + " yd"; }
      if (value.unit === "m") { return formatNumber(value.amount * 0.3048) + " m"; }
      if (value.unit === "cm") { return formatNumber(value.amount * 30.48) + " cm"; }
      if (value.unit === "mm") { return formatNumber(value.amount * 304.8) + " mm"; }
      return formatFeet(value.amount);
    }
    if (value.kind === "area") {
      if (value.unit === "sqin") { return formatNumber(value.amount * 144) + " sq in"; }
      if (value.unit === "sqyd") { return formatNumber(value.amount / 9) + " sq yd"; }
      if (value.unit === "sqm") { return formatNumber(value.amount * 0.09290304) + " sq m"; }
      if (value.unit === "sqcm") { return formatNumber(value.amount * 929.0304) + " sq cm"; }
      if (value.unit === "sqmm") { return formatNumber(value.amount * 92903.04) + " sq mm"; }
      return formatNumber(value.amount) + " sq ft";
    }
    if (value.kind === "volume") {
      if (value.unit === "cuin") { return formatNumber(value.amount * 1728) + " cu in"; }
      if (value.unit === "cuft") { return formatNumber(value.amount) + " cu ft"; }
      if (value.unit === "cum") { return formatNumber(value.amount * 0.0283168466) + " cu m"; }
      if (value.unit === "cucm") { return formatNumber(value.amount * 28316.846592) + " cu cm"; }
      if (value.unit === "cumm") { return formatNumber(value.amount * 28316846.592) + " cu mm"; }
      return formatNumber(value.amount / 27) + " cu yd";
    }
    return formatNumber(value.amount);
  }

  function detailForValue(value) {
    if (!value) { return ""; }
    if (value.kind === "length") { return "LENGTH"; }
    if (value.kind === "area") { return "AREA"; }
    if (value.kind === "volume") { return "VOLUME"; }
    if (value.kind === "weight") { return "WEIGHT"; }
    if (value.kind === "currency") { return "CURRENCY"; }
    if (value.kind === "error") { return "CHECK INPUTS"; }
    return "NUMBER";
  }

  function formatNumber(n) {
    if (!isFinite(n)) { return "ERROR"; }
    var rounded = Math.round(n * 100000) / 100000;
    var s = String(rounded);
    if (s.indexOf("e") >= 0 || s.indexOf("E") >= 0) {
      s = rounded.toFixed(6);
    }
    if (s.indexOf(".") >= 0) {
      while (s.length > 1 && s.charAt(s.length - 1) === "0") {
        s = s.substring(0, s.length - 1);
      }
      if (s.charAt(s.length - 1) === ".") {
        s = s.substring(0, s.length - 1);
      }
    }
    return s;
  }

  function formatFeet(feet) {
    if (!isFinite(feet)) { return "ERROR"; }
    var sign = feet < 0 ? "-" : "";
    var totalInches = Math.abs(feet) * 12;
    var wholeFeet = Math.floor(totalInches / 12);
    var inches = totalInches - wholeFeet * 12;
    var den = state.settings.fractionDenominator;
    var wholeInches = Math.floor(inches);
    var frac = Math.round((inches - wholeInches) * den);
    if (frac === den) {
      wholeInches += 1;
      frac = 0;
    }
    if (wholeInches === 12) {
      wholeFeet += 1;
      wholeInches = 0;
    }
    var inchText = formatInchParts(wholeInches, frac, den);
    if (wholeFeet === 0) {
      return sign + inchText + " in";
    }
    return sign + wholeFeet + " ft " + inchText + " in";
  }

  function formatInches(inches) {
    var sign = inches < 0 ? "-" : "";
    inches = Math.abs(inches);
    var den = state.settings.fractionDenominator;
    var whole = Math.floor(inches);
    var frac = Math.round((inches - whole) * den);
    if (frac === den) {
      whole += 1;
      frac = 0;
    }
    return sign + formatInchParts(whole, frac, den) + " in";
  }

  function formatInchParts(whole, frac, den) {
    if (!frac) { return String(whole); }
    var g = gcd(frac, den);
    frac = frac / g;
    den = den / g;
    if (whole) {
      return whole + "-" + frac + "/" + den;
    }
    return frac + "/" + den;
  }

  function gcd(a, b) {
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function degreesToRadians(deg) {
    return deg * Math.PI / 180;
  }

  function radiansToDegrees(rad) {
    return rad * 180 / Math.PI;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}());
