const DAY_MS = 24 * 60 * 60 * 1000;

export function parseDate(dateString) {
  return new Date(`${dateString}T12:00:00`);
}

export function formatDate(date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function formatMoney(value) {
  return `${value.toFixed(2)} kr`;
}

export function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

export function daysBetweenInclusive(startDate, endDate) {
  return Math.floor((endDate - startDate) / DAY_MS) + 1;
}

export function clamp(number, min, max) {
  return Math.max(min, Math.min(max, number));
}

export function getToday() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return today;
}

export function getDailyReward(challenge, streakDay) {
  if (streakDay <= 0) return 0;

  return (
    challenge.startingDailyReward *
    Math.pow(1 + challenge.dailyIncreaseRate, streakDay - 1)
  );
}

export function getHypeMessage(list) {
  if (!list || list.length === 0) return null;
  const today = new Date().toISOString().split('T')[0];
  const seed = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = seed % list.length;
  return list[index];
}

export function getDailyTotal(challenge, streakDays) {
  let total = 0;

  for (let day = 1; day <= streakDays; day++) {
    total += getDailyReward(challenge, day);
  }

  return total;
}

export function getBonusTotal(challenge, streakDays) {
  return Object.entries(challenge.milestones).reduce(
    (total, [milestoneDay, bonus]) => {
      return streakDays >= Number(milestoneDay) ? total + bonus : total;
    },
    0
  );
}

export function getTotalEarned(challenge, streakDays) {
  return getDailyTotal(challenge, streakDays) + getBonusTotal(challenge, streakDays);
}

export function getSortedResetDates(challenge) {
  return challenge.resetDates
    .map(parseDate)
    .sort((a, b) => a - b);
}

export function getLatestResetDate(challenge) {
  const resetDates = getSortedResetDates(challenge);

  if (resetDates.length === 0) {
    return null;
  }

  return resetDates[resetDates.length - 1];
}

export function getCurrentStreakStartDate(challenge) {
  const challengeStartDate = parseDate(challenge.startDate);
  const latestResetDate = getLatestResetDate(challenge);

  if (!latestResetDate) {
    return challengeStartDate;
  }

  return addDays(latestResetDate, 1);
}

export function getNextMilestone(challenge, streakDays) {
  const milestoneDays = Object.keys(challenge.milestones)
    .map(Number)
    .sort((a, b) => a - b);

  return milestoneDays.find((day) => day > streakDays) ?? null;
}

export function getChallengeState(challenge) {
  const startDate = parseDate(challenge.startDate);
  const endDate = parseDate(challenge.endDate);
  const today = getToday();

  const totalChallengeDays = daysBetweenInclusive(startDate, endDate);
  const fullChallengeValue = getTotalEarned(challenge, totalChallengeDays);

  const activeStartDate = getCurrentStreakStartDate(challenge);

  const effectiveTodayTime = clamp(
    today.getTime(),
    startDate.getTime(),
    endDate.getTime()
  );

  const effectiveToday = new Date(effectiveTodayTime);

  let currentStreakDays = 0;

  if (effectiveToday >= activeStartDate) {
    currentStreakDays = daysBetweenInclusive(activeStartDate, effectiveToday);
  }

  const maxActiveWindowDays =
    activeStartDate <= endDate
      ? daysBetweenInclusive(activeStartDate, endDate)
      : 0;

  currentStreakDays = clamp(currentStreakDays, 0, maxActiveWindowDays);

  const currentEarned = getTotalEarned(challenge, currentStreakDays);
  const todayReward = getDailyReward(challenge, Math.max(currentStreakDays, 1));
  const tomorrowReward = getDailyReward(challenge, currentStreakDays + 1);

  const maxPossibleFromCurrentRestart = getTotalEarned(
    challenge,
    maxActiveWindowDays
  );

  const nextMilestoneDay = getNextMilestone(challenge, currentStreakDays);
  const nextMilestoneBonus = nextMilestoneDay
    ? challenge.milestones[nextMilestoneDay]
    : null;

  const daysUntilNextBonus = nextMilestoneDay
    ? nextMilestoneDay - currentStreakDays
    : null;

  return {
    startDate,
    endDate,
    today,
    effectiveToday,
    totalChallengeDays,
    fullChallengeValue,
    activeStartDate,
    currentStreakDays,
    currentEarned,
    todayReward,
    tomorrowReward,
    maxActiveWindowDays,
    maxPossibleFromCurrentRestart,
    nextMilestoneDay,
    nextMilestoneBonus,
    daysUntilNextBonus,
    resetDates: getSortedResetDates(challenge)
  };
}

export function buildRewardCurve(challenge, maxDays) {
  const points = [];

  for (let day = 1; day <= maxDays; day++) {
    points.push({
      day,
      value: getTotalEarned(challenge, day),
      dailyReward: getDailyReward(challenge, day),
      bonus: challenge.milestones[day] ?? 0
    });
  }

  return points;
}