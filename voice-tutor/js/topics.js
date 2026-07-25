/* =========================================================
   TOPICS — the lesson content library.
   Each topic has:
     id       - unique key
     title    - display title
     subject  - eyebrow label
     icon     - emoji shown in the chip
     segments - array of { text, scene } spoken one at a time.
                "scene" names a render function in draw.js
     doubts   - { keyword: spokenAnswer } simple keyword matcher
                used when the student interrupts to ask something.
     fallback - default answer if no keyword matches

   To teach a brand new topic, copy an entry below, give it a
   new id, write your own segments/scenes and doubts, then add
   it to TOPIC_ORDER so it shows up as a suggestion chip.
   ========================================================= */

const TOPICS = {

  photosynthesis: {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    subject: 'Biology',
    icon: '🌿',
    segments: [
      { text: "Let's talk about photosynthesis, the process plants use to turn sunlight into food.", scene: 'photo_intro' },
      { text: "Sunlight hits the leaf and is absorbed by a green pigment called chlorophyll, tucked inside structures called chloroplasts.", scene: 'photo_light' },
      { text: "At the same time, the plant takes in carbon dioxide from the air through tiny pores called stomata, and pulls water up from the soil through its roots.", scene: 'photo_inputs' },
      { text: "Inside the chloroplast, that light energy splits the water apart and combines the pieces with carbon dioxide to build glucose, a sugar the plant can use for energy.", scene: 'photo_reaction' },
      { text: "As a leftover, the plant releases oxygen into the air, the very oxygen we breathe.", scene: 'photo_oxygen' },
      { text: "So in short, sunlight plus water plus carbon dioxide becomes glucose plus oxygen. That's photosynthesis, and it's the foundation of almost all life on Earth.", scene: 'photo_summary' }
    ],
    doubts: {
      'chlorophyll': "Chlorophyll is the green pigment inside chloroplasts. It absorbs red and blue light for energy and reflects green light, which is why leaves look green to us.",
      'stomata': "Stomata are tiny pores, mostly on the underside of leaves. They open to let carbon dioxide in and let oxygen and water vapor out, and they close to save water.",
      'chloroplast': "A chloroplast is a small structure inside a plant cell, a bit like a tiny solar-powered factory, where the whole photosynthesis process actually happens.",
      'glucose': "Glucose is a simple sugar. The plant either burns it immediately for energy or links glucose molecules together into starch to store for later.",
      'oxygen': "Good catch — that oxygen actually comes from splitting the water molecules apart, not from the carbon dioxide. It's essentially a byproduct the plant doesn't need.",
      'night': "At night there's no sunlight, so plants can't photosynthesize. Instead they respire, similar to us, using stored sugar for energy and releasing carbon dioxide.",
      'sun': "Sunlight provides the energy that powers the whole reaction. Without it, the plant has no energy source to split water or build sugar.",
      'roots': "Roots anchor the plant in soil and act like straws, pulling up water and dissolved minerals so they can travel up the stem to the leaves for photosynthesis.",
      'leaf': "Leaves are the plant's main solar panels — their flat, wide shape catches as much sunlight as possible, and they're packed with chloroplasts to do the actual conversion.",
      'leaves': "Leaves are the plant's main solar panels — their flat, wide shape catches as much sunlight as possible, and they're packed with chloroplasts to do the actual conversion.",
      'carbon dioxide': "Carbon dioxide is a gas the plant pulls in from the air through its stomata. It supplies the carbon atoms that get built into glucose.",
      'co2': "CO2, or carbon dioxide, is a gas the plant pulls in from the air through its stomata. It supplies the carbon atoms that get built into glucose.",
      'starch': "Starch is just a long chain of glucose molecules linked together, which lets the plant pack sugar away compactly to use later, like a pantry of energy.",
      'energy': "The energy in photosynthesis starts as sunlight, gets captured by chlorophyll, and ends up stored in the chemical bonds of glucose, ready to be used or saved.",
      'water': "Water is pulled up from the soil through the roots. Inside the chloroplast, sunlight splits it apart — the hydrogen helps build glucose, and the leftover oxygen is released.",
      'photosynthesis': "Photosynthesis, in short, is how a plant turns light, water, and carbon dioxide into the sugar it eats and the oxygen we breathe."
    },
    fallback: "That's a thoughtful question. In short, photosynthesis is the plant's way of turning light, water and carbon dioxide into food and oxygen — ask me about chlorophyll, stomata, or glucose for more detail."
  },

  watercycle: {
    id: 'watercycle',
    title: 'The Water Cycle',
    subject: 'Earth Science',
    icon: '💧',
    segments: [
      { text: "The water cycle describes how water moves endlessly between the ocean, the sky, and the land.", scene: 'water_intro' },
      { text: "It starts with evaporation, where heat from the sun turns liquid water in oceans, rivers, and lakes into invisible water vapor that rises into the air.", scene: 'water_evap' },
      { text: "As that vapor rises, it cools down and condenses back into tiny droplets, clumping together to form clouds.", scene: 'water_condense' },
      { text: "When the droplets in a cloud become too heavy to stay airborne, they fall back down as precipitation, which we know as rain, snow, or hail.", scene: 'water_precip' },
      { text: "That water then collects in rivers and lakes, soaks into the ground as groundwater, and eventually makes its way back to the ocean, ready to start the cycle all over again.", scene: 'water_collect' }
    ],
    doubts: {
      'evaporation': "Evaporation happens when the sun heats the surface of water enough that molecules escape into the air as invisible vapor.",
      'condensation': "Condensation is water vapor cooling down and turning back into tiny liquid droplets, which is exactly how clouds form.",
      'precipitation': "Precipitation is just water falling from clouds. Depending on the temperature it can be rain, snow, sleet, or hail.",
      'groundwater': "Groundwater is rain that has soaked into the soil and collected underground in layers of rock and sediment called aquifers.",
      'cloud': "A cloud is really just a huge collection of tiny condensed water droplets or ice crystals floating together in the sky.",
      'ocean': "The ocean is the water cycle's biggest starting point and ending point — most evaporation happens off the ocean's surface, and most water eventually flows back into it.",
      'sun': "The sun provides the heat energy that drives the whole cycle. Without it, water would never evaporate and the cycle would simply stop.",
      'snow': "Snow is precipitation that forms when the air is cold enough that water droplets freeze into ice crystals before they reach the ground.",
      'ice': "Ice is just water in its solid form. It plays a part in the water cycle too, especially as snow and glaciers that slowly melt and release water over time.",
      'aquifer': "An aquifer is an underground layer of rock or soil that holds groundwater, kind of like a natural underground sponge or reservoir.",
      'river': "Rivers collect water from rain, melting snow, and groundwater, then carry it downhill until it eventually empties into a lake or the ocean.",
      'water vapor': "Water vapor is water in gas form — it's invisible, unlike clouds or fog, and it's what rises into the sky during evaporation.",
      'rain': "Rain is precipitation that falls as liquid water, which happens when the air temperature is warm enough that ice crystals melt on the way down."
    },
    fallback: "Good question. The water cycle is really just water constantly changing form and location — evaporating up, condensing into clouds, falling back down, and flowing home to the ocean."
  },

  solarsystem: {
    id: 'solarsystem',
    title: 'The Solar System',
    subject: 'Astronomy',
    icon: '🪐',
    segments: [
      { text: "Our solar system is made up of the Sun at the center, and everything that orbits around it.", scene: 'solar_intro' },
      { text: "The Sun is a massive ball of burning hydrogen and helium, and its gravity is strong enough to hold every planet in orbit around it.", scene: 'solar_sun' },
      { text: "Closest to the sun are the four rocky, or terrestrial, planets: Mercury, Venus, Earth, and Mars.", scene: 'solar_rocky' },
      { text: "Farther out are the four gas and ice giants: Jupiter, Saturn, Uranus, and Neptune, which are much larger but made mostly of gas.", scene: 'solar_giants' },
      { text: "Beyond Neptune lies a ring of icy leftovers called the Kuiper Belt, home to dwarf planets like Pluto.", scene: 'solar_kuiper' }
    ],
    doubts: {
      'pluto': "Pluto used to be called the ninth planet, but in 2006 it was reclassified as a dwarf planet because it hasn't cleared its orbital path of other debris.",
      'gravity': "Gravity is the pulling force every object with mass has. The Sun's gravity is so strong because it holds nearly all the mass in the solar system, which is why planets orbit it instead of flying off in a straight line.",
      'jupiter': "Jupiter is the largest planet in the solar system, so big that all the other planets could fit inside it. It's a gas giant with a famous storm called the Great Red Spot.",
      'moon': "Moons are natural objects that orbit planets rather than the sun directly. Earth has one moon, but gas giants like Jupiter and Saturn have dozens.",
      'mars': "Mars is a cold, rocky, reddish planet, often called the Red Planet because of iron oxide, or rust, covering its surface.",
      'earth': "Earth is the third planet from the Sun, and the only one we know of with liquid water on the surface and life — that's largely thanks to its distance from the Sun and its atmosphere.",
      'venus': "Venus is the hottest planet in the solar system, even hotter than Mercury, because its thick atmosphere traps heat in a runaway greenhouse effect.",
      'mercury': "Mercury is the smallest planet and the closest to the Sun, with wild temperature swings since it barely has an atmosphere to hold heat in or out.",
      'saturn': "Saturn is famous for its huge, bright ring system, made of countless chunks of ice and rock, and it's the least dense planet — it would actually float in water.",
      'neptune': "Neptune is the farthest planet from the Sun, a deep blue ice giant with the fastest winds recorded anywhere in the solar system.",
      'uranus': "Uranus is an ice giant that rotates almost completely on its side, likely because of a massive collision earlier in its history.",
      'orbit': "An orbit is the curved path an object follows around another object due to gravity — planets orbit the Sun because its gravity constantly pulls them inward as they move forward.",
      'star': "The Sun is a star — a giant ball of hydrogen and helium fusing together at its core, releasing the light and heat that power our entire solar system.",
      'asteroid': "Asteroids are rocky leftovers from the solar system's formation, mostly found orbiting in a band between Mars and Jupiter called the asteroid belt.",
      'kuiper belt': "The Kuiper Belt is a ring of icy, rocky debris far beyond Neptune's orbit, home to dwarf planets like Pluto and countless smaller icy bodies."
    },
    fallback: "That's worth exploring further. The solar system is the Sun plus everything bound to it by gravity — rocky planets close in, gas giants farther out, and icy bodies at the edge."
  },

  pythagoras: {
    id: 'pythagoras',
    title: "Pythagorean Theorem",
    subject: 'Mathematics',
    icon: '📐',
    segments: [
      { text: "The Pythagorean theorem describes a special relationship between the three sides of a right triangle, a triangle with one ninety degree angle.", scene: 'pyth_intro' },
      { text: "The two shorter sides that form the right angle are called the legs, and the longest side, opposite the right angle, is called the hypotenuse.", scene: 'pyth_labels' },
      { text: "The theorem says that if you square the length of each leg and add those two results together, you get the square of the hypotenuse.", scene: 'pyth_squares' },
      { text: "We usually write that as a squared plus b squared equals c squared, where a and b are the legs and c is the hypotenuse.", scene: 'pyth_formula' },
      { text: "So if one leg is three units and the other is four units, three squared is nine, four squared is sixteen, and nine plus sixteen is twenty five, so the hypotenuse is the square root of twenty five, which is five.", scene: 'pyth_example' }
    ],
    doubts: {
      'hypotenuse': "The hypotenuse is always the longest side of a right triangle, and it's always the side directly opposite the right angle.",
      'right angle': "A right angle is exactly ninety degrees, like the corner of a square piece of paper.",
      'proof': "There are hundreds of proofs of this theorem. One classic way is to arrange four copies of the triangle inside a square and compare the leftover areas — but that's a lesson of its own!",
      'why': "It works because of how area behaves geometrically — the areas of the squares built on the two legs always add up exactly to the area of the square built on the hypotenuse.",
      'example': "Sure — imagine legs of six and eight. Six squared is thirty six, eight squared is sixty four, and those add up to one hundred, so the hypotenuse is the square root of one hundred, which is ten.",
      'leg': "The legs are the two shorter sides of a right triangle, the two sides that actually form the right angle itself.",
      'triangle': "A right triangle is any triangle with one ninety-degree angle. The Pythagorean theorem only works on this specific type of triangle, not on triangles in general.",
      'square root': "A square root asks 'what number, multiplied by itself, gives this result?' It's how we go from c squared back to just c when solving for the hypotenuse.",
      'angle': "In a right triangle, one angle is always ninety degrees, and the other two angles always add up to ninety degrees between them.",
      'formula': "The formula is a squared plus b squared equals c squared, where a and b are the two legs of the right triangle and c is the hypotenuse.",
      'theorem': "A theorem is a mathematical statement that's been rigorously proven true. The Pythagorean theorem is one of the oldest and most famous ones in all of math.",
      'pythagoras': "Pythagoras was an ancient Greek mathematician the theorem is named after, though evidence suggests earlier civilizations may have known the relationship too."
    },
    fallback: "Good question. At its core, the theorem just links the two shorter sides of a right triangle to the longest side using a squared plus b squared equals c squared."
  },

  newtonslaws: {
    id: 'newtonslaws',
    title: "Newton's Laws of Motion",
    subject: 'Physics',
    icon: '🚀',
    segments: [
      { text: "Isaac Newton described three laws that explain how and why objects move the way they do.", scene: 'newton_intro' },
      { text: "The first law, sometimes called inertia, says an object at rest stays at rest, and an object in motion stays in motion, unless a force acts on it.", scene: 'newton_first' },
      { text: "The second law tells us how much an object accelerates when a force is applied, using the formula force equals mass times acceleration.", scene: 'newton_second' },
      { text: "That means the same push will accelerate a light object more than a heavy one, since acceleration equals force divided by mass.", scene: 'newton_second2' },
      { text: "The third law says that for every action there's an equal and opposite reaction, so when you push on something, it pushes back on you just as hard.", scene: 'newton_third' }
    ],
    doubts: {
      'inertia': "Inertia is just an object's resistance to changing its motion. Heavier objects have more inertia, which is why they're harder to start or stop moving.",
      'force': "A force is any push or pull on an object. It's measured in newtons, and it's what causes objects to speed up, slow down, or change direction.",
      'mass': "Mass is the amount of matter in an object. It stays the same everywhere, unlike weight, which depends on gravity.",
      'acceleration': "Acceleration is the rate at which velocity changes, whether that's speeding up, slowing down, or changing direction.",
      'rocket': "Rockets are a great example of the third law — they push hot gas backward out of the engine, and that gas pushes the rocket forward with equal force.",
      'first law': "The first law says an object at rest stays at rest, and an object in motion keeps moving at the same speed and direction, unless a force acts on it. It's also called the law of inertia.",
      'second law': "The second law says force equals mass times acceleration — the more force you apply, or the lighter the object, the more it accelerates.",
      'third law': "The third law says every action has an equal and opposite reaction — whenever one object pushes on a second, the second pushes back on the first with the same force.",
      'gravity': "Gravity is the force that pulls objects with mass toward each other. It's what gives things weight and what keeps us on the ground.",
      'friction': "Friction is a force that resists motion between two surfaces in contact. It's why a ball rolling on grass slows down faster than one rolling on ice.",
      'velocity': "Velocity is speed in a specific direction. Changing either how fast something moves or which way it's moving counts as acceleration.",
      'weight': "Weight is the force of gravity pulling on an object's mass. Unlike mass, your weight would change on the Moon because the Moon's gravity is weaker.",
      'motion': "Motion is simply a change in an object's position over time. Newton's three laws together explain what starts motion, what changes it, and what happens when objects interact."
    },
    fallback: "That's a great thing to dig into. In short, Newton's laws describe how objects resist changes in motion, how force relates to acceleration, and how every force has an equal and opposite reaction."
  }

};

/* Order the suggestion chips appear in on the homepage */
const TOPIC_ORDER = ['photosynthesis', 'watercycle', 'solarsystem', 'pythagoras', 'newtonslaws'];
