export type AircraftSpec = {
  name: string;
  capacity: string;
  range: string;
  cruiseSpeed: string;
  ceiling: string;
  firstFlight: string;
  funFact: string;
};

export const aircraftSpecs: Record<string, AircraftSpec> = {
  "Airbus A220-100": {
    name: "Airbus A220-100",
    capacity: "100–135 passengers",
    range: "Up to 3,450 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "September 2013",
    funFact: "The A220 was originally developed as the Bombardier CSeries before becoming part of the Airbus family.",
  },

  "Airbus A220-300": {
    name: "Airbus A220-300",
    capacity: "120–160 passengers",
    range: "Up to 3,600 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "February 2015",
    funFact: "The A220-300 is known for its wide cabin and unusually large windows for a small narrowbody aircraft.",
  },

  "Airbus A319": {
    name: "Airbus A319",
    capacity: "124–156 passengers",
    range: "Up to 3,750 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "39,000 ft",
    firstFlight: "August 1995",
    funFact: "The A319 is a shorter version of the A320 and is often used on thinner routes that still need mainline aircraft comfort.",
  },

  "Airbus A320": {
    name: "Airbus A320",
    capacity: "150–180 passengers",
    range: "Up to 3,300 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "39,000 ft",
    firstFlight: "February 1987",
    funFact: "The A320 was the first commercial airliner family to use full fly-by-wire flight controls.",
  },

  "Airbus A320neo": {
    name: "Airbus A320neo",
    capacity: "165–194 passengers",
    range: "Up to 3,500 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "39,000 ft",
    firstFlight: "September 2014",
    funFact: "The A320neo improves fuel efficiency with newer engines and sharklet wingtip devices.",
  },

  "Airbus A321": {
    name: "Airbus A321",
    capacity: "185–236 passengers",
    range: "Up to 3,200 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "39,000 ft",
    firstFlight: "March 1993",
    funFact: "The A321 is the stretched version of the A320 and became one of Airbus’s most important narrowbody aircraft.",
  },

  "Airbus A321neo": {
    name: "Airbus A321neo",
    capacity: "180–244 passengers",
    range: "Up to 4,000 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "39,000 ft",
    firstFlight: "February 2016",
    funFact: "The A321neo is one of the most popular long-range narrowbody aircraft, often used on routes that previously needed larger jets.",
  },

  "Airbus A330-200": {
    name: "Airbus A330-200",
    capacity: "246–406 passengers",
    range: "Up to 7,250 nautical miles",
    cruiseSpeed: "Mach 0.82",
    ceiling: "41,450 ft",
    firstFlight: "August 1997",
    funFact: "The A330-200 was designed as a shorter, longer-range version of the A330-300.",
  },

  "Airbus A330-300": {
    name: "Airbus A330-300",
    capacity: "277–440 passengers",
    range: "Up to 6,350 nautical miles",
    cruiseSpeed: "Mach 0.82",
    ceiling: "41,450 ft",
    firstFlight: "November 1992",
    funFact: "The A330-300 became a very popular widebody for medium and long-haul routes thanks to its strong capacity and efficiency.",
  },

  "Airbus A330-900neo": {
    name: "Airbus A330-900neo",
    capacity: "260–300 passengers",
    range: "Up to 7,200 nautical miles",
    cruiseSpeed: "Mach 0.82",
    ceiling: "41,450 ft",
    firstFlight: "October 2017",
    funFact: "The A330neo keeps the proven A330 design but adds newer engines, updated wings, and improved cabin features.",
  },

  "Airbus A350-900": {
    name: "Airbus A350-900",
    capacity: "300–350 passengers",
    range: "Up to 8,100 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "43,100 ft",
    firstFlight: "June 2013",
    funFact: "The A350-900 is known for its quiet cabin, high efficiency, and long-range performance on intercontinental routes.",
  },

  "Airbus A350-1000": {
    name: "Airbus A350-1000",
    capacity: "350–410 passengers",
    range: "Up to 8,700 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "43,100 ft",
    firstFlight: "November 2016",
    funFact: "The A350-1000 is the largest A350 variant and competes directly with large long-haul twinjets like the Boeing 777 family.",
  },

  "Airbus A380-800": {
    name: "Airbus A380-800",
    capacity: "500–853 passengers",
    range: "Up to 8,000 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "43,000 ft",
    firstFlight: "April 2005",
    funFact: "The A380 is the world’s largest passenger aircraft and has two full passenger decks.",
  },

  "Boeing 717-200": {
    name: "Boeing 717-200",
    capacity: "106–117 passengers",
    range: "Up to 2,060 nautical miles",
    cruiseSpeed: "Mach 0.77",
    ceiling: "37,000 ft",
    firstFlight: "September 1998",
    funFact: "The Boeing 717 was originally developed as the McDonnell Douglas MD-95 before Boeing acquired McDonnell Douglas.",
  },

  "Boeing 737-700": {
    name: "Boeing 737-700",
    capacity: "126–149 passengers",
    range: "Up to 3,010 nautical miles",
    cruiseSpeed: "Mach 0.785",
    ceiling: "41,000 ft",
    firstFlight: "February 1997",
    funFact: "The 737-700 became especially popular with Southwest Airlines and other short-haul operators.",
  },

  "Boeing 737-800": {
    name: "Boeing 737-800",
    capacity: "162–189 passengers",
    range: "Up to 2,935 nautical miles",
    cruiseSpeed: "Mach 0.785",
    ceiling: "41,000 ft",
    firstFlight: "July 1997",
    funFact: "The 737-800 became one of the most widely used short and medium-haul aircraft in the world.",
  },

  "Boeing 737-900": {
    name: "Boeing 737-900",
    capacity: "177–220 passengers",
    range: "Up to 2,950 nautical miles",
    cruiseSpeed: "Mach 0.785",
    ceiling: "41,000 ft",
    firstFlight: "August 2000",
    funFact: "The 737-900 is the stretched member of the Boeing 737 Next Generation family.",
  },

  "Boeing 737 MAX 8": {
    name: "Boeing 737 MAX 8",
    capacity: "162–210 passengers",
    range: "Up to 3,550 nautical miles",
    cruiseSpeed: "Mach 0.79",
    ceiling: "41,000 ft",
    firstFlight: "January 2016",
    funFact: "The 737 MAX 8 is part of Boeing’s updated 737 family, using more efficient engines and redesigned winglets.",
  },

  "Boeing 737 MAX 9": {
    name: "Boeing 737 MAX 9",
    capacity: "178–220 passengers",
    range: "Up to 3,550 nautical miles",
    cruiseSpeed: "Mach 0.79",
    ceiling: "41,000 ft",
    firstFlight: "April 2017",
    funFact: "The 737 MAX 9 is a stretched MAX variant designed for higher capacity on busy narrowbody routes.",
  },

  "Boeing 747-400": {
    name: "Boeing 747-400",
    capacity: "416–524 passengers",
    range: "Up to 7,260 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "45,100 ft",
    firstFlight: "April 1988",
    funFact: "The 747-400 became one of the most iconic long-haul aircraft of the 1990s and 2000s.",
  },

  "Boeing 747-8": {
    name: "Boeing 747-8",
    capacity: "410–605 passengers",
    range: "Up to 7,730 nautical miles",
    cruiseSpeed: "Mach 0.855",
    ceiling: "43,100 ft",
    firstFlight: "February 2010",
    funFact: "The 747-8 is the longest passenger aircraft Boeing has ever built.",
  },

  "Boeing 757-200": {
    name: "Boeing 757-200",
    capacity: "178–239 passengers",
    range: "Up to 3,915 nautical miles",
    cruiseSpeed: "Mach 0.80",
    ceiling: "42,000 ft",
    firstFlight: "February 1982",
    funFact: "The 757-200 is loved by aviation fans for its strong takeoff performance and powerful engines.",
  },

  "Boeing 767-300": {
    name: "Boeing 767-300",
    capacity: "218–269 passengers",
    range: "Up to 5,980 nautical miles",
    cruiseSpeed: "Mach 0.80",
    ceiling: "43,100 ft",
    firstFlight: "January 1986",
    funFact: "The 767-300 helped popularize long-range twin-engine transatlantic flights.",
  },

  "Boeing 767-400": {
    name: "Boeing 767-400",
    capacity: "245–304 passengers",
    range: "Up to 5,625 nautical miles",
    cruiseSpeed: "Mach 0.80",
    ceiling: "43,100 ft",
    firstFlight: "October 1999",
    funFact: "The 767-400ER is the longest 767 variant and is mainly operated by a small number of airlines.",
  },

  "Boeing 777-200": {
    name: "Boeing 777-200",
    capacity: "305–440 passengers",
    range: "Up to 5,240 nautical miles",
    cruiseSpeed: "Mach 0.84",
    ceiling: "43,100 ft",
    firstFlight: "June 1994",
    funFact: "The 777 was Boeing’s first aircraft designed entirely with computer-aided design.",
  },

  "Boeing 777-200ER": {
    name: "Boeing 777-200ER",
    capacity: "301–400 passengers",
    range: "Up to 7,065 nautical miles",
    cruiseSpeed: "Mach 0.84",
    ceiling: "43,100 ft",
    firstFlight: "October 1996",
    funFact: "The 777-200ER extended the 777’s reach and became a major aircraft for long-haul international routes.",
  },

  "Boeing 777-300ER": {
    name: "Boeing 777-300ER",
    capacity: "314–396 passengers",
    range: "Up to 7,370 nautical miles",
    cruiseSpeed: "Mach 0.84",
    ceiling: "43,100 ft",
    firstFlight: "February 2003",
    funFact: "The 777-300ER became one of the most successful long-haul widebody aircraft ever built.",
  },

  "Boeing 777-9": {
    name: "Boeing 777-9",
    capacity: "384–426 passengers",
    range: "Up to 7,285 nautical miles",
    cruiseSpeed: "Mach 0.84",
    ceiling: "43,100 ft",
    firstFlight: "January 2020",
    funFact: "The 777-9 has folding wingtips, allowing its very large wingspan to fit at standard airport gates.",
  },

  "Boeing 787-8": {
    name: "Boeing 787-8",
    capacity: "242–248 passengers",
    range: "Up to 7,305 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "43,000 ft",
    firstFlight: "December 2009",
    funFact: "The 787-8 was the first Dreamliner variant and introduced Boeing’s composite-heavy widebody design.",
  },

  "Boeing 787-9": {
    name: "Boeing 787-9",
    capacity: "250–296 passengers",
    range: "Up to 7,565 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "43,000 ft",
    firstFlight: "September 2013",
    funFact: "The 787-9 uses composite materials for much of its structure, helping reduce weight and improve fuel efficiency.",
  },

  "Boeing 787-10": {
    name: "Boeing 787-10",
    capacity: "318–336 passengers",
    range: "Up to 6,330 nautical miles",
    cruiseSpeed: "Mach 0.85",
    ceiling: "41,100 ft",
    firstFlight: "March 2017",
    funFact: "The 787-10 is the longest Dreamliner variant and is optimized for high-capacity medium-to-long-haul routes.",
  },

  "Embraer E170": {
    name: "Embraer E170",
    capacity: "66–78 passengers",
    range: "Up to 2,100 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "February 2002",
    funFact: "The E170 helped launch Embraer’s E-Jet family, which became very popular for regional and short-haul flying.",
  },

  "Embraer E175": {
    name: "Embraer E175",
    capacity: "76–88 passengers",
    range: "Up to 2,200 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "June 2003",
    funFact: "The E175 is especially popular with regional airlines because it feels more comfortable than many older regional jets.",
  },

  "Embraer E190": {
    name: "Embraer E190",
    capacity: "96–114 passengers",
    range: "Up to 2,450 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "March 2004",
    funFact: "The E190 bridges the gap between regional jets and smaller mainline aircraft.",
  },

  "Embraer E195-E2": {
    name: "Embraer E195-E2",
    capacity: "120–146 passengers",
    range: "Up to 2,600 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "March 2017",
    funFact: "The E195-E2 is the largest Embraer commercial jet and is nicknamed the 'Profit Hunter.'",
  },

  "Bombardier CRJ700": {
    name: "Bombardier CRJ700",
    capacity: "66–78 passengers",
    range: "Up to 1,650 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "May 1999",
    funFact: "The CRJ700 was developed from the CRJ200 but offered more range, capacity, and comfort.",
  },

  "Bombardier CRJ900": {
    name: "Bombardier CRJ900",
    capacity: "76–90 passengers",
    range: "Up to 1,550 nautical miles",
    cruiseSpeed: "Mach 0.78",
    ceiling: "41,000 ft",
    firstFlight: "February 2001",
    funFact: "The CRJ900 is one of the larger members of the CRJ family and is widely used by regional carriers.",
  },

  "Airbus A300-600": {
  name: "Airbus A300-600",
  capacity: "250–320 passengers",
  range: "Up to 4,050 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "41,000 ft",
  firstFlight: "July 1983",
  funFact: "The A300 was the world's first twin-engine widebody airliner.",
},

"Airbus A310-300": {
  name: "Airbus A310-300",
  capacity: "220–280 passengers",
  range: "Up to 5,150 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "41,000 ft",
  firstFlight: "July 1985",
  funFact: "The A310 was Airbus' first aircraft capable of true long-haul operations.",
},

"Airbus A318": {
  name: "Airbus A318",
  capacity: "107–132 passengers",
  range: "Up to 3,100 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "39,000 ft",
  firstFlight: "January 2002",
  funFact: "The A318 is the smallest member of the A320 family.",
},

"Airbus A319neo": {
  name: "Airbus A319neo",
  capacity: "120–150 passengers",
  range: "Up to 3,750 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "39,000 ft",
  firstFlight: "March 2017",
  funFact: "The A319neo combines the compact A319 fuselage with fuel-efficient new engines.",
},

"Airbus A321LR": {
  name: "Airbus A321LR",
  capacity: "180–220 passengers",
  range: "Up to 4,000 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "39,000 ft",
  firstFlight: "January 2018",
  funFact: "The A321LR allows airlines to fly transatlantic routes with a narrowbody aircraft.",
},

"Airbus A321XLR": {
  name: "Airbus A321XLR",
  capacity: "180–220 passengers",
  range: "Up to 4,700 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "39,000 ft",
  firstFlight: "June 2022",
  funFact: "The A321XLR is currently the longest-range single-aisle airliner in the world.",
},

"Airbus A330-800neo": {
  name: "Airbus A330-800neo",
  capacity: "220–260 passengers",
  range: "Up to 8,150 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,100 ft",
  firstFlight: "November 2018",
  funFact: "The A330-800neo has one of the longest ranges of any Airbus aircraft.",
},

"Airbus A340-200": {
  name: "Airbus A340-200",
  capacity: "240–280 passengers",
  range: "Up to 8,000 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "April 1992",
  funFact: "The A340-200 was designed for ultra-long-haul routes before the 777 era.",
},

"Airbus A340-300": {
  name: "Airbus A340-300",
  capacity: "250–300 passengers",
  range: "Up to 7,400 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "October 1991",
  funFact: "The A340-300 was one of Airbus' most successful long-haul aircraft in the 1990s.",
},

"Airbus A340-500": {
  name: "Airbus A340-500",
  capacity: "300–350 passengers",
  range: "Up to 9,000 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "February 2002",
  funFact: "The A340-500 once operated the world's longest nonstop flight between Singapore and New York.",
},

"Airbus A340-600": {
  name: "Airbus A340-600",
  capacity: "320–380 passengers",
  range: "Up to 7,900 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "April 2001",
  funFact: "The A340-600 is longer than the Airbus A380.",
},

"Boeing 727-200": {
  name: "Boeing 727-200",
  capacity: "134–189 passengers",
  range: "Up to 2,550 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "42,000 ft",
  firstFlight: "July 1967",
  funFact: "The 727-200 was one of the most successful trijet airliners ever built.",
},

"Boeing 737-100": {
  name: "Boeing 737-100",
  capacity: "85–103 passengers",
  range: "Up to 1,540 nautical miles",
  cruiseSpeed: "Mach 0.74",
  ceiling: "35,000 ft",
  firstFlight: "April 1967",
  funFact: "The 737-100 was the original Boeing 737 variant and was much shorter than modern 737s.",
},

"Boeing 737-200": {
  name: "Boeing 737-200",
  capacity: "97–130 passengers",
  range: "Up to 2,060 nautical miles",
  cruiseSpeed: "Mach 0.74",
  ceiling: "37,000 ft",
  firstFlight: "August 1967",
  funFact: "The 737-200 became popular because it could operate from smaller airports and rougher runways.",
},

"Boeing 737-300": {
  name: "Boeing 737-300",
  capacity: "126–149 passengers",
  range: "Up to 2,255 nautical miles",
  cruiseSpeed: "Mach 0.745",
  ceiling: "37,000 ft",
  firstFlight: "February 1984",
  funFact: "The 737-300 launched the Boeing 737 Classic family.",
},

"Boeing 737-400": {
  name: "Boeing 737-400",
  capacity: "147–188 passengers",
  range: "Up to 2,060 nautical miles",
  cruiseSpeed: "Mach 0.745",
  ceiling: "37,000 ft",
  firstFlight: "February 1988",
  funFact: "The 737-400 was the stretched member of the 737 Classic family.",
},

"Boeing 737-500": {
  name: "Boeing 737-500",
  capacity: "108–132 passengers",
  range: "Up to 2,375 nautical miles",
  cruiseSpeed: "Mach 0.745",
  ceiling: "37,000 ft",
  firstFlight: "June 1989",
  funFact: "The 737-500 replaced the older 737-200 while keeping similar size and improved efficiency.",
},

"Boeing 737-600": {
  name: "Boeing 737-600",
  capacity: "108–130 passengers",
  range: "Up to 3,235 nautical miles",
  cruiseSpeed: "Mach 0.785",
  ceiling: "41,000 ft",
  firstFlight: "January 1998",
  funFact: "The 737-600 is one of the rarest 737 Next Generation variants.",
},

"Boeing 737 MAX 7": {
  name: "Boeing 737 MAX 7",
  capacity: "138–172 passengers",
  range: "Up to 3,850 nautical miles",
  cruiseSpeed: "Mach 0.79",
  ceiling: "41,000 ft",
  firstFlight: "March 2018",
  funFact: "The 737 MAX 7 is the smallest member of the MAX family but has one of the best ranges.",
},

"Boeing 737 MAX 10": {
  name: "Boeing 737 MAX 10",
  capacity: "188–230 passengers",
  range: "Up to 3,100 nautical miles",
  cruiseSpeed: "Mach 0.79",
  ceiling: "41,000 ft",
  firstFlight: "June 2021",
  funFact: "The 737 MAX 10 is the largest Boeing 737 variant ever built.",
},

"Boeing 747-100": {
  name: "Boeing 747-100",
  capacity: "366–452 passengers",
  range: "Up to 4,620 nautical miles",
  cruiseSpeed: "Mach 0.84",
  ceiling: "45,100 ft",
  firstFlight: "February 1969",
  funFact: "The 747-100 was the original Jumbo Jet and changed long-haul air travel forever.",
},

"Boeing 747-200": {
  name: "Boeing 747-200",
  capacity: "366–480 passengers",
  range: "Up to 6,560 nautical miles",
  cruiseSpeed: "Mach 0.84",
  ceiling: "45,100 ft",
  firstFlight: "October 1970",
  funFact: "The 747-200 improved range and payload, making it a major aircraft for intercontinental routes.",
},

"Boeing 747-300": {
  name: "Boeing 747-300",
  capacity: "400–496 passengers",
  range: "Up to 6,330 nautical miles",
  cruiseSpeed: "Mach 0.84",
  ceiling: "45,100 ft",
  firstFlight: "October 1982",
  funFact: "The 747-300 introduced the stretched upper deck that later became iconic on the 747-400.",
},

"Boeing 757-300": {
  name: "Boeing 757-300",
  capacity: "243–289 passengers",
  range: "Up to 3,395 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "42,000 ft",
  firstFlight: "August 1998",
  funFact: "The 757-300 is the longest single-aisle Boeing airliner ever produced.",
},

"Boeing 767-200": {
  name: "Boeing 767-200",
  capacity: "181–255 passengers",
  range: "Up to 3,850 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "43,100 ft",
  firstFlight: "September 1981",
  funFact: "The 767-200 was Boeing’s first widebody twinjet and helped shape modern long-haul flying.",
},

"Boeing 777-300": {
  name: "Boeing 777-300",
  capacity: "368–550 passengers",
  range: "Up to 6,030 nautical miles",
  cruiseSpeed: "Mach 0.84",
  ceiling: "43,100 ft",
  firstFlight: "October 1997",
  funFact: "The 777-300 was designed as a high-capacity replacement for older 747s on busy routes.",
},

"Boeing 787-3": {
  name: "Boeing 787-3",
  capacity: "290–330 passengers",
  range: "Planned up to 3,050 nautical miles",
  cruiseSpeed: "Mach 0.85",
  ceiling: "43,000 ft",
  firstFlight: "Canceled before first flight",
  funFact: "The 787-3 was planned as a short-range high-capacity Dreamliner but was canceled before production.",
},

"Embraer E135": {
  name: "Embraer E135",
  capacity: "37 passengers",
  range: "Up to 1,750 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "37,000 ft",
  firstFlight: "July 1998",
  funFact: "The E135 was the shortest member of Embraer's successful ERJ family.",
},

"Embraer E140": {
  name: "Embraer E140",
  capacity: "44 passengers",
  range: "Up to 1,650 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "37,000 ft",
  firstFlight: "June 2000",
  funFact: "The E140 was designed specifically for regional airlines in the United States.",
},

"Embraer E145": {
  name: "Embraer E145",
  capacity: "50 passengers",
  range: "Up to 2,000 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "37,000 ft",
  firstFlight: "August 1995",
  funFact: "The E145 became one of the most popular regional jets in North America.",
},

"Embraer E190-E2": {
  name: "Embraer E190-E2",
  capacity: "97–114 passengers",
  range: "Up to 2,850 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "May 2016",
  funFact: "The E190-E2 uses Pratt & Whitney geared turbofan engines for improved efficiency.",
},

"Embraer E195": {
  name: "Embraer E195",
  capacity: "108–132 passengers",
  range: "Up to 2,300 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "December 2004",
  funFact: "The E195 is the largest aircraft in Embraer's original E-Jet family.",
},

"Embraer Lineage 1000": {
  name: "Embraer Lineage 1000",
  capacity: "19 passengers",
  range: "Up to 4,600 nautical miles",
  cruiseSpeed: "Mach 0.82",
  ceiling: "41,000 ft",
  firstFlight: "October 2008",
  funFact: "The Lineage 1000 is essentially a luxury business jet based on the E190.",
},

"Bombardier CRJ100": {
  name: "Bombardier CRJ100",
  capacity: "50 passengers",
  range: "Up to 1,650 nautical miles",
  cruiseSpeed: "Mach 0.81",
  ceiling: "41,000 ft",
  firstFlight: "May 1991",
  funFact: "The CRJ100 was Bombardier's first regional jet.",
},

"Bombardier CRJ200": {
  name: "Bombardier CRJ200",
  capacity: "50 passengers",
  range: "Up to 1,700 nautical miles",
  cruiseSpeed: "Mach 0.81",
  ceiling: "41,000 ft",
  firstFlight: "1995",
  funFact: "The CRJ200 is still widely used by regional airlines despite its age.",
},

"Bombardier CRJ1000": {
  name: "Bombardier CRJ1000",
  capacity: "97–104 passengers",
  range: "Up to 1,650 nautical miles",
  cruiseSpeed: "Mach 0.81",
  ceiling: "41,000 ft",
  firstFlight: "September 2008",
  funFact: "The CRJ1000 is the largest member of the CRJ family.",
},

"Bombardier Dash 8 Q400": {
  name: "Bombardier Dash 8 Q400",
  capacity: "68–90 passengers",
  range: "Up to 1,100 nautical miles",
  cruiseSpeed: "360 knots",
  ceiling: "27,000 ft",
  firstFlight: "January 1998",
  funFact: "The 'Q' in Q400 stands for Quiet thanks to active noise suppression systems.",
},

"ATR 42-500": {
  name: "ATR 42-500",
  capacity: "46–50 passengers",
  range: "Up to 800 nautical miles",
  cruiseSpeed: "300 knots",
  ceiling: "25,000 ft",
  firstFlight: "September 1994",
  funFact: "ATR aircraft are among the most fuel-efficient regional aircraft ever built.",
},

"ATR 42-600": {
  name: "ATR 42-600",
  capacity: "48 passengers",
  range: "Up to 870 nautical miles",
  cruiseSpeed: "300 knots",
  ceiling: "25,000 ft",
  firstFlight: "October 2010",
  funFact: "The ATR 42-600 features a modern glass cockpit similar to larger airliners.",
},

"ATR 72-500": {
  name: "ATR 72-500",
  capacity: "68–74 passengers",
  range: "Up to 825 nautical miles",
  cruiseSpeed: "300 knots",
  ceiling: "25,000 ft",
  firstFlight: "October 1997",
  funFact: "The ATR 72 family is one of the best-selling turboprop families in history.",
},

"De Havilland Dash 8-100": {
  name: "De Havilland Dash 8-100",
  capacity: "37 passengers",
  range: "Up to 1,000 nautical miles",
  cruiseSpeed: "285 knots",
  ceiling: "25,000 ft",
  firstFlight: "June 1983",
  funFact: "The Dash 8-100 was designed for short takeoff and landing performance.",
},

"De Havilland Dash 8-200": {
  name: "De Havilland Dash 8-200",
  capacity: "37 passengers",
  range: "Up to 1,100 nautical miles",
  cruiseSpeed: "290 knots",
  ceiling: "25,000 ft",
  firstFlight: "1995",
  funFact: "The Dash 8-200 uses more powerful engines than the original Dash 8-100.",
},

"De Havilland Dash 8-300": {
  name: "De Havilland Dash 8-300",
  capacity: "50–56 passengers",
  range: "Up to 900 nautical miles",
  cruiseSpeed: "287 knots",
  ceiling: "25,000 ft",
  firstFlight: "May 1987",
  funFact: "The Dash 8-300 became very popular in Canada and remote regions worldwide.",
},

"COMAC ARJ21": {
  name: "COMAC ARJ21",
  capacity: "78–90 passengers",
  range: "Up to 2,000 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "39,000 ft",
  firstFlight: "November 2008",
  funFact: "The ARJ21 is China's first domestically developed regional jet.",
},

"COMAC C919": {
  name: "COMAC C919",
  capacity: "156–192 passengers",
  range: "Up to 3,000 nautical miles",
  cruiseSpeed: "Mach 0.785",
  ceiling: "39,100 ft",
  firstFlight: "May 2017",
  funFact: "The C919 is designed to compete directly with the Airbus A320neo and Boeing 737 MAX families.",
},

"Sukhoi Superjet 100": {
  name: "Sukhoi Superjet 100",
  capacity: "87–108 passengers",
  range: "Up to 2,470 nautical miles",
  cruiseSpeed: "Mach 0.81",
  ceiling: "40,000 ft",
  firstFlight: "May 2008",
  funFact: "The Superjet 100 was Russia's first new commercial airliner developed after the Soviet Union.",
},

"Antonov An-24": {
  name: "Antonov An-24",
  capacity: "44–52 passengers",
  range: "Up to 1,300 nautical miles",
  cruiseSpeed: "280 knots",
  ceiling: "27,000 ft",
  firstFlight: "October 1959",
  funFact: "The An-24 is still flying in some remote regions more than 60 years after its introduction.",
},

"Antonov An-148": {
  name: "Antonov An-148",
  capacity: "68–85 passengers",
  range: "Up to 2,400 nautical miles",
  cruiseSpeed: "Mach 0.78",
  ceiling: "41,000 ft",
  firstFlight: "December 2004",
  funFact: "The An-148 was designed to operate from poorly equipped airports and rough runways.",
},

"Antonov An-225": {
  name: "Antonov An-225",
  capacity: "Cargo Aircraft",
  range: "Up to 8,300 nautical miles",
  cruiseSpeed: "Mach 0.74",
  ceiling: "36,000 ft",
  firstFlight: "December 1988",
  funFact: "The An-225 Mriya was the largest aircraft ever built and had six engines.",
},

"Lockheed C-130 Hercules": {
  name: "Lockheed C-130 Hercules",
  capacity: "92 troops or 64 paratroopers",
  range: "Up to 2,000 nautical miles",
  cruiseSpeed: "320 knots",
  ceiling: "33,000 ft",
  firstFlight: "August 1954",
  funFact: "The C-130 is one of the longest continuously produced military aircraft in history.",
},

"Boeing KC-46 Pegasus": {
  name: "Boeing KC-46 Pegasus",
  capacity: "Military Tanker",
  range: "Up to 6,385 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "40,000 ft",
  firstFlight: "December 2014",
  funFact: "The KC-46 is based on the Boeing 767-2C airframe.",
},

"Airbus A400M": {
  name: "Airbus A400M",
  capacity: "116 troops",
  range: "Up to 4,700 nautical miles",
  cruiseSpeed: "Mach 0.72",
  ceiling: "40,000 ft",
  firstFlight: "December 2009",
  funFact: "The A400M can land on unprepared dirt and grass runways.",
},

"Boeing E-3 Sentry": {
  name: "Boeing E-3 Sentry",
  capacity: "17–23 crew members",
  range: "Up to 4,000 nautical miles",
  cruiseSpeed: "Mach 0.80",
  ceiling: "43,000 ft",
  firstFlight: "February 1972",
  funFact: "The E-3's radar dome can detect aircraft hundreds of miles away.",
},
};
