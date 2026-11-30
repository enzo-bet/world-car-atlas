// ===== FAMOUS SPACECRAFT, REAL AND FICTIONAL, AND SPACE MILESTONES =====
// [name, "real" or "fiction", year, Wikipedia article, photo article for fiction (a real craft) or "", short text]
// Written for this site from general knowledge; follow the links for full details.
const SPACE_FAMOUS = {
  crewed: [
    ["Vostok 1", "real", 1961, "Vostok 1", "", "Carried Yuri Gagarin, the first person in space, once around the Earth in 108 minutes."],
    ["Apollo command module", "real", 1966, "Apollo command and service module", "", "The capsule that took astronauts to the Moon and back."],
    ["Soyuz", "real", 1967, "Soyuz (spacecraft)", "", "The Russian capsule flying since 1967, the longest-serving crewed spacecraft."],
    ["Space Shuttle", "real", 1981, "Space Shuttle", "", "The reusable spaceplane flew 135 missions and helped build the ISS."],
    ["Buran", "real", 1988, "Buran (spacecraft)", "", "The Soviet shuttle flew once, uncrewed and fully automatic, in 1988."],
    ["Shenzhou", "real", 2003, "Shenzhou (spacecraft)", "", "Carried Yang Liwei, China's first astronaut, in 2003."],
    ["Crew Dragon", "real", 2020, "SpaceX Dragon 2", "", "The first privately built spacecraft to carry astronauts to the ISS."],
    ["USS Enterprise", "fiction", 1966, "Starship Enterprise", "Space Shuttle Enterprise", "Captain Kirk's starship in Star Trek; NASA named its first Space Shuttle after it."],
    ["Millennium Falcon", "fiction", 1977, "Millennium Falcon", "Space Shuttle Atlantis", "Han Solo's fast, battered freighter in Star Wars."],
    ["The TARDIS", "fiction", 1963, "TARDIS", "Police box", "The Doctor's time machine and spaceship in Doctor Who, bigger on the inside than a police box."],
    ["Serenity", "fiction", 2002, "Firefly (TV series)", "Buran (spacecraft)", "The patched-up cargo ship of Captain Mal Reynolds in Firefly."],
    ["Planet Express Ship", "fiction", 1999, "Futurama", "Space Shuttle Discovery", "The delivery ship flown by Leela in Futurama."],
    ["Rocinante", "fiction", 2011, "The Expanse (novel series)", "SpaceX Starship", "The warship-turned-home of James Holden's crew in The Expanse."]
  ],
  rocket: [
    ["V-2", "real", 1944, "V-2 rocket", "", "A German wartime missile, the first human-made object to reach space."],
    ["R-7 Semyorka", "real", 1957, "R-7 Semyorka", "", "Launched Sputnik and Gagarin; its descendants still launch Soyuz today."],
    ["Saturn V", "real", 1967, "Saturn V", "", "The giant rocket that sent the Apollo astronauts to the Moon."],
    ["Falcon 9", "real", 2010, "Falcon 9", "", "Its first stage lands itself and flies again, which made launches much cheaper."],
    ["Starship", "real", 2023, "SpaceX Starship", "", "The largest and most powerful rocket ever flown."],
    ["Tintin's Moon rocket", "fiction", 1953, "Destination Moon (comics)", "V-2 rocket", "The red-and-white chequered rocket in Hergé's Tintin, based on the V-2."],
    ["Thunderbird 3", "fiction", 1965, "Thunderbirds (TV series)", "Saturn V", "International Rescue's orange space rocket in Thunderbirds."]
  ],
  lander: [
    ["Apollo Lunar Module", "real", 1969, "Apollo Lunar Module", "", "'The Eagle has landed': the craft that set people down on the Moon."],
    ["Viking 1", "real", 1976, "Viking 1", "", "The first lander to work successfully on Mars and send back pictures."],
    ["Philae", "real", 2014, "Philae (spacecraft)", "", "The first craft to land on a comet."],
    ["Chang'e 4", "real", 2019, "Chang'e 4", "", "The first soft landing on the far side of the Moon."],
    ["Eagle Transporter", "fiction", 1975, "Space: 1999", "Apollo Lunar Module", "The workhorse craft of Moonbase Alpha in Space: 1999."]
  ],
  rover: [
    ["Lunokhod 1", "real", 1970, "Lunokhod 1", "", "The first rover on another world, driven by remote control from Earth."],
    ["Lunar Roving Vehicle", "real", 1971, "Lunar Roving Vehicle", "", "The Apollo astronauts' electric 'moon buggy'; three are still on the Moon."],
    ["Sojourner", "real", 1997, "Sojourner (rover)", "", "The first rover on Mars, about the size of a microwave oven."],
    ["Curiosity", "real", 2012, "Curiosity (rover)", "", "A car-sized nuclear-powered rover exploring Gale Crater on Mars."],
    ["Perseverance", "real", 2021, "Perseverance (rover)", "", "Collects Martian rock samples and carried the Ingenuity helicopter."],
    ["The Martian's rover", "fiction", 2011, "The Martian (Weir novel)", "Curiosity (rover)", "Mark Watney's rover, which he modifies to drive across Mars."]
  ],
  probe: [
    ["Pioneer 10", "real", 1972, "Pioneer 10", "", "The first probe to cross the asteroid belt and fly past Jupiter."],
    ["Voyager 1", "real", 1977, "Voyager 1", "", "The most distant human-made object, now in interstellar space."],
    ["Cassini–Huygens", "real", 1997, "Cassini–Huygens", "", "Orbited Saturn for 13 years and dropped a lander onto its moon Titan."],
    ["Rosetta", "real", 2004, "Rosetta (spacecraft)", "", "The first spacecraft to orbit a comet."],
    ["New Horizons", "real", 2006, "New Horizons", "", "Gave us the first close-up pictures of Pluto in 2015."],
    ["Parker Solar Probe", "real", 2018, "Parker Solar Probe", "", "The fastest human-made object and the closest to the Sun."],
    ["Discovery One", "fiction", 1968, "Discovery One", "Skylab", "The ship run by the computer HAL 9000 in 2001: A Space Odyssey."],
    ["Endurance", "fiction", 2014, "Interstellar (film)", "International Space Station", "The ring-shaped ship that travels through a wormhole in Interstellar."]
  ],
  satellite: [
    ["Sputnik 1", "real", 1957, "Sputnik 1", "", "The first artificial satellite; its beeping radio signal started the space race."],
    ["Explorer 1", "real", 1958, "Explorer 1", "", "America's first satellite, which discovered the Van Allen radiation belts."],
    ["Telstar 1", "real", 1962, "Telstar 1", "", "Relayed the first live television pictures across the Atlantic."],
    ["Landsat 1", "real", 1972, "Landsat 1", "", "Began the longest-running programme of photographing Earth from space."],
    ["Starlink", "real", 2019, "Starlink", "", "SpaceX's network of thousands of internet satellites."]
  ],
  telescope: [
    ["Hubble Space Telescope", "real", 1990, "Hubble Space Telescope", "", "Changed astronomy with its sharp pictures of distant galaxies."],
    ["Chandra X-ray Observatory", "real", 1999, "Chandra X-ray Observatory", "", "Sees the X-rays given off by black holes and exploding stars."],
    ["Kepler", "real", 2009, "Kepler space telescope", "", "Found thousands of planets orbiting other stars."],
    ["James Webb Space Telescope", "real", 2021, "James Webb Space Telescope", "", "The largest space telescope, looking back to the first galaxies."]
  ],
  station: [
    ["Salyut 1", "real", 1971, "Salyut 1", "", "The first space station."],
    ["Skylab", "real", 1973, "Skylab", "", "America's first space station, built from a Saturn V rocket stage."],
    ["Mir", "real", 1986, "Mir", "", "The Soviet and Russian station, home to astronauts for 15 years."],
    ["International Space Station", "real", 1998, "International Space Station", "", "Crewed without a break since 2000, the largest structure ever put in space."],
    ["Tiangong", "real", 2021, "Tiangong space station", "", "China's own permanently crewed space station."],
    ["The Death Star", "fiction", 1977, "Death Star", "International Space Station", "The Empire's moon-sized battle station in Star Wars."],
    ["Space Station V", "fiction", 1968, "2001: A Space Odyssey (film)", "Mir", "The spinning wheel-shaped station in 2001: A Space Odyssey."]
  ],
  cargo: [
    ["Progress", "real", 1978, "Progress (spacecraft)", "", "The uncrewed Russian freighter that has supplied space stations since 1978."],
    ["Cargo Dragon", "real", 2010, "SpaceX Dragon 1", "", "The first commercial spacecraft to deliver cargo to the ISS."],
    ["Automated Transfer Vehicle", "real", 2008, "Automated Transfer Vehicle", "", "Europe's large supply ship for the ISS, named after famous scientists."]
  ],
  other: []
};
const SPACE_MILESTONES = [
  [1944, "A V-2 rocket becomes the first human-made object to reach space"], [1957, "Sputnik 1, the first satellite; Laika the dog orbits aboard Sputnik 2"],
  [1961, "Yuri Gagarin becomes the first person in space"], [1963, "Valentina Tereshkova becomes the first woman in space"], [1965, "Alexei Leonov makes the first spacewalk"],
  [1969, "Apollo 11 lands Neil Armstrong and Buzz Aldrin on the Moon"], [1971, "Salyut 1, the first space station"], [1976, "Viking 1 lands on Mars"],
  [1977, "The two Voyager probes are launched"], [1981, "The Space Shuttle flies for the first time"], [1990, "The Hubble Space Telescope is launched"],
  [1997, "Sojourner becomes the first rover on Mars"], [1998, "The first parts of the International Space Station are launched"], [2003, "Yang Liwei becomes China's first astronaut"],
  [2012, "Voyager 1 reaches interstellar space"], [2015, "A Falcon 9 first stage lands upright after a launch"], [2019, "Chang'e 4 lands on the far side of the Moon"],
  [2020, "Crew Dragon carries astronauts to the ISS"], [2021, "The James Webb Space Telescope is launched"], [2022, "Artemis I flies around the Moon and back"]
];
