// ===== FAMOUS VEHICLES, REAL AND FICTIONAL, BY TYPE =====
// [name, "real" or "fiction", year, Wikipedia article, photo article for fiction (a real vehicle it is based on, or "" ), short text]
// Written for this site from general knowledge; follow the links for full details.
const FAMOUS_VEH = {
  ship: [
    ["Titanic", "real", 1912, "Titanic", "", "The 'unsinkable' liner sank on her first voyage after hitting an iceberg; more than 1,500 people died."],
    ["Mayflower", "real", 1620, "Mayflower", "", "Carried the Pilgrims from England to Plymouth, Massachusetts, a founding story of the United States."],
    ["HMS Victory", "real", 1765, "HMS Victory", "", "Nelson's flagship at Trafalgar in 1805, still in commission and on show in Portsmouth."],
    ["Cutty Sark", "real", 1869, "Cutty Sark", "", "One of the fastest tea clippers ever built, now preserved in Greenwich, London."],
    ["USS Constitution", "real", 1797, "USS Constitution", "", "'Old Ironsides', the world's oldest commissioned warship still afloat."],
    ["Bismarck", "real", 1940, "German battleship Bismarck", "", "Germany's huge battleship sank HMS Hood and was hunted down and sunk in 1941."],
    ["Queen Mary 2", "real", 2003, "RMS Queen Mary 2", "", "The only ocean liner still running a regular transatlantic service."],
    ["Kon-Tiki", "real", 1947, "Kon-Tiki expedition", "", "Thor Heyerdahl's balsa-wood raft drifted 6,900 km across the Pacific."],
    ["The African Queen", "real", 1912, "African Queen (boat)", "", "The little steam launch from the 1951 film still carries tourists in Florida."],
    ["The Black Pearl", "fiction", 2003, "Black Pearl", "Lady Washington", "Captain Jack Sparrow's black-sailed pirate ship in Pirates of the Caribbean."],
    ["The Flying Dutchman", "fiction", 1790, "Flying Dutchman", "Fluyt", "A legendary ghost ship doomed to sail the oceans forever, never able to reach port."],
    ["The Pequod", "fiction", 1851, "Pequod (Moby-Dick)", "Charles W. Morgan (ship)", "Captain Ahab's whaling ship in Moby-Dick, lost chasing the white whale."],
    ["The Jolly Roger", "fiction", 1904, "Captain Hook", "Galleon", "Captain Hook's pirate ship in Peter Pan."]
  ],
  submarine: [
    ["Turtle", "real", 1775, "Turtle (submersible)", "", "A one-man, hand-cranked craft, the first submarine used in war."],
    ["H. L. Hunley", "real", 1864, "H. L. Hunley (submarine)", "", "The first submarine to sink an enemy warship, in the American Civil War."],
    ["USS Nautilus", "real", 1954, "USS Nautilus (SSN-571)", "", "The first nuclear-powered submarine and the first ship to reach the North Pole under the ice."],
    ["Trieste", "real", 1953, "Trieste (bathyscaphe)", "", "Carried two men to the deepest point of the ocean, the Challenger Deep, in 1960."],
    ["Kursk", "real", 1994, "Russian submarine Kursk (K-141)", "", "A Russian nuclear submarine lost with all 118 crew after an explosion in 2000."],
    ["U-96", "real", 1940, "German submarine U-96 (1940)", "", "The real U-boat that inspired the book and film Das Boot."],
    ["The Nautilus", "fiction", 1870, "Nautilus (fictional submarine)", "USS Nautilus (SSN-571)", "Captain Nemo's electric submarine in Jules Verne's Twenty Thousand Leagues Under the Seas."],
    ["Red October", "fiction", 1984, "The Hunt for Red October", "Typhoon-class submarine", "A silent Soviet missile submarine whose captain defects in Tom Clancy's novel."],
    ["The Yellow Submarine", "fiction", 1966, "Yellow Submarine (song)", "Submarine", "The Beatles' song and animated film about a cheerful yellow submarine."]
  ],
  space: [
    ["Sputnik 1", "real", 1957, "Sputnik 1", "", "The first artificial satellite; its beeping radio signal started the space race."],
    ["Vostok 1", "real", 1961, "Vostok 1", "", "Carried Yuri Gagarin, the first person in space, once around the Earth."],
    ["Saturn V", "real", 1967, "Saturn V", "", "The giant rocket that launched the Apollo missions to the Moon."],
    ["Apollo 11", "real", 1969, "Apollo 11", "", "The mission that first landed people on the Moon."],
    ["Voyager 1", "real", 1977, "Voyager 1", "", "The most distant human-made object, now in interstellar space."],
    ["Space Shuttle", "real", 1981, "Space Shuttle", "", "The reusable spaceplane flew 135 missions over 30 years."],
    ["Hubble Space Telescope", "real", 1990, "Hubble Space Telescope", "", "Changed astronomy with its sharp pictures of distant galaxies."],
    ["International Space Station", "real", 1998, "International Space Station", "", "Crewed without a break since 2000, the largest structure ever put in space."],
    ["Curiosity", "real", 2011, "Curiosity (rover)", "", "A car-sized nuclear-powered rover exploring Gale Crater on Mars."],
    ["USS Enterprise", "fiction", 1966, "Starship Enterprise", "Space Shuttle Enterprise", "Captain Kirk's starship in Star Trek; NASA named its first Space Shuttle after it."],
    ["Millennium Falcon", "fiction", 1977, "Millennium Falcon", "Space Shuttle Atlantis", "Han Solo's fast but battered freighter in Star Wars."],
    ["Discovery One", "fiction", 1968, "Discovery One", "Skylab", "The spaceship controlled by the computer HAL 9000 in 2001: A Space Odyssey."]
  ],
  military: [
    ["Mark I tank", "real", 1916, "Mark I tank", "", "The first tank used in battle, at the Somme in World War I."],
    ["T-34", "real", 1940, "T-34", "", "The Soviet tank that became the most-produced tank of World War II."],
    ["Tiger I", "real", 1942, "Tiger I", "", "Germany's feared heavy tank; Tiger 131 at Bovington is the only one still running."],
    ["M4 Sherman", "real", 1942, "M4 Sherman", "", "The main American tank of World War II, built in huge numbers."],
    ["Willys MB jeep", "real", 1941, "Willys MB", "", "The original Jeep, which General Eisenhower called one of the tools that won the war."],
    ["Humvee", "real", 1984, "Humvee", "", "The US military's wide, high-riding utility vehicle, later sold to civilians as the Hummer."],
    ["M1 Abrams", "real", 1980, "M1 Abrams", "", "The main American battle tank, powered by a gas turbine engine."],
    ["Fury", "fiction", 2014, "Fury (2014 film)", "M4 Sherman", "The Sherman tank and its crew in the 2014 war film starring Brad Pitt."]
  ],
  aircraft: [
    ["Wright Flyer", "real", 1903, "Wright Flyer", "", "The first powered aeroplane to fly, for 12 seconds at Kitty Hawk."],
    ["Spirit of St. Louis", "real", 1927, "Spirit of St. Louis", "", "Charles Lindbergh flew it alone, non-stop from New York to Paris."],
    ["Hindenburg", "real", 1936, "LZ 129 Hindenburg", "", "The largest airship ever flown, destroyed by fire in 1937."],
    ["Supermarine Spitfire", "real", 1938, "Supermarine Spitfire", "", "The fighter that became a symbol of the Battle of Britain."],
    ["Boeing 747", "real", 1970, "Boeing 747", "", "The 'jumbo jet' that made long-distance flying affordable."],
    ["Concorde", "real", 1976, "Concorde", "", "The supersonic airliner crossed the Atlantic in about three and a half hours."],
    ["SR-71 Blackbird", "real", 1966, "Lockheed SR-71 Blackbird", "", "The fastest jet aircraft ever, at more than three times the speed of sound."],
    ["Air Force One", "real", 1990, "Air Force One", "", "The call sign of the plane carrying the US President, usually a Boeing VC-25."],
    ["Airbus A380", "real", 2007, "Airbus A380", "", "The largest passenger airliner, with two full decks."],
    ["Airwolf", "fiction", 1984, "Airwolf", "Bell 222", "A supersonic, heavily armed helicopter in the 1980s TV series."],
    ["Maverick's F-14", "fiction", 1986, "Top Gun", "Grumman F-14 Tomcat", "The Tomcat flown by Tom Cruise's character in Top Gun."],
    ["Snoopy's Sopwith Camel", "fiction", 1965, "Snoopy", "Sopwith Camel", "Snoopy imagines his doghouse is a Sopwith Camel chasing the Red Baron."]
  ],
  train: [
    ["Stephenson's Rocket", "real", 1829, "Stephenson's Rocket", "", "The early steam locomotive whose design shaped railways for 150 years."],
    ["The General", "real", 1855, "The General (locomotive)", "", "The locomotive stolen in the Great Locomotive Chase of 1862."],
    ["Flying Scotsman", "real", 1923, "LNER Class A3 4472 Flying Scotsman", "", "The first steam locomotive officially recorded at 100 mph."],
    ["Mallard", "real", 1938, "LNER Class A4 4468 Mallard", "", "Holds the world speed record for steam: 126 mph (203 km/h)."],
    ["Big Boy", "real", 1941, "Union Pacific Big Boy", "", "Among the largest steam locomotives ever built."],
    ["Orient Express", "real", 1883, "Orient Express", "", "The luxury train from Paris to Istanbul, made famous by Agatha Christie."],
    ["Shinkansen 0 Series", "real", 1964, "0 Series Shinkansen", "", "The first 'bullet train', opened for the Tokyo Olympics."],
    ["TGV", "real", 1981, "TGV", "", "France's high-speed train, which reached 574.8 km/h in a 2007 test."],
    ["Hogwarts Express", "fiction", 1997, "Hogwarts Express", "GWR 4900 Class 5972 Olton Hall", "The red steam train to Hogwarts; the films used the real engine Olton Hall."],
    ["Thomas the Tank Engine", "fiction", 1946, "Thomas the Tank Engine", "LB&SCR E2 class", "The cheerful blue engine from the Railway Series books and TV show."],
    ["The Polar Express", "fiction", 1985, "The Polar Express", "Pere Marquette 1225", "The magical Christmas train of the book and film, based on a real locomotive."]
  ],
  tram: [
    ["San Francisco cable cars", "real", 1873, "San Francisco cable car system", "", "The world's last manually operated cable car system."],
    ["PCC streetcar", "real", 1936, "PCC streetcar", "", "A streamlined American tram design used in cities around the world."],
    ["Melbourne W-class tram", "real", 1923, "W-class Melbourne tram", "", "Green-and-gold trams that became a symbol of Melbourne."],
    ["Gross-Lichterfelde tramway", "real", 1881, "Gross-Lichterfelde Tramway", "", "The world's first electric tram line, built by Siemens in Berlin."],
    ["A Streetcar Named Desire", "fiction", 1947, "A Streetcar Named Desire", "New Orleans streetcars", "Tennessee Williams' play takes its name from a real New Orleans tram line."]
  ],
  bus: [
    ["AEC Routemaster", "real", 1956, "AEC Routemaster", "", "London's red double-decker with an open platform at the back."],
    ["Rosa Parks bus", "real", 1948, "Rosa Parks bus", "", "The bus where Rosa Parks refused to give up her seat in 1955, now in a museum."],
    ["Yellow school bus", "real", 1939, "School bus", "", "The yellow colour was chosen in 1939 so school buses are easy to see."],
    ["The Knight Bus", "fiction", 1999, "Harry Potter and the Prisoner of Azkaban", "AEC Regent III RT", "A purple triple-decker bus for stranded witches and wizards."],
    ["The Magic School Bus", "fiction", 1986, "The Magic School Bus", "School bus", "Ms. Frizzle's bus shrinks, flies and dives on science field trips."],
    ["The Speed bus", "fiction", 1994, "Speed (1994 film)", "GM New Look bus", "A bus rigged to explode if it slows below 50 mph in the film Speed."]
  ],
  truck: [
    ["Mack Bulldog", "real", 1916, "Mack AC", "", "A tough truck that gave Mack its bulldog mascot."],
    ["Unimog", "real", 1948, "Unimog", "", "Mercedes-Benz's go-anywhere working truck."],
    ["BelAZ 75710", "real", 2013, "BelAZ 75710", "", "The world's largest dump truck, carrying about 450 tonnes."],
    ["Bigfoot", "real", 1979, "Bigfoot (truck)", "", "The first monster truck, which started a whole motorsport."],
    ["The Duel truck", "fiction", 1971, "Duel (1971 film)", "Peterbilt 281", "A menacing tanker truck chases a driver across the desert in Spielberg's first film."],
    ["Optimus Prime", "fiction", 1984, "Optimus Prime", "Peterbilt 379", "The Autobot leader who turns from a truck into a robot."],
    ["The Rubber Duck", "fiction", 1978, "Convoy (1978 film)", "Mack Trucks", "The trucker hero's Mack in the film Convoy, based on a hit song."]
  ],
  construction: [
    ["Bagger 293", "real", 1995, "Bagger 293", "", "A bucket-wheel excavator, the heaviest land vehicle ever built."],
    ["Big Muskie", "real", 1969, "Big Muskie", "", "The largest single-bucket digging machine ever made."],
    ["Caterpillar D9", "real", 1954, "Caterpillar D9", "", "A huge bulldozer used on building sites and by armies."],
    ["Backhoe loader", "real", 1953, "Backhoe loader", "", "The digger with a bucket at each end, popularised by JCB."],
    ["Scoop", "fiction", 1998, "Bob the Builder", "Backhoe loader", "Bob the Builder's yellow digger, who always says 'Can we fix it?'"]
  ],
  emergency: [
    ["Ahrens-Fox fire engine", "real", 1912, "Ahrens-Fox Fire Engine Company", "", "Famous for the large silver ball on the front of its pump."],
    ["Ford Crown Victoria Police Interceptor", "real", 1992, "Ford Crown Victoria Police Interceptor", "", "The classic American police car for two decades."],
    ["Ecto-1", "fiction", 1984, "Ecto-1", "Hearse", "The Ghostbusters' converted ambulance."],
    ["Car 54", "fiction", 1961, "Car 54, Where Are You?", "Plymouth Belvedere", "The patrol car of the bumbling officers in the TV comedy."]
  ],
  tractor: [
    ["Fordson", "real", 1917, "Fordson", "", "Henry Ford's cheap mass-produced tractor that brought machines to small farms."],
    ["Ferguson TE20", "real", 1946, "Ferguson TE20", "", "The 'Little Grey Fergie', which also drove to the South Pole in 1958."],
    ["Big Bud 747", "real", 1977, "Big Bud 747", "", "The largest farm tractor in the world."],
    ["Lamborghini tractors", "real", 1948, "Lamborghini Trattori", "", "Ferruccio Lamborghini built tractors before he built supercars."],
    ["Tractor Tom", "fiction", 2002, "Tractor Tom", "Ferguson TE20", "A friendly red tractor in a British children's TV series."]
  ],
  bicycle: [
    ["Dandy horse", "real", 1817, "Dandy horse", "", "Karl Drais's pedal-less running machine, the ancestor of the bicycle."],
    ["Penny-farthing", "real", 1871, "Penny-farthing", "", "The high-wheeler with a huge front wheel and a tiny back one."],
    ["Safety bicycle", "real", 1885, "Safety bicycle", "", "Equal wheels and a chain drive: the shape of almost every bike since."],
    ["Brompton", "real", 1976, "Brompton Bicycle", "", "The folding bike that packs down small enough to carry on a train."],
    ["E.T.'s flying bike", "fiction", 1982, "E.T. the Extra-Terrestrial", "BMX bike", "Elliott's BMX flies across the moon in E.T."],
    ["Pee-wee's bike", "fiction", 1985, "Pee-wee's Big Adventure", "Cruiser bicycle", "Pee-wee Herman's beloved red bike, stolen at the start of the film."]
  ],
  motorcycle: [
    ["Daimler Reitwagen", "real", 1885, "Daimler Reitwagen", "", "Often called the first motorcycle, with a petrol engine and wooden frame."],
    ["Brough Superior SS100", "real", 1924, "Brough Superior SS100", "", "'The Rolls-Royce of motorcycles', ridden by T. E. Lawrence."],
    ["Vespa", "real", 1946, "Vespa", "", "The Italian scooter that became a style icon."],
    ["Honda Super Cub", "real", 1958, "Honda Super Cub", "", "The best-selling motor vehicle ever, with more than 100 million built."],
    ["Harley-Davidson Electra Glide", "real", 1965, "Harley-Davidson Electra Glide", "", "Harley's big touring bike."],
    ["Captain America", "fiction", 1969, "Easy Rider", "Chopper (motorcycle)", "Peter Fonda's star-spangled chopper in Easy Rider."],
    ["The Great Escape Triumph", "fiction", 1963, "The Great Escape (film)", "Triumph TR6 Trophy", "Steve McQueen jumps a border fence on it in The Great Escape."],
    ["Kaneda's bike", "fiction", 1988, "Akira (1988 film)", "Sport bike", "The glowing red bike from the anime Akira."]
  ],
  special: [
    ["SR.N1", "real", 1959, "SR.N1", "", "The first practical hovercraft, which crossed the English Channel in 1959."],
    ["SR.N4", "real", 1968, "SR.N4", "", "The largest passenger hovercraft, carrying cars across the Channel until 2000."],
    ["Ski-Doo", "real", 1959, "Ski-Doo", "", "Bombardier's snowmobile, which changed life in snowy northern regions."],
    ["Gold State Coach", "real", 1762, "Gold State Coach", "", "The gilded carriage used at British coronations."],
    ["Cinderella's coach", "fiction", 1697, "Cinderella", "Gold State Coach", "A pumpkin turned into a golden coach by her fairy godmother."]
  ]
};
