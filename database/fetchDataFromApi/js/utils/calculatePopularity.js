export const calculatePopularity = (like, view, tags, daysDiff) => {
	const weigts = {
		like: 0.2,
		view: 0.05,
		tags: 10,
	};
	const maxBonus=210
	const maxDays=30
	const bonus = daysDiff <= maxDays ? Math.floor(maxBonus * ((maxDays - daysDiff) / maxDays)) : 0;

	const popularityScore = weigts.like * like + weigts.view * view + tags * weigts.tags+bonus;

	return Math.round(popularityScore);
};
