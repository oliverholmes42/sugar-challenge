export const challenge = {
  title: "The 90-Day Sugar Challenge",
  subtitle: "90 days. No sugar. One growing reward.",

  startDate: "2026-05-03",
  endDate: "2026-07-31",

  hypeMessages: [
    "You got this!",
    "Every day without sugar is a victory!",
    "Think of all the energy you'll have!",
    "Your future self will thank you!",
    "Imagine how great you'll feel afterwards!",
    "You're breaking free from sugar's grip!",
    "Each day is a step towards a healthier you!",
    "You're proving that you can do hard things!",
    "Your willpower is stronger than you think!",
    "You're inspiring others with your commitment!",
    "Dino is proud of you!",
    "Keep going, you're doing amazing!",
    "Imagine allt the money you save!",
    "I belive in you!",
    "I'm running out of message ideas, but you can do it!",
    "Think of how well your pants will fit!",
    "Just to be clear, I love you regardless of your sugar intake, but I know you can do this if you want to.",
    "I love you"
  ],

  /*
    Add every failed day here.

    Example:
    resetDates: ["2026-05-22", "2026-06-10"]

    Meaning:
    - She failed on May 22
    - She failed again on June 10
    - The active streak starts on June 11
  */
  resetDates: [
  ],

  startingDailyReward: 5,
  dailyIncreaseRate: 0.0228154,

  milestones: {
    14: 75,
    30: 125,
    60: 150,
    90: 200
  }
};