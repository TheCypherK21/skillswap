const offerDefinitions = [
  ["member_002", "Python for absolute beginners", "Programming", "Beginner", 60, 3, 4.9, 12, "Code2", "blue", "Build a foundation with variables, loops and small programs."],
  ["member_003", "Conversational Spanish", "Languages", "Beginner", 30, 2, 4.8, 9, "Languages", "orange", "Practice everyday phrases and become more confident speaking."],
  ["member_004", "Figma UI design basics", "Design", "Beginner", 60, 4, 4.9, 14, "PenTool", "violet", "Learn frames, components and practical interface design."],
  ["member_005", "Guitar chords & rhythm", "Music", "Beginner", 30, 2, 4.7, 8, "Music2", "pink", "Get comfortable with essential chords and strumming patterns."],
  ["member_001", "Excel for student projects", "Productivity", "Intermediate", 60, 3, 4.6, 7, "Table", "green", "Organize data, use formulas and create clean spreadsheets."],
  ["member_006", "SQL queries made simple", "Programming", "Intermediate", 60, 4, 5.0, 11, "Database", "blue", "Practice joins, grouping and subqueries with examples."],
  ["member_004", "Canva social media graphics", "Design", "Beginner", 30, 1, 4.5, 6, "Palette", "violet", "Create polished posts and understand visual hierarchy."],
  ["member_003", "Public speaking practice", "Communication", "Intermediate", 60, 3, 4.8, 10, "Mic2", "orange", "Structure your thoughts and deliver a clear short talk."],
  ["member_002", "Git & GitHub workflow", "Programming", "Intermediate", 30, 2, 4.7, 8, "GitBranch", "blue", "Understand commits, branches and pull requests."],
  ["member_005", "Music theory essentials", "Music", "Advanced", 60, 5, 4.9, 13, "AudioLines", "pink", "Explore scales, intervals and chord progressions."],
  ["member_006", "Data storytelling with charts", "Data", "Intermediate", 60, 4, 4.8, 9, "ChartNoAxesCombined", "green", "Choose charts that make findings easy to understand."],
  ["member_001", "Resume & portfolio review", "Career", "Advanced", 30, 3, 4.6, 7, "BriefcaseBusiness", "orange", "Make your experience easier for recruiters to scan."]
];

export function createInitialOffers() {
  return offerDefinitions.map((item, index) => {
    const [mentorId, title, category, level, duration, creditCost, rating, ratingCount, icon, color, description] = item;
    return {
      id: `offer_${String(index + 1).padStart(3, "0")}`,
      mentorId, title, category, level, duration, creditCost,
      rating, ratingCount, icon, color, description,
      slotIds: []
    };
  });
}

/** Retained for code that imports the old named export. */
export const initialOffers = createInitialOffers();