// ===== CAR PARTS =====
// System: id, n, colour, blurb. Part: s (system), n (name), what (what it does), life (typical service life / care), signs (signs of a problem).
// Service intervals vary a lot between cars; always follow the owner's manual.
const SYSTEMS = [
  { id: "engine", n: "Engine", color: "#ff7a45", blurb: "Burns fuel and air to make the power that turns the wheels." },
  { id: "fuel", n: "Fuel & air", color: "#f5b942", blurb: "Brings clean air and the right amount of fuel into the engine." },
  { id: "drivetrain", n: "Transmission & drivetrain", color: "#a77bff", blurb: "Carries power from the engine or motor to the wheels." },
  { id: "suspension", n: "Suspension & steering", color: "#3fb6ff", blurb: "Keeps the tyres on the road, gives a smooth ride and lets you steer." },
  { id: "brakes", n: "Brakes", color: "#ff4d6d", blurb: "Turns the car's movement into heat to slow it down safely." },
  { id: "electrical", n: "Electrical", color: "#ffd84d", blurb: "Starts the car, charges the battery and powers lights and electronics." },
  { id: "cooling", n: "Cooling", color: "#4dd4c6", blurb: "Stops the engine from overheating and warms the cabin." },
  { id: "exhaust", n: "Exhaust", color: "#9aa4b5", blurb: "Carries away burnt gases, cleans them and makes the car quieter." },
  { id: "body", n: "Body, wheels & interior", color: "#7fd36b", blurb: "The shell, glass, wheels, tyres and safety equipment." },
  { id: "ev", n: "Electric & hybrid", color: "#46e08a", blurb: "Parts found in battery-electric and hybrid cars." }
];
const PARTS = [
  // Engine
  { s: "engine", n: "Engine block", what: "The heavy metal casting that holds the cylinders, where pistons move up and down. Usually iron or aluminium.", life: "Lasts the life of the car if oil and coolant are looked after.", signs: "Coolant in the oil (milky oil), cracks, or heavy smoke after overheating." },
  { s: "engine", n: "Pistons and rings", what: "Pistons are pushed down by burning fuel; the rings seal the gap against the cylinder wall.", life: "Usually 200,000 km or more with regular oil changes.", signs: "Blue exhaust smoke, high oil use, loss of power." },
  { s: "engine", n: "Crankshaft", what: "Turns the up-and-down motion of the pistons into rotation, like the pedals on a bicycle.", life: "Lasts the life of the engine.", signs: "Deep knocking noise from the bottom of the engine." },
  { s: "engine", n: "Camshaft and valves", what: "The camshaft opens and closes the valves that let air in and exhaust out, in time with the pistons.", life: "Long-lived; some engines need valve clearances checked.", signs: "Ticking noise, rough running, loss of power." },
  { s: "engine", n: "Timing belt or chain", what: "Links the crankshaft to the camshaft so the valves and pistons move in step.", life: "Belts are usually replaced every 60,000 to 160,000 km; chains often last much longer.", signs: "Rattling at start-up (chain). A snapped belt can wreck some engines, so change it on time." },
  { s: "engine", n: "Cylinder head and gasket", what: "The head sits on top of the block and holds the valves; the gasket seals the joint between them.", life: "Lasts the life of the engine unless it overheats.", signs: "White sweet-smelling smoke, losing coolant, overheating." },
  { s: "engine", n: "Engine oil and filter", what: "Oil keeps moving parts from touching and carries heat away; the filter traps dirt.", life: "Change every 10,000 to 30,000 km or once a year, depending on the car.", signs: "Oil warning light, low level on the dipstick, very dark or gritty oil." },
  { s: "engine", n: "Turbocharger", what: "Uses exhaust gas to spin a fan that pushes extra air into the engine, so a small engine makes more power.", life: "Often lasts 150,000 km or more with clean oil.", signs: "Whistling or siren noise, blue smoke, loss of power." },
  // Fuel & air
  { s: "fuel", n: "Fuel injectors", what: "Spray a fine mist of fuel into the engine at exactly the right moment.", life: "Often 150,000 km or more.", signs: "Misfires, rough idle, fuel smell, poor fuel economy." },
  { s: "fuel", n: "Fuel pump", what: "Pumps fuel from the tank to the engine. Usually sits inside the tank.", life: "Often 150,000 km or more; running on an almost empty tank can shorten its life.", signs: "Whining from the tank, sputtering at speed, car won't start." },
  { s: "fuel", n: "Air filter", what: "Cleans dust and insects out of the air before it reaches the engine.", life: "Replace every 20,000 to 40,000 km, more often in dusty places.", signs: "Visibly dirty filter, slightly lower power and economy." },
  { s: "fuel", n: "Throttle body", what: "A valve that opens wider when you press the accelerator to let more air in.", life: "Long-lived; may need cleaning.", signs: "Unsteady idle, hesitation when pulling away." },
  { s: "fuel", n: "Spark plugs", what: "Make the spark that lights the fuel and air in a petrol engine. Diesels use glow plugs instead.", life: "Every 30,000 to 100,000 km depending on the type.", signs: "Misfires, hard starting, poor fuel economy." },
  // Drivetrain
  { s: "drivetrain", n: "Clutch", what: "In a manual car, connects and disconnects the engine from the gearbox so you can change gear.", life: "Often 100,000 to 200,000 km, depending on driving style.", signs: "Engine revs rise but the car does not speed up (slipping), burning smell, high biting point." },
  { s: "drivetrain", n: "Gearbox (transmission)", what: "Changes the ratio between engine speed and wheel speed. Can be manual, automatic, dual-clutch or CVT.", life: "Usually the life of the car; automatic gearboxes may need fluid changes.", signs: "Slipping, harsh or late gear changes, grinding, whining." },
  { s: "drivetrain", n: "Differential", what: "Lets the left and right wheels turn at different speeds when going round a corner.", life: "Long-lived; some need oil changes.", signs: "Whining or howling that changes with speed." },
  { s: "drivetrain", n: "Driveshafts and CV joints", what: "Carry power to the wheels. Constant-velocity (CV) joints let them bend as the wheels steer and move.", life: "Long-lived if the rubber boots are not torn.", signs: "Clicking noise when turning at full lock, grease on the inside of the wheel." },
  { s: "drivetrain", n: "Transfer case", what: "In four-wheel-drive cars, splits power between the front and rear axles.", life: "Long-lived; fluid may need changing.", signs: "Trouble engaging 4WD, grinding, clunks." },
  // Suspension & steering
  { s: "suspension", n: "Shock absorbers (dampers)", what: "Stop the car from bouncing after a bump by slowing the movement of the springs.", life: "Often 80,000 to 150,000 km.", signs: "Floaty or bouncy ride, nose diving under braking, oil leaks on the shock." },
  { s: "suspension", n: "Springs", what: "Hold up the weight of the car and absorb bumps. Usually coil springs; trucks may use leaf springs.", life: "Usually the life of the car, but they can break with rust.", signs: "One corner sits lower, clunk over bumps." },
  { s: "suspension", n: "Control arms and bushings", what: "Arms hold the wheels in place; rubber bushings let them move without metal-on-metal contact.", life: "Bushings often wear out after 100,000 km or more.", signs: "Clunks, vague steering, uneven tyre wear." },
  { s: "suspension", n: "Anti-roll bar", what: "A metal bar linking left and right sides to stop the body leaning in corners.", life: "The bar lasts; its small links and bushes wear.", signs: "Knocking over uneven roads, more body lean." },
  { s: "suspension", n: "Steering rack", what: "Turns the steering wheel's rotation into the side-to-side motion that points the wheels. Most cars now have electric power assistance.", life: "Usually long-lived.", signs: "Heavy or notchy steering, fluid leak, knocking through the wheel." },
  { s: "suspension", n: "Wheel bearings", what: "Let each wheel spin smoothly on its hub.", life: "Often 150,000 km or more.", signs: "Humming or growling that gets louder with speed or when turning." },
  // Brakes
  { s: "brakes", n: "Brake pads", what: "Pads squeeze the brake disc to slow the wheel. They are designed to wear away.", life: "Often 30,000 to 70,000 km; much longer on electric cars that use regenerative braking.", signs: "Squealing or grinding, warning light, longer stopping distance." },
  { s: "brakes", n: "Brake discs (rotors)", what: "Metal discs that turn with the wheel and get squeezed by the pads.", life: "Usually every second or third set of pads.", signs: "Vibration through the pedal or steering wheel when braking, deep grooves." },
  { s: "brakes", n: "Calipers", what: "Clamp the pads onto the disc using hydraulic pressure.", life: "Long-lived but can stick, especially if the car is not used often.", signs: "Car pulls to one side, one wheel very hot, burning smell." },
  { s: "brakes", n: "Brake fluid and lines", what: "Fluid carries the force from your foot to the calipers through metal and rubber lines.", life: "Change fluid every two years or so, because it absorbs water.", signs: "Spongy or sinking pedal, fluid warning light, leaks." },
  { s: "brakes", n: "ABS", what: "The anti-lock braking system pulses the brakes to stop wheels locking, so you can still steer in an emergency stop.", life: "Long-lived; wheel speed sensors sometimes fail.", signs: "ABS warning light on the dashboard." },
  { s: "brakes", n: "Parking brake", what: "Holds the car still when parked. Older cars use a lever and cable, newer ones an electric button.", life: "Long-lived; cables can stretch or seize.", signs: "Car rolls when parked, warning light, lever pulls up too far." },
  // Electrical
  { s: "electrical", n: "12-volt battery", what: "Powers the starter motor and electronics when the engine is off. Electric cars have one too.", life: "Usually 3 to 6 years; cold weather is hardest on it.", signs: "Slow cranking, dim lights, battery warning light." },
  { s: "electrical", n: "Alternator", what: "Driven by the engine, it makes electricity to recharge the battery while driving.", life: "Often 150,000 km or more.", signs: "Battery light while driving, flat battery, whining noise." },
  { s: "electrical", n: "Starter motor", what: "A small, strong electric motor that spins the engine to start it.", life: "Often 150,000 km or more; stop-start cars use tougher starters.", signs: "Clicking when you turn the key, grinding, nothing happens." },
  { s: "electrical", n: "ECU (engine computer)", what: "The engine control unit reads sensors and controls fuel, spark and much more. Modern cars have dozens of computers.", life: "Usually the life of the car.", signs: "Check-engine light, strange faults; a mechanic reads error codes with a scanner." },
  { s: "electrical", n: "Sensors", what: "Oxygen, speed, temperature, airflow and other sensors tell the computers what is happening.", life: "Vary; oxygen sensors often 100,000 to 150,000 km.", signs: "Check-engine light, higher fuel use." },
  { s: "electrical", n: "Lights", what: "Headlights, brake lights and indicators. Halogen bulbs are being replaced by long-lasting LEDs.", life: "Halogen bulbs a few years; LEDs often the life of the car.", signs: "A dashboard warning or fast-blinking indicator." },
  // Cooling
  { s: "cooling", n: "Radiator", what: "Air flowing through the thin fins cools the hot coolant from the engine.", life: "Often 10 years or more.", signs: "Leaks, overheating, sweet smell." },
  { s: "cooling", n: "Water pump", what: "Pushes coolant around the engine and radiator.", life: "Often replaced with the timing belt.", signs: "Coolant leak at the front of the engine, overheating, whining." },
  { s: "cooling", n: "Thermostat", what: "A valve that stays closed while the engine warms up, then opens to send coolant to the radiator.", life: "Often 100,000 km or more.", signs: "Temperature gauge too high or too low, weak heater." },
  { s: "cooling", n: "Coolant (antifreeze)", what: "A mix of water and antifreeze that carries heat away and stops freezing and rust.", life: "Change every 2 to 10 years depending on the type.", signs: "Low level, rusty colour, overheating." },
  { s: "cooling", n: "Air conditioning", what: "A compressor pumps refrigerant around a loop to cool and dry the cabin air.", life: "Compressors often last 10 years or more; the gas may need topping up.", signs: "Warm air, bad smell, noise when the AC is on." },
  // Exhaust
  { s: "exhaust", n: "Exhaust manifold", what: "Collects hot exhaust gas from each cylinder into one pipe.", life: "Long-lived; can crack with heat.", signs: "Ticking noise, exhaust smell under the bonnet." },
  { s: "exhaust", n: "Catalytic converter", what: "Uses precious metals (platinum, palladium, rhodium) to turn harmful gases into less harmful ones.", life: "Often 150,000 km or more.", signs: "Rotten-egg smell, rattling, check-engine light. A target for thieves because of its metals." },
  { s: "exhaust", n: "Particulate filter (DPF/GPF)", what: "Traps soot from diesel (and some petrol) engines and burns it off from time to time.", life: "Long-lived if the car gets regular longer drives.", signs: "Warning light, loss of power, especially if most trips are short." },
  { s: "exhaust", n: "Muffler (silencer)", what: "Chambers and baffles that reduce the noise of the exhaust.", life: "Often 5 to 10 years; rust is the enemy.", signs: "Loud, rumbling exhaust, rattling or holes." },
  // Body
  { s: "body", n: "Chassis and body shell", what: "Most cars use a 'unibody', where the body itself is the frame. Big trucks often use a separate ladder frame.", life: "The life of the car, if rust is kept away.", signs: "Rust bubbles, doors that no longer close well after an accident." },
  { s: "body", n: "Tyres", what: "The only part of the car that touches the road. Tread grooves push water away.", life: "Often 40,000 to 80,000 km, and replace at about 6 to 10 years old whatever the tread.", signs: "Tread under the legal minimum, cracks, bulges, uneven wear." },
  { s: "body", n: "Wheels (rims)", what: "Usually steel or aluminium alloy. Size is written on the tyre, for example 205/55 R16.", life: "Long-lived unless bent on a kerb or pothole.", signs: "Vibration at speed, slow puncture." },
  { s: "body", n: "Airbags", what: "Fill with gas in a fraction of a second in a crash to cushion people.", life: "Usually the life of the car; some recalls replace faulty units.", signs: "Airbag warning light stays on." },
  { s: "body", n: "Seatbelts", what: "Hold people in place in a crash. The three-point belt was invented at Volvo in 1959.", life: "The life of the car; replace after a serious crash.", signs: "Frayed webbing, belt won't retract or lock." },
  { s: "body", n: "Windscreen and wipers", what: "Laminated safety glass that stays in one piece when it breaks. Many have cameras for driver-assistance systems.", life: "Wiper blades every year or so.", signs: "Chips or cracks in your view, streaky wipers." },
  // EV
  { s: "ev", n: "Traction battery", what: "A large pack of lithium-ion cells that stores the energy to drive the car.", life: "Most are guaranteed for about 8 years or 160,000 km and often last much longer.", signs: "Shorter range than when new; warning messages." },
  { s: "ev", n: "Electric motor", what: "Turns electricity into motion. It has very few moving parts and gives full force from a standstill.", life: "Usually the life of the car.", signs: "Rare; unusual whine or warning lights." },
  { s: "ev", n: "Inverter", what: "Changes the battery's direct current (DC) into the alternating current (AC) the motor uses, and controls its speed.", life: "Usually the life of the car.", signs: "Loss of power, warning light." },
  { s: "ev", n: "Onboard charger", what: "Changes AC from a home socket into DC to charge the battery. DC fast chargers bypass it.", life: "Usually the life of the car.", signs: "Will not charge at home but works at fast chargers." },
  { s: "ev", n: "Regenerative braking", what: "When you lift off or brake, the motor works as a generator and puts energy back into the battery.", life: "Not a wearing part; it helps brake pads last much longer.", signs: "Less 'engine braking' feel when the battery is full or cold." },
  { s: "ev", n: "Charging port", what: "Where the cable plugs in. Common types are CCS, NACS (Tesla), CHAdeMO and the Chinese GB/T.", life: "Long-lived; keep it clean and dry.", signs: "Cable won't lock, charging stops early." }
];

// ===== EXTRA SECTIONS FOR THE PARTS PAGE =====
// [task, how often (typical), why]
const MAINTENANCE = [
  ["Check tyre pressures", "Every month and before long trips", "Wrong pressure wears tyres, wastes fuel and hurts grip."],
  ["Check oil level", "Every month, or every other fuel stop", "Low oil can wreck an engine quickly."],
  ["Check lights and wipers", "Every month", "You need to see and be seen."],
  ["Top up screen wash and coolant", "Every month", "Keep both at the marks on their tanks (check coolant only when the engine is cold)."],
  ["Change engine oil and filter", "Every 10,000 to 30,000 km or yearly", "Fresh oil protects moving parts."],
  ["Replace air filter", "Every 20,000 to 40,000 km", "A clean filter helps power and economy."],
  ["Replace cabin (pollen) filter", "Every year or 20,000 km", "Cleaner air inside and better demisting."],
  ["Rotate tyres", "Every 10,000 km or so", "Helps all four tyres wear evenly."],
  ["Change brake fluid", "Every 2 years", "Old fluid absorbs water and can boil under hard braking."],
  ["Replace wiper blades", "Every year", "Rubber hardens and streaks."],
  ["Replace spark plugs", "Every 30,000 to 100,000 km", "Worn plugs cause misfires and waste fuel."],
  ["Replace timing belt", "Every 60,000 to 160,000 km or as the manual says", "A snapped belt can destroy some engines."],
  ["Replace coolant", "Every 2 to 10 years by type", "Stops rust and freezing."],
  ["Test or replace 12-volt battery", "Test yearly after 3 years old", "Batteries often fail on the first cold morning."]
];
// [light, colour (red, amber, green, blue), meaning, what to do]
const WARNING_LIGHTS = [
  ["Oil pressure (oil can)", "red", "Oil pressure is too low.", "Stop safely and switch off the engine. Check the oil level; do not drive until fixed."],
  ["Engine temperature (thermometer)", "red", "The engine is overheating.", "Stop safely, switch off and let it cool. Never open a hot radiator cap."],
  ["Battery / charging", "red", "The battery is not being charged.", "Switch off extras and drive to a garage soon; the car may stop when the battery runs flat."],
  ["Brake system (!)", "red", "Parking brake is on, brake fluid is low or there is a brake fault.", "Release the parking brake. If it stays on, stop and get help."],
  ["Airbag / SRS", "red", "The airbag system has a fault and may not work in a crash.", "Have it checked as soon as possible."],
  ["Seatbelt reminder", "red", "Someone is not wearing a seatbelt.", "Buckle up."],
  ["Check engine (engine outline)", "amber", "The engine computer found a fault. Flashing means a serious misfire.", "If flashing, slow down and get it checked now. If steady, book a check soon."],
  ["ABS", "amber", "Anti-lock brakes are off. Normal brakes still work.", "Drive carefully and get it checked."],
  ["Tyre pressure (TPMS)", "amber", "One or more tyres are low.", "Check and inflate the tyres at the next chance."],
  ["Traction / stability control", "amber", "Flashing: the system is working on a slippery road. Steady: it is off or faulty.", "Slow down on slippery roads; get it checked if it stays on."],
  ["Glow plug (coil)", "amber", "Diesel engines: plugs are heating before start-up.", "Wait until it goes out, then start."],
  ["Particulate filter (DPF)", "amber", "The soot filter is getting full.", "Drive at steady speed on a faster road for 15 to 20 minutes, or see a garage."],
  ["Low fuel", "amber", "Fuel is running low.", "Fill up soon; running dry can harm the fuel pump."],
  ["Ready / EV ready", "green", "An electric or hybrid car is on and ready to drive, even if silent.", "Nothing; take care, the car moves silently."],
  ["Main beam", "blue", "High-beam headlights are on.", "Dip them for oncoming traffic."]
];
// [term, meaning]
const GLOSSARY = [
  ["Horsepower (hp) / kilowatt (kW)", "How much power an engine or motor makes. 1 kW is about 1.34 hp."],
  ["Torque (Nm)", "Turning force, which you feel as pulling power when you accelerate."],
  ["RPM", "Revolutions per minute: how fast the engine is turning."],
  ["Displacement (cc / litres)", "The total volume of an engine's cylinders. A 2.0-litre engine has 2,000 cc."],
  ["FWD / RWD / AWD / 4WD", "Front-, rear-, all- or four-wheel drive: which wheels are powered."],
  ["Manual / automatic / DCT / CVT", "Gearbox types: you change gear, it changes for you, a dual-clutch automatic, or a continuously variable belt with no fixed gears."],
  ["Hybrid / plug-in hybrid (PHEV)", "A car with both an engine and an electric motor. A plug-in hybrid has a bigger battery you can charge from a socket."],
  ["BEV", "Battery-electric vehicle: runs only on electricity."],
  ["kWh", "Kilowatt-hour, the unit of battery size. More kWh usually means more range."],
  ["Regenerative braking", "Using the electric motor as a generator to slow down and recharge the battery."],
  ["Turbocharger / supercharger", "Pumps that push extra air into the engine for more power. A turbo is driven by exhaust gas, a supercharger by a belt."],
  ["OBD-II", "The standard diagnostic socket under the dashboard, used to read fault codes."],
  ["Unibody / body-on-frame", "A car body that is its own frame, or a body bolted on a separate ladder frame (common on trucks)."],
  ["Kerb weight", "How much the car weighs empty, with fluids but no people or luggage."],
  ["Drag coefficient (Cd)", "How easily a car slips through the air. Lower is better for speed and economy."],
  ["ADAS", "Advanced driver-assistance systems, such as automatic emergency braking and lane-keeping."]
];
// [name, url, what it is]
const USEFUL_LINKS = [
  ["NHTSA recalls (USA)", "https://www.nhtsa.gov/recalls", "Check a vehicle for open safety recalls by its VIN."],
  ["Check MOT history (UK)", "https://www.gov.uk/check-mot-history", "See the test results and mileage of any UK car."],
  ["Euro NCAP", "https://www.euroncap.com/", "Crash-test safety ratings for cars sold in Europe."],
  ["IIHS", "https://www.iihs.org/ratings", "US Insurance Institute for Highway Safety crash ratings."],
  ["ANCAP", "https://www.ancap.com.au/", "Crash-test ratings for Australia and New Zealand."],
  ["FuelEconomy.gov", "https://www.fueleconomy.gov/", "Official US fuel economy and electric range figures."],
  ["EV Database", "https://ev-database.org/", "Real-world range and charging data for electric cars."],
  ["Wikipedia: Automobile", "https://en.wikipedia.org/wiki/Car", "A long, well-sourced history of the car."],
  ["Wikipedia: Automotive engineering", "https://en.wikipedia.org/wiki/Automotive_engineering", "How cars are designed and built."]
];
