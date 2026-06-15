// Mission Control — content lives here.
//
// Adding a mission = adding an object to this array. No code changes needed.
// `title` is for the adult menu only — it is never shown on kid screens.
// `audioScript` is what gets narrated aloud when Ellie taps "Let's go!".
// `goScript` (optional) is the short send-off line for the "Let's go!" tap;
// if omitted, a friendly default is used.
//
// Shape:
//   {
//     id: "moon-rocks",                 // unique, stable string
//     week: 1,                          // groups missions for the adult menu
//     title: "Count the Moon Rocks",    // adult-facing label
//     icon: "🌙",                        // emoji OR an image path like "/icons/foo.png"
//     audioScript: "Astronaut Ellie! ...",
//     goScript: "Go find your moon rocks — come back when you're done!",
//     accentColor: "#9bb7ff",
//   }

export const missions = [
  {
    id: 'moon-sand-craters',
    week: 1,
    title: 'Moon-sand craters',
    icon: '🌑',
    audioScript:
      "Astronaut Ellie! Today's mission: press your fingers into the moon dust and make craters. Squish, squish, squish!",
    goScript: "Go make your moon craters — come back when you're done!",
    accentColor: '#c9b08a',
  },
  {
    id: 'count-moon-rocks',
    week: 1,
    title: 'Count the moon rocks',
    icon: '🌙',
    audioScript:
      "Astronaut Ellie! Today's mission: find the shiny moon rocks and count them with your fingers — one, two, three!",
    goScript: "Go find your moon rocks — come back when you're done!",
    accentColor: '#9bb7ff',
  },
  {
    id: 'paper-plate-moon',
    week: 1,
    title: 'Paper-plate moon',
    icon: '🪐',
    audioScript:
      "Astronaut Ellie! Today's mission: poke holes in your moon to make craters. Poke, poke, poke all over the moon!",
    goScript: "Go poke your moon craters — come back when you're done!",
    accentColor: '#d7d2c4',
  },
]

// Default mission shown if an adult hasn't picked one yet.
export const defaultMissionId = missions[0].id

export function getMissionById(id) {
  return missions.find((m) => m.id === id) || missions[0]
}
