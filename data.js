const students = [
  {
    id: "S101",
    name: "Krishna Dutt Adhikari",
    preferences: ["CS301", "MA210", "AI220", "DS240"]
  },
  {
    id: "S102",
    name: "Amarsh Adhikari",
    preferences: ["AI220", "CS301", "DB260", "MA210"]
  },
  {
    id: "S103",
    name: "Uday Kamboj",
    preferences: ["DS240", "DB260", "AI220", "CS301"]
  },
  {
    id: "S104",
    name: "Shriyansh Negi",
    preferences: ["CS301", "DS240", "DB260", "AI220"]
  },
  {
    id: "S105",
    name: "Demo Student",
    preferences: ["MA210", "DB260", "DS240", "CS301"]
  }
];

const courses = [
  { id: "CS301", title: "Algorithm Design", credits: 4, seats: 2, slot: "Mon 10:00" },
  { id: "AI220", title: "Artificial Intelligence", credits: 4, seats: 2, slot: "Tue 11:00" },
  { id: "DS240", title: "Data Structures Lab", credits: 3, seats: 2, slot: "Mon 10:00" },
  { id: "DB260", title: "Database Systems", credits: 3, seats: 2, slot: "Wed 09:00" },
  { id: "MA210", title: "Discrete Mathematics", credits: 4, seats: 1, slot: "Thu 12:00" }
];

module.exports = { students, courses };
