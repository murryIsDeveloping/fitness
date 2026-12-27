// Static content: foods, default goals, workouts, peaks, guides.

// [name, serving, kcal, protein g, category, filling?]
const F = [
  ['Eggs, 2 large', 'boiled or poached', 145, 13, 'Protein', 1],
  ['Scrambled eggs, 2', 'with butter & milk', 210, 14, 'Protein'],
  ['Chicken breast', '150 g cooked', 245, 46, 'Protein', 1],
  ['Chicken thigh, skinless', '150 g cooked', 290, 37, 'Protein', 1],
  ['Lean beef mince', '150 g cooked', 300, 40, 'Protein', 1],
  ['Steak, rump', '200 g cooked', 380, 58, 'Protein', 1],
  ['Salmon fillet', '150 g cooked', 310, 34, 'Protein', 1],
  ['White fish', '150 g cooked', 160, 35, 'Protein', 1],
  ['Tuna in springwater', '95 g tin', 85, 19, 'Protein', 1],
  ['Prawns', '150 g cooked', 150, 33, 'Protein', 1],
  ['Ham', '3 slices, 60 g', 65, 11, 'Protein'],
  ['Bacon', '2 rashers', 180, 13, 'Protein'],
  ['Tofu, firm', '150 g', 215, 23, 'Protein', 1],
  ['Greek yoghurt, high protein', '170 g tub', 100, 17, 'Protein', 1],
  ['Cottage cheese', '1/2 cup', 100, 13, 'Protein', 1],
  ['Protein shake, water', '1 scoop', 120, 24, 'Protein'],
  ['Protein shake, milk', '1 scoop + 300 ml', 270, 34, 'Protein'],
  ['Protein bar', '60 g', 210, 20, 'Protein'],
  ['Weet-Bix, 3 with light milk', '1 bowl', 250, 13, 'Breakfast'],
  ['Porridge with light milk', '1 bowl, 40 g oats', 240, 13, 'Breakfast', 1],
  ['Muesli with yoghurt', '1 bowl', 390, 15, 'Breakfast'],
  ['Cereal with milk', '1 bowl', 230, 8, 'Breakfast'],
  ['Toast with butter', '1 slice', 130, 4, 'Breakfast'],
  ['Toast with Vegemite', '2 slices, buttered', 260, 8, 'Breakfast'],
  ['Toast with peanut butter', '1 slice', 200, 7, 'Breakfast'],
  ['Avocado toast', '2 slices', 380, 10, 'Breakfast'],
  ['Eggs on toast', '2 eggs, 2 slices', 360, 21, 'Breakfast', 1],
  ['Bacon & egg roll', '1 roll', 480, 24, 'Breakfast'],
  ['Banana bread', '1 cafe slice', 400, 6, 'Breakfast'],
  ['Croissant', '1 medium', 270, 5, 'Breakfast'],
  ['Chicken salad', '1 large bowl', 350, 38, 'Meals', 1],
  ['Chicken, rice & veg', '1 plate', 520, 45, 'Meals', 1],
  ['Steak, potato & veg', '1 plate', 600, 52, 'Meals', 1],
  ['Salmon, rice & greens', '1 plate', 580, 39, 'Meals', 1],
  ['Stir-fry with chicken', '1 bowl + rice', 550, 38, 'Meals', 1],
  ['Spaghetti bolognese', '1 plate', 650, 35, 'Meals'],
  ['Chilli con carne', '1 bowl', 400, 32, 'Meals', 1],
  ['Lentil or bean soup', '1 bowl', 260, 15, 'Meals', 1],
  ['Vegetable soup', '1 bowl', 130, 5, 'Meals', 1],
  ['Chicken wrap', '1 wrap', 450, 32, 'Meals'],
  ['Ham & cheese sandwich', '1', 360, 21, 'Meals'],
  ['Chicken & salad sandwich', '1', 380, 28, 'Meals'],
  ['Tuna salad sandwich', '1', 340, 26, 'Meals'],
  ['Burrito bowl', '1 bowl', 620, 38, 'Meals'],
  ['Homemade burger', '1', 550, 33, 'Meals'],
  ['Omelette, 3 egg', 'with cheese & veg', 350, 26, 'Meals', 1],
  ['Rice, cooked', '1 cup', 205, 4, 'Sides'],
  ['Pasta, cooked', '1 cup', 220, 8, 'Sides'],
  ['Potato, boiled', '200 g', 160, 4, 'Sides', 1],
  ['Sweet potato, roasted', '200 g', 200, 4, 'Sides', 1],
  ['Mixed vegetables', '1 cup', 70, 3, 'Sides', 1],
  ['Garden salad', 'no dressing', 40, 2, 'Sides', 1],
  ['Salad dressing', '1 tbsp', 70, 0, 'Sides'],
  ['Olive oil', '1 tbsp', 120, 0, 'Sides'],
  ['Butter', '1 tbsp', 100, 0, 'Sides'],
  ['Mayonnaise', '1 tbsp', 95, 0, 'Sides'],
  ['Bread roll', '1', 160, 5, 'Sides'],
  ['Baked beans', '1/2 tin, 210 g', 190, 10, 'Sides', 1],
  ['Avocado', '1/2', 160, 2, 'Sides'],
  ['Cheese', '1 slice, 20 g', 80, 5, 'Sides'],
  ['Apple', '1 medium', 80, 0, 'Snacks', 1],
  ['Banana', '1 medium', 105, 1, 'Snacks', 1],
  ['Orange', '1 medium', 65, 1, 'Snacks', 1],
  ['Berries', '1 cup', 70, 1, 'Snacks', 1],
  ['Grapes', '1 cup', 105, 1, 'Snacks'],
  ['Carrot sticks & hummus', '2 tbsp hummus', 120, 4, 'Snacks', 1],
  ['Almonds', '30 g handful', 175, 6, 'Snacks'],
  ['Mixed nuts', '30 g handful', 185, 5, 'Snacks'],
  ['Peanut butter', '1 tbsp', 120, 5, 'Snacks'],
  ['Beef jerky', '25 g', 80, 13, 'Snacks'],
  ['Rice cakes, 2', 'plain', 70, 1, 'Snacks'],
  ['Popcorn, air-popped', '3 cups', 95, 3, 'Snacks', 1],
  ['Muesli bar', '1', 150, 3, 'Snacks'],
  ['Crackers & cheese', '6 crackers', 250, 9, 'Snacks'],
  ['Potato chips', '45 g bag', 240, 3, 'Snacks'],
  ['Chocolate', '4 squares, 25 g', 135, 2, 'Snacks'],
  ['Chocolate biscuit', '1', 95, 1, 'Snacks'],
  ['Muffin', '1 cafe', 450, 7, 'Snacks'],
  ['Ice cream', '2 scoops', 270, 5, 'Snacks'],
  ['Cake', '1 slice', 380, 5, 'Snacks'],
  ['Black coffee or tea', '1 cup', 5, 0, 'Drinks'],
  ['Flat white, full cream', 'regular', 150, 8, 'Drinks'],
  ['Flat white, skim', 'regular', 85, 8, 'Drinks'],
  ['Latte, large', 'full cream', 220, 12, 'Drinks'],
  ['Iced coffee, bottled', '500 ml', 330, 16, 'Drinks'],
  ['Milk, light', '250 ml', 120, 9, 'Drinks'],
  ['Orange juice', '250 ml', 110, 2, 'Drinks'],
  ['Smoothie', 'large', 350, 8, 'Drinks'],
  ['Soft drink', '375 ml can', 160, 0, 'Drinks'],
  ['Diet soft drink', '375 ml can', 2, 0, 'Drinks'],
  ['Sports drink', '600 ml', 150, 0, 'Drinks'],
  ['Beer', '375 ml', 140, 1, 'Drinks'],
  ['Beer, pint', '570 ml', 215, 2, 'Drinks'],
  ['Wine', '150 ml glass', 125, 0, 'Drinks'],
  ['Spirit & soda', '30 ml', 70, 0, 'Drinks'],
  ['Spirit & soft drink', '30 ml + mixer', 150, 0, 'Drinks'],
  ['Burger, fast food', '1 large', 560, 27, 'Takeaway'],
  ['Fries', 'medium', 370, 5, 'Takeaway'],
  ['Burger meal', 'burger, fries, drink', 1100, 32, 'Takeaway'],
  ['Pizza', '2 large slices', 560, 24, 'Takeaway'],
  ['Pizza, whole', '1 large', 2200, 95, 'Takeaway'],
  ['Fish & chips', '1 serve', 950, 35, 'Takeaway'],
  ['Kebab', '1 large', 850, 42, 'Takeaway'],
  ['Pad thai', '1 takeaway box', 900, 35, 'Takeaway'],
  ['Curry with rice', '1 takeaway serve', 950, 38, 'Takeaway'],
  ['Fried rice', '1 takeaway box', 750, 20, 'Takeaway'],
  ['Sushi rolls, 2', 'hand rolls', 400, 15, 'Takeaway'],
  ['Poke bowl', 'regular', 600, 32, 'Takeaway'],
  ['Meat pie', '1', 450, 15, 'Takeaway'],
  ['Sausage roll', '1', 380, 12, 'Takeaway'],
  ['Chicken schnitzel & chips', 'pub serve', 1150, 55, 'Takeaway'],
  ['Roast chicken', '1/4, with skin', 400, 40, 'Takeaway'],
  ['Banh mi', '1', 550, 25, 'Takeaway'],
];
export const FOODS = F.map(([n, s, k, p, c, f]) => ({ id: 'f_' + n.toLowerCase().replace(/[^a-z0-9]+/g, '_'), n, s, k, p, c, f: !!f }));
export const CATS = ['Protein', 'Breakfast', 'Meals', 'Sides', 'Snacks', 'Drinks', 'Takeaway'];
export const SLOT_CATS = { Breakfast: ['Breakfast', 'Drinks'], Lunch: ['Meals', 'Takeaway'], Dinner: ['Meals', 'Protein', 'Takeaway'], Snack: ['Snacks', 'Drinks'] };
export const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

// type: weigh | log | zone | protein | steps are filled in from your data. 'tick' is manual.
// days: 0 = Sunday. pts = metres climbed per tick.
export const DEFAULT_GOALS = [
  { id: 'weigh', name: 'Weigh in', type: 'weigh', per: 'day', target: 1, pts: 10 },
  { id: 'steps', name: '10,000 steps', type: 'steps', per: 'day', target: 1, pts: 20 },
  { id: 'snack', name: '50 squats', type: 'tick', per: 'day', target: 4, pts: 5, how: 'snack' },
  { id: 'log', name: 'Log everything I ate', type: 'log', per: 'day', target: 1, pts: 15 },
  { id: 'zone', name: 'Land in the calorie zone', type: 'zone', per: 'day', target: 1, pts: 20 },
  { id: 'protein', name: 'Hit protein', type: 'protein', per: 'day', target: 1, pts: 10 },
  { id: 'jog', name: 'Hard 20-minute jog', type: 'tick', per: 'week', target: 3, pts: 40, days: [1, 3, 6], how: 'jog' },
  { id: 'climb', name: 'Indoor climb', type: 'tick', per: 'week', target: 1, pts: 60, days: [], how: 'climb' },
  { id: 'legs', name: 'Leg workout', type: 'tick', per: 'week', target: 1, pts: 40, days: [2], how: 'legs' },
  { id: 'full', name: 'Full-body workout', type: 'tick', per: 'week', target: 1, pts: 40, days: [5], how: 'full' },
];
export const GOAL_IDEAS = [
  { name: 'Walk after dinner', per: 'day', target: 1, pts: 10 },
  { name: 'No alcohol today', per: 'day', target: 1, pts: 10 },
  { name: 'Veg with two meals', per: 'day', target: 2, pts: 5 },
  { name: 'In bed by 10:30', per: 'day', target: 1, pts: 10 },
  { name: 'Cook lunches for the week', per: 'week', target: 1, pts: 40, days: [0] },
  { name: 'Long walk or hike', per: 'week', target: 1, pts: 50, days: [0] },
  { name: 'Swim or cycle, 30 minutes', per: 'week', target: 1, pts: 40 },
  { name: 'Ab finisher', per: 'week', target: 1, pts: 15, days: [3], how: 'abs' },
];

export const WORKOUTS = {
  legs: { title: 'Leg workout', time: '20 to 25 minutes', intro: 'Three rounds. Rest a minute between rounds. Your last two reps should feel slow.', moves: [
    ['Squats', '15', 'Hold a loaded backpack once 15 is easy.'], ['Reverse lunges', '10 each leg', 'Step back, back knee close to the floor.'],
    ['Glute bridges', '15', 'Pause two seconds at the top.'], ['Split squats', '8 each leg', 'Back foot on a couch when you are ready.'], ['Calf raises', '20', 'On a step if you have one.']] },
  full: { title: 'Full-body workout', time: '20 to 25 minutes', intro: 'Three rounds, one minute rest between rounds. Add a rep each week.', moves: [
    ['Push-ups', '8 to 12', 'Hands on a bench or kitchen counter to make them easier.'], ['Squats', '15', 'Chest up, heels down.'],
    ['Backpack rows', '12 each arm', 'Lean on a chair, pull the bag to your hip.'], ['Hip hinges', '12', 'Hold the backpack, push your hips back.'], ['Plank', '30 seconds', 'Stop when your hips sag.']] },
  abs: { title: 'Ab finisher', time: '6 minutes', intro: 'Good for your climbing and your back. It will not burn belly fat, so do it after something bigger. Two rounds.', moves: [
    ['Dead bugs', '10 each side', 'Lower back stays on the floor.'], ['Plank', '40 seconds', ''], ['Side plank', '20 seconds each side', ''], ['Leg lowers', '10', 'Bend your knees if your back lifts.']] },
  jog: { title: 'Hard 20-minute jog', time: '30 minutes with warm-up', intro: 'Hard means you can only get out a few words at a time. Build up to it over a few weeks.', moves: [
    ['Warm up', '5 minutes', 'Brisk walk into an easy jog.'], ['Weeks 1 and 2', '10 rounds', '1 minute jog, 1 minute walk.'],
    ['Weeks 3 and 4', '5 rounds', '3 minutes jog, 1 minute walk.'], ['Week 5 on', '20 minutes', 'Continuous. Then try to go a bit further in the same time.'], ['Cool down', '5 minutes', 'Walk it off. This counts towards your steps.']] },
  climb: { title: 'Indoor climb', time: '60 to 90 minutes', intro: 'Volume burns more than projecting. Keep moving.', moves: [
    ['Warm up', '10 minutes', 'Easy routes, big holds.'], ['Volume', '30 minutes', 'Plenty of routes a grade or two below your limit, short rests.'], ['Projects', '20 minutes', 'The fun, hard stuff.'], ['After', '', 'Have a protein meal ready. Post-climb hunger is where the calories sneak back in.']] },
  snack: { title: 'Squat breaks', time: '2 minutes each', intro: 'Stop what you are doing and move. Breaking up sitting matters as much as the burn.', moves: [
    ['Week 1', '20 squats', 'Going straight to 200 a day will leave you very sore.'], ['Week 2', '35 squats', ''], ['Week 3 on', '50 squats', 'Split them 25 and 25 if you need to.'], ['Knees sore?', 'Swap it', '20 incline push-ups, or two minutes of stairs.']] },
};

export const PEAKS = [
  ["Arthur's Seat", 251], ['Table Mountain', 1085], ['Ben Nevis', 1345], ['Mount Kosciuszko', 2228], ['Mount Olympus', 2917],
  ['Mount Fuji', 3776], ['Matterhorn', 4478], ['Mont Blanc', 4806], ['Kilimanjaro', 5895], ['Denali', 6190], ['Aconcagua', 6961], ['K2', 8611], ['Everest', 8849],
];

export const GUIDES = [
  { id: 'first', title: 'What matters most', body: `
<p>Weight loss comes from eating less energy than you use, for months. In order of how much each one helps:</p>
<ol><li><b>Food.</b> Skipping a muffin saves about as much as a very long run burns.</li><li><b>Steps.</b> Easy to recover from, and you can do them every day.</li><li><b>Hard cardio.</b> Good burn for the time, great for your heart.</li><li><b>Strength work.</b> Small burn, but it helps the weight you lose be fat and not muscle.</li><li><b>Sleep.</b> Short nights make you hungrier the next day.</li></ol>
<p>If you only have energy for two things today, log your food and get your steps.</p>` },
  { id: 'eat', title: 'What to eat', body: `
<p>No food is banned. The aim is to feel full on fewer calories.</p>
<h4>Build a plate</h4><ul><li><b>Half:</b> vegetables or salad</li><li><b>A quarter:</b> lean protein, about a palm and a half</li><li><b>A quarter:</b> potato, rice, pasta or bread</li><li><b>A thumb:</b> oil, butter, cheese or dressing</li></ul>
<h4>Foods that keep you full</h4><p>Boiled potatoes, eggs, Greek yoghurt, chicken, white fish, porridge, beans and lentils, soup, berries, apples. They are marked "filling" in the food list.</p>
<h4>Foods that sneak up on you</h4><p>Cooking oil, nuts, peanut butter, cheese, dressings, juice, milky coffees, alcohol, and bites while cooking. Measure these for one week. It is often eye-opening.</p>` },
  { id: 'swaps', title: 'Easy swaps', body: `
<table><thead><tr><th>Instead of</th><th>Try</th><th>Saves</th></tr></thead><tbody>
<tr><td>Large latte</td><td>Skim flat white</td><td>135</td></tr><tr><td>Cafe muffin</td><td>Yoghurt and berries</td><td>280</td></tr><tr><td>Soft drink</td><td>Diet soft drink</td><td>158</td></tr><tr><td>Burger meal</td><td>Burger, water</td><td>540</td></tr><tr><td>Takeaway pad thai</td><td>Homemade stir-fry</td><td>350</td></tr><tr><td>Bag of chips</td><td>Air-popped popcorn</td><td>145</td></tr><tr><td>Two pints</td><td>One pint</td><td>215</td></tr></tbody></table><p>Calories, approximate. One 280-calorie swap a day adds up to about 1 kg in a month.</p>` },
  { id: 'hungry', title: 'When you are hungry', body: `
<ol><li>Drink a glass of water and wait ten minutes.</li><li>Still hungry? Have protein or fruit: yoghurt, eggs, an apple.</li><li>Check yesterday. Low protein or a short night often explains it.</li><li>Hungry every day for a week? Your target may be too low. Raise it by 100 to 150 calories. A smaller deficit you can keep beats a big one you quit.</li></ol>` },
  { id: 'abs', title: 'Do ab workouts help?', body: `
<p>Not much for weight loss. Ab work uses a small muscle group, so it burns little, and you cannot choose where fat comes off. A stomach gets leaner when your whole body does.</p><p>Legs and full-body sessions use more muscle, so they are on your plan instead. Abs are still useful for climbing and your back, so there is a six-minute finisher if you want it. Add it from Plan.</p>` },
  { id: 'scale', title: 'Reading the scale', body: `
<p>Weigh at the same time each day: after the toilet, before breakfast, in similar clothes.</p><p>Your weight can move 1 to 2 kg in a day from water, salt, carbs and food in your gut. That is not fat. Watch the <b>trend line</b>, which smooths this out.</p><p>The first week or two often drops fast. Much of that is water, so expect it to slow down.</p>` },
  { id: 'stall', title: 'When you stop losing', body: `
<p>Under three weeks flat is usually water. Hold steady. After three weeks, work through this list in order:</p>
<ol><li><b>Logging.</b> Weigh oils, nuts, cheese and drinks for a week. This is the most common cause.</li><li><b>Weekends.</b> Two big days can cancel five good ones.</li><li><b>Steps.</b> People move less without noticing when they eat less.</li><li><b>A smaller body.</b> You burn less as you lose. Your target needs to follow.</li><li><b>New training.</b> Sore muscles hold water for a couple of weeks.</li><li><b>Diet fatigue.</b> After 12 or more weeks, eat at maintenance for one or two weeks, then go again.</li></ol><p>Change one thing at a time and give it two weeks. The Progress tab checks these against your own numbers.</p>` },
  { id: 'offtrack', title: 'After a bad day', body: `
<p>Log it anyway. You earn the logging metres even when you go over, because honest data is what fixes a stall.</p><p>Do not skip meals the next day to make up for it. Go back to the normal target. One 1,000-calorie blowout is a small part of a kilo.</p><p>Miss once, that is life. Try not to miss twice in a row.</p>` },
  { id: 'safe', title: 'Staying safe', body: `
<p>Talk to a doctor before the hard jogs if you have a heart condition, high blood pressure, diabetes, or you take medication that a change in weight or diet could affect, or if you have been inactive for a long time. Stop and get help for chest pain, faintness, or unusual breathlessness.</p><p>Losing more than about 1% of your body weight a week for several weeks costs you muscle. The app will tell you to eat more if that happens.</p><p>If tracking starts to feel obsessive or distressing, stop and talk to someone you trust or a doctor.</p>` },
];
