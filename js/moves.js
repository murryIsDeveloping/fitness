// Exercise library. The app suggests whichever option in a group you did longest ago; list order breaks ties.
export const GROUPS = {
  snack: { title: 'Movement breaks', intro: 'About two minutes, no gear, any clothes. Do half the number for your first week or two.' },
  jog: { title: 'Jogs', intro: 'Mix them up. Aim for one or two hard ones a week and keep the rest easy. Easy jogs build the fitness that makes hard ones possible, and going hard every time is how shins and knees get sore.' },
  indoor: { title: 'Indoor cardio', intro: 'For rain, heat or late nights. These count as one of your weekly jogs unless you have a separate indoor cardio goal.' },
  legs: { title: 'Leg workouts', intro: 'Big muscles, big effort. Warm up for three minutes first with easy squats and marching.' },
  full: { title: 'Full-body workouts', intro: 'The best all-round choice for keeping muscle while you lose weight. Warm up for three minutes first.' },
  climb: { title: 'Climbing sessions', intro: 'Warm up on easy routes first, whichever one you pick.' },
  abs: { title: 'Core finishers', intro: 'Good for climbing and your back. Little effect on fat, so do them after something bigger.' },
};

// Amounts with a rep count can be nudged up or down in the app. SQUATS: how many squats an exercise adds to your lifetime total.
const B = (id, title, amount, tip) => { const m = /^(\d+)(?: each leg)?$/.exec(amount); return { id, g: "snack", title, time: amount, reps: m ? +m[1] : 0, per: /each leg/.test(amount) ? " each leg" : "", intro: tip, moves: [] }; };
export const SQUATS = { squats: 1, sumo: 1, legs: 45, legs100: 80, full: 45, emom: 60, backpack: 36, ladder: 55, legsrun: 30 };
const R = (g, id, title, time, intro, moves) => ({ id, g, title, time, intro, moves });
export const OPTIONS = [
  // Ordered so neighbours use different muscles.
  B('squats', 'Squats', '50', 'Heels down, chest up. Split them 25 and 25 if you need to.'),
  B('incpush', 'Incline push-ups', '20', 'Hands on a desk or kitchen bench. Lower surface, harder push-up.'),
  B('march', 'Fast high-knee march', '2 minutes', 'Pump your arms. Quiet enough for an apartment.'),
  B('lunges', 'Reverse lunges', '12 each leg', 'Step back, not forward. Easier on the knees.'),
  B('wallsit', 'Wall sit', '3 lots of 30 seconds', 'Thighs as close to level as you can manage.'),
  B('jacks', 'Star jumps', '60', 'Quiet version: step out side to side instead of jumping.'),
  B('dips', 'Chair dips', '15', 'Use a chair against a wall. Skip these if your shoulders complain.'),
  B('stairs', 'Stairs', '5 trips up and down', 'Walk down, push the pace going up. Hold the rail if you need it.'),
  B('bridges', 'Glute bridges', '25', 'Squeeze at the top. Good after hours of sitting.'),
  B('box', 'Shadow boxing', '2 minutes', 'Light feet, constant punches, hands back to your chin.'),
  B('calf', 'Calf raises', '40', 'Slow on the way down. Helps protect your shins for jogging.'),
  B('climbers', 'Mountain climbers', '40', 'Hands on a bench makes them easier.'),
  B('sumo', 'Sumo squats', '30', 'Feet wide, toes out.'),
  B('plank', 'Plank', '3 lots of 30 seconds', 'Stop each one when your hips sag.'),
  B('skaters', 'Side-to-side skaters', '40', 'Step them if you do not want to jump.'),
  B('walk', 'Brisk walk', '5 minutes', 'Round the block or round the office. Adds about 500 steps too.'),
  B('stand', 'Sit-to-stands', '30', 'Off a chair without using your hands. The gentle option on sore days.'),
  B('burpees', 'Burpees', '15', 'Step back instead of jumping to make them kinder.'),

  R('jog', 'runwalk', 'Run and walk', '20 minutes', 'The best place to start, and good on tired days.', [['Jog', '1 minute', 'Easy pace.'], ['Walk', '1 minute', 'Repeat 10 times. Each week, jog a little longer and walk a little less.']]),
  R('jog', 'easy', 'Easy jog', '25 to 35 minutes', 'Slow enough to talk in full sentences. It should feel almost too easy.', [['Jog', '25 to 35 minutes', 'Walk any time you cannot chat.']]),
  R('jog', 'hard20', 'Hard 20', '30 minutes with warm-up', 'You can only get out a few words at a time.', [['Warm up', '5 minutes', 'Brisk walk into an easy jog.'], ['Hard jog', '20 minutes', 'Start a touch slower than you think. Write down how far you got and beat it next time.'], ['Walk it off', '5 minutes', '']]),
  R('jog', 'intervals', 'One-minute repeats', '26 minutes', 'Short and sharp. A lot of effort for the time.', [['Warm up', '6 minutes', 'Easy jog.'], ['Fast', '1 minute', 'Hard, not flat out.'], ['Slow', '1 minute', 'Walk or shuffle. Repeat 8 times.'], ['Cool down', '4 minutes', '']]),
  R('jog', 'hills', 'Hill repeats', '25 minutes', 'Works your legs hard with less pounding than sprinting on the flat.', [['Warm up', '8 minutes', 'Jog to a hill.'], ['Up', '40 seconds', 'Strong and steady.'], ['Down', 'Walk back', 'Repeat 6 to 8 times.'], ['Jog home', '5 minutes', '']]),
  R('jog', 'lamps', 'Lamp-post game', '20 to 25 minutes', 'No watch needed.', [['Warm up', '5 minutes', ''], ['Fast', 'To the next lamp post', ''], ['Easy', 'For the next two', 'Keep going for 12 to 15 minutes. Change the numbers as you like.'], ['Cool down', '4 minutes', '']]),
  R('jog', 'pyramid', 'Pyramid', '30 minutes', 'The middle is the hard part, then it gets shorter.', [['Warm up', '5 minutes', ''], ['Fast', '1, 2, 3, 2, 1 minutes', 'Jog easy for 2 minutes after each.'], ['Cool down', '5 minutes', '']]),
  R('jog', 'long', 'Long slow one', '40 to 60 minutes', 'One for the weekend. Add about 5 minutes at a time.', [['Jog', '40 minutes or more', 'Very easy. Walk breaks are fine.']]),
  R('jog', 'faster', 'Faster finish', '25 minutes', 'Teaches you not to start too quickly.', [['Easy', '10 minutes', ''], ['Medium', '10 minutes', ''], ['Hard', '5 minutes', 'Finish strong, then walk for a few minutes.']]),

  R('indoor', 'skip', 'Skipping rope', '15 minutes', 'High burn in a small space. No rope? Pretend you have one.', [['Skip', '40 seconds', 'Small hops.'], ['Rest', '20 seconds', 'Repeat 15 times.']]),
  R('indoor', 'quiet', 'Quiet apartment circuit', '20 minutes', 'No jumping, so nobody downstairs will hate you. 40 seconds on, 20 off, four rounds.', [['High-knee march', '40 seconds', ''], ['Squat to reach', '40 seconds', ''], ['Slow climbers', '40 seconds', ''], ['Step-back lunges', '40 seconds', ''], ['Shadow boxing', '40 seconds', '']]),
  R('indoor', 'boxing', 'Shadow boxing rounds', '20 minutes', 'Six rounds of 2 minutes with 1 minute rest.', [['Rounds 1 and 2', 'Jab, cross', 'Keep your feet moving.'], ['Rounds 3 and 4', 'Add hooks', 'Duck between combinations.'], ['Rounds 5 and 6', 'Go for it', 'Last 20 seconds of each as fast as you can.']]),
  R('indoor', 'stairs20', 'Stair session', '15 to 20 minutes', 'One of the hardest things you can do indoors.', [['Warm up', '3 minutes', 'Easy walk up and down.'], ['Up fast, down slow', '10 minutes', 'Rest when you need to.'], ['Cool down', '3 minutes', '']]),
  R('indoor', 'incline', 'Treadmill incline walk', '30 minutes', 'Big burn without the pounding. Good if your knees are sore.', [['Warm up', '5 minutes', 'Flat.'], ['Incline 8 to 12%', '20 minutes', 'Around 5 km/h. Try not to hold the rails.'], ['Cool down', '5 minutes', 'Flat.']]),
  R('indoor', 'bike', 'Bike or rower intervals', '20 minutes', 'Any gym machine works.', [['Warm up', '4 minutes', ''], ['Hard', '30 seconds', ''], ['Easy', '90 seconds', 'Repeat 6 to 7 times.'], ['Cool down', '3 minutes', '']]),
  R('indoor', 'tv', 'TV workout', 'One episode', 'For nights when nothing else will happen.', [['Step-ups or marching', 'During the show', 'Any low step will do.'], ['Squats', '15 every 5 minutes', '']]),

  R('legs', 'legs', 'Leg basics', '20 to 25 minutes', 'Three rounds, one minute rest between rounds.', [['Squats', '15', 'Hold a loaded backpack once this is easy.'], ['Reverse lunges', '10 each leg', ''], ['Glute bridges', '15', 'Pause at the top.'], ['Split squats', '8 each leg', ''], ['Calf raises', '20', '']]),
  R('legs', 'legsclimb', 'Climber legs', '20 minutes', 'Balance and one-leg strength for the wall. Three rounds.', [['Step-ups', '10 each leg', 'On a sturdy chair or step.'], ['One-leg hip hinges', '8 each leg', 'Touch a wall for balance.'], ['Side lunges', '10 each leg', ''], ['One-leg calf raises', '12 each leg', '']]),
  R('legs', 'legsrun', 'Runner legs', '20 minutes', 'Strength where joggers tend to get sore. Three rounds.', [['Slow squats', '10', 'Three seconds down.'], ['One-leg bridges', '8 each leg', ''], ['Calf raises', '20', 'Slow down.'], ['Side leg raises', '15 each leg', ''], ['Wall sit', '40 seconds', '']]),
  R('legs', 'legs100', 'The 200', '15 to 20 minutes', 'Get through all of it in any order. Time yourself and beat it.', [['Squats', '80', ''], ['Lunges', '40 total', ''], ['Glute bridges', '40', ''], ['Calf raises', '40', '']]),

  R('full', 'full', 'Full-body basics', '20 to 25 minutes', 'Three rounds, one minute rest between rounds.', [['Push-ups', '8 to 12', 'Hands on a bench to make them easier.'], ['Squats', '15', ''], ['Backpack rows', '12 each arm', 'Pull the bag to your hip.'], ['Hip hinges', '12', 'Hold the backpack, push your hips back.'], ['Plank', '30 seconds', '']]),
  R('full', 'emom', 'On the minute', '16 minutes', 'Start each move at the top of the minute. Rest with whatever time is left. Four rounds.', [['Squats', '15', ''], ['Push-ups', '10', ''], ['Backpack rows', '10 each arm', ''], ['Climbers', '30', '']]),
  R('full', 'backpack', 'Backpack workout', '25 minutes', 'Load a bag with books or water bottles. Three rounds.', [['Front squats', '12', 'Hug the bag.'], ['Overhead press', '10', ''], ['Rows', '12 each arm', ''], ['Hip hinges', '15', ''], ['Bag carry', '1 minute', 'Walk with it on one side, then swap.']]),
  R('full', 'ladder', 'Ladder', '15 to 20 minutes', 'Do 10 of each, then 9, then 8, down to 1.', [['Squats', '10 to 1', ''], ['Push-ups', '10 to 1', 'Kneeling or incline is fine.'], ['Sit-ups or dead bugs', '10 to 1', '']]),
  R('full', 'pushpull', 'Upper body for climbers', '20 minutes', 'Balances all the pulling you do on the wall. Three rounds.', [['Push-ups', '10', ''], ['Overhead press', '10', 'With a backpack.'], ['Chair dips', '10', ''], ['Floor Y raises', '12', 'Face down, thumbs up.'], ['Side plank', '20 seconds each side', '']]),

  R('climb', 'volume', 'Volume night', '60 to 90 minutes', 'Burns the most, because you are on the wall more.', [['Easy routes', '10 to 15', 'A grade or two below your limit, short rests.']]),
  R('climb', 'project', 'Project night', '60 to 90 minutes', 'Work on something hard. Rest properly between goes.', [['Hard routes', '4 to 6 goes', 'Three minutes rest between goes.'], ['Easy routes', '4', 'To finish.']]),
  R('climb', 'updown', 'Up and down', '45 to 60 minutes', 'Climb up and climb back down again.', [['Up-downs', '8 easy routes', 'Tiring for forearms, so stop before your form goes.']]),

  R('abs', 'abs', 'Core basics', '6 minutes', 'Two rounds.', [['Dead bugs', '10 each side', 'Lower back stays on the floor.'], ['Plank', '40 seconds', ''], ['Side plank', '20 seconds each side', ''], ['Leg lowers', '10', 'Bend your knees if your back lifts.']]),
  R('abs', 'absclimb', 'Climber core', '8 minutes', 'Two rounds.', [['Hollow hold', '20 seconds', ''], ['Climbers', '30', ''], ['Bird dogs', '10 each side', ''], ['Plank shoulder taps', '20', '']]),
];
export const option = id => OPTIONS.find(o => o.id === id);

// Building blocks for "Make me a workout": [name, amount, area, noisy?]
export const POOL = [
  ['Squats', '15', 'legs'], ['Sumo squats', '15', 'legs'], ['Reverse lunges', '10 each leg', 'legs'], ['Side lunges', '8 each leg', 'legs'], ['Split squats', '8 each leg', 'legs'], ['Glute bridges', '15', 'legs'], ['Step-ups', '10 each leg', 'legs'], ['Wall sit', '30 seconds', 'legs'], ['Hip hinges with a backpack', '12', 'legs'], ['Squat jumps', '10', 'legs', 1],
  ['Push-ups', '8 to 12', 'upper'], ['Incline push-ups', '12', 'upper'], ['Backpack rows', '12 each arm', 'upper'], ['Backpack overhead press', '10', 'upper'], ['Chair dips', '10', 'upper'], ['Pike push-ups', '6 to 8', 'upper'], ['Floor Y raises', '12', 'upper'],
  ['Plank', '30 seconds', 'core'], ['Dead bugs', '10 each side', 'core'], ['Side plank', '20 seconds each side', 'core'], ['Bird dogs', '10 each side', 'core'], ['Plank shoulder taps', '20', 'core'], ['Hollow hold', '20 seconds', 'core'],
  ['High-knee march', '45 seconds', 'cardio'], ['Shadow boxing', '45 seconds', 'cardio'], ['Slow mountain climbers', '30', 'cardio'], ['Step-back burpees', '8', 'cardio'], ['Side steps with a reach', '45 seconds', 'cardio'], ['Star jumps', '40', 'cardio', 1], ['Skaters', '30', 'cardio', 1], ['High knees', '30 seconds', 'cardio', 1], ['Burpees', '10', 'cardio', 1],
];
const MIX = { full: ['legs', 'upper', 'cardio', 'legs', 'core'], legs: ['legs', 'legs', 'cardio', 'legs', 'legs'], upper: ['upper', 'upper', 'core', 'upper', 'cardio'], cardio: ['cardio', 'legs', 'cardio', 'core', 'cardio'] };
export function makeWorkout({ focus, mins, quiet }, rnd = Math.random) {
  const used = new Set(), moves = MIX[focus].map(a => {
    const c = POOL.filter(m => m[2] === a && !used.has(m[0]) && !(quiet && m[3])), m = c[Math.floor(rnd() * c.length)];
    used.add(m[0]); return [m[0], m[1], ''];
  });
  return { title: `${mins}-minute ${{ full: 'full-body', legs: 'leg', upper: 'upper-body', cardio: 'cardio' }[focus]} mix`, time: `About ${mins} minutes`, intro: `${mins / 5} rounds. Rest 30 to 60 seconds between rounds.`, moves, g: focus === 'legs' ? 'legs' : focus === 'cardio' ? 'indoor' : 'full' };
}
