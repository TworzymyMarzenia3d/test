export const getCategoryThingiverse = id => {
	const category = CATEGORIES_THINGIVERSE.find(category => category.id === id);
	if (category) {
		return category.name;
	}
	const mainCategory = CATEGORIES_THINGIVERSE.find(
		category =>
			category.children && Array.isArray(category.children) && category.children.some(child => child.id === id)
	);
	if (mainCategory) {
		return mainCategory.name;
	}
	return 'Other';
};



const CATEGORIES_THINGIVERSE = [
	{
		id: 0,
		name: 'Other',
	},
	{
		id: 73,
		name: '3D Printing',
		children: [
			{ id: 127, name: '3D Printer Accessories' },
			{ id: 152, name: '3D Printer Extruders' },
			{ id: 128, name: '3D Printer Parts' },
			{ id: 126, name: '3D Printers' },
			{ id: 129, name: '3D Printing Tests' },
		],
	},
	{
		id: 63,
		name: 'Art',
		children: [
			{ id: 144, name: '2D Art' },
			{ id: 75, name: 'Art Tools' },
			{ id: 143, name: 'Coins & Badges' },
			{ id: 78, name: 'Interactive Art' },
			{ id: 79, name: 'Math Art' },
			{ id: 145, name: 'Scans & Replicas' },
			{ id: 80, name: 'Sculptures' },
			{ id: 76, name: 'Signs & Logos' },
		],
	},
	{
		id: 64,
		name: 'Fashion',
		children: [
			{ id: 81, name: 'Accessories' },
			{ id: 82, name: 'Bracelets' },
			{ id: 142, name: 'Costume' },
			{ id: 139, name: 'Earrings' },
			{ id: 83, name: 'Glasses' },
			{ id: 84, name: 'Jewelry' },
			{ id: 130, name: 'Keychains' },
			{ id: 85, name: 'Rings' },
		],
	},
	{
		id: 65,
		name: 'Gadgets',
		children: [
			{ id: 141, name: 'Audio' },
			{ id: 86, name: 'Camera' },
			{ id: 87, name: 'Computer' },
			{ id: 88, name: 'Mobile Phone' },
			{ id: 90, name: 'Tablet' },
			{ id: 91, name: 'Video Games' },
		],
	},
	{
		id: 66,
		name: 'Hobby',
		children: [
			{ id: 155, name: 'Automotive' },
			{ id: 93, name: 'DIY' },
			{ id: 92, name: 'Electronics' },
			{ id: 94, name: 'Music' },
			{ id: 95, name: 'R/C Vehicles' },
			{ id: 96, name: 'Robotics' },
			{ id: 140, name: 'Sport & Outdoors' },
		],
	},
	{
		id: 67,
		name: 'Household',
		children: [
			{ id: 147, name: 'Bathroom' },
			{ id: 146, name: 'Containers' },
			{ id: 97, name: 'Decor' },
			{ id: 99, name: 'Household Supplies' },
			{ id: 100, name: 'Kitchen & Dining' },
			{ id: 101, name: 'Office' },
			{ id: 102, name: 'Organization' },
			{ id: 98, name: 'Outdoor & Garden' },
			{ id: 103, name: 'Pets' },
			{ id: 153, name: 'Replacement Parts' },
		],
	},
	{
		id: 69,
		name: 'Learning',
		children: [
			{ id: 106, name: 'Biology' },
			{ id: 104, name: 'Engineering' },
			{ id: 105, name: 'Math' },
			{ id: 148, name: 'Physics & Astronomy' },
		],
	},
	{
		id: 70,
		name: 'Models',
		children: [
			{ id: 107, name: 'Animals' },
			{ id: 108, name: 'Buildings & Structures' },
			{ id: 109, name: 'Creatures' },
			{ id: 110, name: 'Food & Drink' },
			{ id: 111, name: 'Model Furniture' },
			{ id: 115, name: 'Model Robots' },
			{ id: 112, name: 'People' },
			{ id: 114, name: 'Props' },
			{ id: 116, name: 'Vehicles' },
		],
	},
	{
		id: 71,
		name: 'Tools',
		children: [
			{ id: 118, name: 'Hand Tools' },
			{ id: 117, name: 'Machine Tools' },
			{ id: 119, name: 'Parts' },
			{ id: 120, name: 'Tool Holders & Boxes' },
		],
	},
	{
		id: 72,
		name: 'Toys & Games',
		children: [
			{ id: 151, name: 'Chess' },
			{ id: 121, name: 'Construction Toys' },
			{ id: 122, name: 'Dice' },
			{ id: 123, name: 'Games' },
			{ id: 124, name: 'Mechanical Toys' },
			{ id: 113, name: 'Playsets' },
			{ id: 125, name: 'Puzzles' },
			{ id: 149, name: 'Toy & Game Accessories' },
		],
	},
];


