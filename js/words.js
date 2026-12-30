/* Words from the Grade 5 handbook: semester 1 is pages 1-8, semester 2 is pages 12-19.
   One line per word: word | picture | clue
   - Leave the picture empty when no picture fits. A picture may be used once only in a semester. So may a word.
   - A clue must not contain the word itself.
   Sentences: students put the words in order. */
(function (root) {
const SEMESTER_1 = [
{ name: 'Souvenir Shop', pic: '🎁', words: `
tourist|📸|A person who visits a new place for fun
souvenir||You buy it on a trip to remember the place
postcard||A small card with a picture. You write on the back and send it.
drinks||Juice, tea and cola are all these
gift|🎁|You give it to a friend on a birthday
clothing|👕|Shirts, pants and dresses
money|💰|You use it to buy things
cashier||This person takes your money in a shop
dollars|💵|We count money in Taiwan with these: 100 NT ___`,
sentences: ['Hello, can I help you?', 'I would like to buy this postcard.', 'That will be fifty dollars.', 'Here is the money.', 'Thank you, goodbye.'] },

{ name: 'Going to the Movies', pic: '🍿', words: `
movie theater|🎬|You go there to watch a film on a very big screen
genre||The kind of movie, like comedy or horror
comedy|😂|A funny movie that makes you laugh
action|💥|A movie with fights and fast cars
animation||A movie made with drawings or computers. The people are not real.
horror|👻|A very scary movie, with ghosts or monsters
science fiction|👽|A movie about space, robots or the future
ticket|🎫|You must show it before you go in
popcorn|🍿|A snack made from hot corn. Many people eat it at the movies.
soda|🥤|A sweet drink with bubbles
size|📏|How big or small something is
large||Very big
medium||Not big and not small, but in the middle
small||Not big
employee||A person who works in a shop or a company
customer||A person who buys things in a shop
snacks|🍪|Chips and cookies, for example. You eat them between meals.`,
sentences: ['What kind of movie do you want to see?', 'I want to see a comedy.', 'Would you like to watch it?', 'What size popcorn would you like?', 'I want a large popcorn.', 'Here is your movie ticket.', 'Enjoy the movie!'] },

{ name: 'Restaurant', pic: '🍔', words: `
restaurant|🍽️|You go there to eat. Someone cooks for you.
cheeseburger|🍔|Bread with meat and cheese inside. It is round.
hot dog|🌭|A long sausage in long bread
French fries|🍟|Long, thin, hot potatoes with salt
sandwich|🥪|Two pieces of bread with ham, egg or cheese inside
chicken leg|🍗|Meat from a bird. You can hold the bone in your hand.
cola||A sweet, black drink with bubbles
juice|🧃|A drink made from fruit
tea|🍵|A hot drink made from leaves
menu|📋|You read it to choose your food
receipt|🧾|The paper you get after you pay
drink sizes||Small, medium and large cups`,
sentences: ['Hello, may I help you?', 'Yes, I would like to order.', 'What would you like to order?', 'What size drink would you like?', 'I want a sandwich and a cola.', 'Here is your receipt.'] },

{ name: 'Science', pic: '🧪', words: `
science|🔬|A school subject. You learn how the world works.
scientist|👩‍🔬|This person does tests in a lab
experiment|🧪|A test you do to find out what happens
prediction|🔮|What you think will happen
plastic|🧴|Many bottles and bags are made of this. It is bad for the sea.
food coloring||A few drops make your cake or water red, blue or green
dense||Heavy for its size. Cold water is more ___ than hot water.
density||How heavy something is for its size
molecule||A very, very small part of water or air. You cannot see it.
heavier|⚖️|An elephant is ___ than a cat
float|🦆|To stay on top of the water
sink|⚓|To go down under the water, like a stone
sea level||How high the ocean is. It goes up when ice melts.
climate change|🌍|The Earth is getting hotter and hotter`,
sentences: ['Oil will float on the water.', 'Hot water is less dense.', 'Cold water is more dense.', 'My prediction is oil will float.', 'It will float on the cold water.'] },

{ name: 'Tour Guide', pic: '🚩', words: `
tour||A trip to look around a place
tour guide|🚩|This person shows visitors around
famous places||Many people know them and want to visit them
Taipei 101|🏙️|A very tall building in Taipei
Sun Yat-Sen Memorial Hall||A big hall near Taipei 101. It has the name of the father of the Republic of China.
Chiang Kai-shek Memorial Hall||A big white hall with a blue roof in Taipei
Taipei Zoo|🐘|You can see many animals here, at the end of the MRT Brown Line
228 Peace Park|🕊️|A park near Taipei Main Station. It has a number in its name.
located||To be in a place: "Taipei 101 is ___ in Taipei."
east|➡️|The sun comes up here. On a map it is on the right.
west|⬅️|The sun goes down here. On a map it is on the left.
south|⬇️|Kaohsiung is in this part of Taiwan. On a map it is at the bottom.
north|⬆️|Taipei is in this part of Taiwan. On a map it is at the top.`,
sentences: ['I am your tour guide for today.', 'Why is it famous?', 'Where is it located?', 'It is located in Taipei.', 'This place is famous for its food.', 'Today I will be showing you around Taipei Zoo.'] },

{ name: 'Travel Plans', pic: '✈️', words: `
transportation||Cars, buses and trains are all this
airplane|✈️|It has wings and carries many people in the sky
helicopter|🚁|It flies, but it has no wings. It can stop in the air.
motorcycle|🏍️|It has two wheels and a big engine
ship|🚢|A very big one goes across the sea
truck|🚚|It carries big, heavy things on the road
boat|⛵|A small one goes on a river or a lake
train|🚆|It is long and runs on rails
bike|🚲|It has two wheels and no engine. You use your legs.
bus|🚌|It is big. Many students ride it to school.
scooter|🛵|It has two small wheels and an engine. Many people in Taiwan ride one.
taxi|🚕|A yellow car. You pay the driver.
van|🚐|Bigger than a car, smaller than a bus
round trip||You go there and you come back
one-way trip||You go there, but you do not come back
country||Taiwan is one. Japan is one too.
city|🌆|A big place with many people, like Taipei or Tainan
clerk||This person sells you tickets at the counter
passenger|💺|A person who rides, but does not drive`,
sentences: ['I would like to buy a ticket to Tainan.', 'How will you get there?', 'I will take a train to Tainan.', 'Then I will take a bus.', 'Here is your ticket.', 'Have a great trip.'] },

{ name: 'Weather Report Newscast', pic: '🌦️', words: `
weather|🌦️|Sun, rain, wind and clouds
natural disasters||Earthquakes, floods and tornadoes are all these
earthquake|🏚️|The ground shakes. Get under a table!
tsunami|🌊|A very big wave from the sea
tornado|🌪️|Strong wind that goes round and round, from the sky to the ground
hurricane|🌀|A very big storm from the sea. In Taiwan we say "typhoon".
drought|🏜️|No rain for a very long time
flood||Too much rain. There is water in the streets and houses.
forest fire|🔥|Many trees burn
avalanche|🏔️|A lot of snow falls down a mountain very fast
weather report||It tells you about sun and rain today
reporter||This person tells the news
weather reporter||This person tells you if it will rain
forecast||It says if it will rain tomorrow
temperature|🌡️|How hot or cold it is
high temperature||38 °C is one
low temperature||5 °C is one
degrees||We count hot and cold with these: 30 °C
hot|🥵|36 °C feels like this
warm||26 °C feels like this. It is nice.
cold|🥶|3 °C feels like this
sunny|☀️|The sky is blue and bright
cloudy|☁️|The sky is grey and white
month|📅|It has about 30 days. There are twelve in a year.
January||The first one of the twelve. New Year’s Day is in it.
February||The shortest one. It has only 28 or 29 days.
March||It comes after February
April||It comes after March. Children’s Day in Taiwan is in it.
May||It comes after April. Mother’s Day is in it.
June||It comes after May. Students in Taiwan graduate then.
July||It comes after June. Summer vacation starts.
August||It comes after July. Father’s Day in Taiwan is in it.
September||It comes after August. School starts again in Taiwan.
October|🎃|It comes after September. Halloween is in it.
November||It comes after October
December|🎄|The last one of the twelve. Christmas is in it.
year||It has 365 days. 2026 is one.`,
sentences: ['The weather for today is going to be sunny.', 'The high temperature is thirty degrees.', 'The low temperature is twenty degrees.', 'There is a ten percent chance of rain.', 'You will need an umbrella.', 'You will not need an umbrella.'] },

{ name: 'All about Me', pic: '🙋', words: `
collage||Many small pictures on one big paper
describe||To say what something looks like
favorite|💖|The one you like best
smart|🤓|Good at learning and thinking
happy|😄|You smile when you feel like this
sad|😢|You cry when you feel like this
fun|🥳|A party or a good game is this
excited|🤩|How you feel the day before a big trip
scared|😱|How you feel when you see a ghost
bad|👎|Not good
good|👍|Not bad
dance|💃|To move your body to music
sing|🎤|To make music with your voice
cook|🍳|To make food
play|🎮|You ___ games and you ___ basketball
run|🏃|To go very fast on your feet
read|📖|To look at a book and understand it
basketball|🏀|You throw a big orange ball into a high basket
soccer|⚽|You kick a black and white ball. Do not use your hands!
football|🏈|A sport from the USA. The ball is brown and not round.
tennis|🎾|You hit a yellow ball over a net
badminton|🏸|You hit a small thing with feathers over a high net
Taiwan|🧋|Bubble tea comes from here
USA|🗽|New York is here
Japan|🗾|Tokyo is here
China|🐼|Pandas come from here
South Korea||Kimchi comes from here
represent||To stand for something, like a flag for a country`,
sentences: ['I am eleven years old.', 'I am excited to learn English.', 'I like to play basketball.', 'I want to visit Japan.', 'This picture shows my family.', 'It represents me because I like music.'] }
];

const SEMESTER_2 = [
{ name: 'MRT 1', pic: '🚇', words: `
MRT|🚇|You ride it under the city in Taipei
MRT platform||You stand here and wait for the train
disabled|♿|This person may use a wheelchair
elderly|👵|Old, like a grandmother or a grandfather
pregnant|🤰|This woman will have a baby soon
priority stickers||They show who can use the dark blue seats
MRT etiquette||Good manners on the train, like "Do not speak loudly"
safety rules||They keep you safe, like "Do not run"
mask|😷|You wear it over your nose and mouth when you are sick
seat|💺|You sit on it. Give yours to a person in need.
straps||They hang from the top of the train. Hold on to them.`,
sentences: ['Do not eat or drink.', 'Don’t speak loudly on the phone.', 'Wear a mask if you are sick.', 'Give up your seat to those in need.', 'Be considerate of others.', 'Let arriving passengers off the train before boarding.', 'Hold on tight to the straps.'] },

{ name: 'MRT 2', pic: '🗺️', words: `
Ximending|🛍️|Many young people go shopping here, near Ximen MRT station
Shilin Night Market||Eat and shop here in the evening, near Jiantan MRT station
Beitou Hot Spring Museum|♨️|An old bath house in the north of Taipei. Learn about hot water here.
tourist hotspots posters||Big papers on the wall with pictures of famous places
MRT lines|🗺️|They have colors: red, blue, green, orange, brown and yellow
transfer|🔄|To get off one train and get on another
Longshan Temple|🛕|An old, famous place in Taipei where people pray
Da’an Forest Park|🌳|A big, green place in the middle of Taipei with many trees
Tamsui|🌅|The last stop on the Red Line. Watch the sun go down by the river.
sorry to bother you||Say this before you ask a stranger for help`,
sentences: ['I am sorry to bother you.', 'How may I help you?', 'I would like to go to Tamsui.', 'How can I get there?', 'Take the Red Line to Tamsui.', 'It’s near the Jiantan MRT station.', 'Have a nice trip!'] },

{ name: 'Bank 1', pic: '🏦', words: `
bank|🏦|A safe place to keep your money
transaction||When you put money in or take money out, you make one
money|💰|You use it to buy things
bank passbook|📒|A small book. It shows how much money you have.
ID||A small card with your name and photo. The long word is "identification".
bank teller||This person helps you at the counter and counts your money
ATM|🏧|A machine that gives you money
driver’s license||You need this card before you can drive a car
form|📝|A paper with questions. You write your name and address on it.
one thousand||The number after 999
dollars|💵|We count money in Taiwan with these: 100 NT ___
open an account||To start to keep your money at a bank`,
sentences: ['Good afternoon.', 'I would like to open an account with your bank.', 'You need to fill in this form.', 'I also need your ID.', 'Is there anything else?', 'That’s all for today.', 'Here is your passbook and ID.'] },

{ name: 'Bank 2', pic: '💳', words: `
withdraw|💸|To take your money out of the bank
account||The bank keeps your money in this. It has a number.
bankcard||You put this card in an ATM to get money
passport|🛂|A small book. You need it to go to another country.
borrow||To use something and give it back later
deposit||To put your money in the bank
withdrawal slip||You write on this paper to take money out
sign|✍️|To write your name on a paper
balance||How much money you have in the bank now
PIN code|🔢|Secret numbers for your card. Do not tell anyone!`,
sentences: ['How may I help you today?', 'I would like to withdraw money from my account.', 'Can I have your passbook and withdrawal slip, please?', 'I’ll need some picture ID as well.', 'Is my passport OK?', 'Can you sign here, please?', 'Have a nice day.'] },

{ name: 'Night Market 1', pic: '🏮', words: `
information clerk|💁|This person answers questions from visitors
tourist|📸|A person who visits a new place for fun
convenient||Easy to get to and easy to use, like a 7-Eleven near your home
to see|👀|What you do with your eyes
biggest||No other one is larger
oldest||No other one has been here longer. It is not new at all!
most||More than all the others
popular|🌟|Many, many people like it
Taipei|🏙️|The capital city of Taiwan
recommend||To say "This one is good. You should try it!"`,
sentences: ['Can you tell me how to get there?', 'Which one do you want to go to?', 'I am not sure.', 'Which one do you recommend?', 'It has the most snacks.', 'I think I will go there.', 'You need to take the MRT.', 'Thank you for your help.'] },

{ name: 'Night Market 2', pic: '🍢', words: `
vendor||This person sells food or things on the street
night market|🏮|You go there in the evening to eat and shop
snacks|🍢|Small things to eat between meals
crowded|👥|Too many people in one place
too much||More than you want to pay
fried chicken|🍗|Meat from a bird, cooked in hot oil
expensive|💎|It costs a lot of money
customer||A person who buys things
fried taro||A purple and white vegetable, cooked in hot oil`,
sentences: ['I would like fried chicken.', 'Here is your change and food.', 'How much is this?', 'That is too expensive.', 'I can give you fifty dollars.', 'It is still too much.'] },

{ name: 'Supermarket 1', pic: '🛒', words: `
pumpkin|🎃|It is big, round and orange. You see it on Halloween.
tomato|🍅|It is red and round. Ketchup is made from it.
vegetables|🥦|Carrots, cabbage and broccoli are these
butter|🧈|It is yellow and soft. Put it on your bread.
cheese|🧀|It is yellow and made from milk. Mice love it.
milk|🥛|A white drink from a cow
yogurt||It is white, thick and a little sour. Eat it cold with fruit.
change||The money you get back when you pay too much
eggs|🥚|They come from a chicken. You can fry or boil them.
receipt|🧾|The paper you get after you pay
credit card|💳|You use it to pay without paper money
cash||Paper money and coins`,
sentences: ['I want to buy some milk please.', 'That will be sixty dollars.', 'Would you like to pay cash or credit?', 'I would like to pay cash.', 'Here are your change and receipt.', 'Can I help you?'] },

{ name: 'Supermarket 2', pic: '🐟', words: `
drinks||Juice, tea and soda are all these
juice|🧃|A drink made from fruit
water|💧|You need to drink this every day. It has no color.
soda|🥤|A sweet drink with bubbles
tea|🍵|A hot drink made from leaves
coffee|☕|A black drink. Many adults have it in the morning.
seafood|🦞|Food from the ocean
prawns|🦐|Small sea animals with many legs. They turn pink when you cook them.
fish|🐟|It lives in water and can swim
cashier||This person takes your money in a shop
check out|🛒|To pay for your things before you leave the shop`,
sentences: ['Hello, may I help you?', 'I am looking for coffee.', 'Here it is.', 'You are welcome.', 'Are you ready to check out?', 'Yes, I want to buy fish.', 'I would like to pay by credit card.'] }
];

const LESSONS = [...SEMESTER_1.map(l => ({ ...l, semester: 1 })), ...SEMESTER_2.map(l => ({ ...l, semester: 2 }))];

// Words too close in meaning or picture to be wrong choices for each other.
const ALIKE = [
  // Both semesters
  ['drinks', 'soda', 'cola', 'juice', 'tea', 'coffee', 'water', 'milk'], ['money', 'dollars', 'cash', 'change', 'balance'], ['receipt', 'ticket', 'form', 'withdrawal slip', 'menu'],
  ['cashier', 'clerk', 'employee', 'bank teller', 'vendor', 'information clerk', 'tour guide'], ['customer', 'tourist', 'passenger'], ['snacks', 'popcorn', 'French fries', 'fried chicken', 'fried taro', 'cheeseburger', 'sandwich', 'hot dog', 'chicken leg'],
  // Semester 1
  ['souvenir', 'gift', 'postcard', 'clothing'], ['genre', 'comedy', 'horror', 'action', 'animation', 'science fiction'], ['movie theater', 'action', 'comedy', 'horror'], ['comedy', 'fun', 'happy'], ['horror', 'scared'],
  ['size', 'large', 'medium', 'small', 'drink sizes'], ['restaurant', 'cook', 'menu'],
  ['science', 'scientist', 'experiment', 'prediction', 'molecule', 'forecast'], ['dense', 'density', 'heavier'], ['float', 'boat', 'ship', 'sink'], ['sea level', 'tsunami', 'flood'], ['climate change', 'natural disasters', 'drought', 'high temperature', 'hot', 'weather', 'temperature'],
  ['tour', 'round trip', 'one-way trip'], ['famous places', 'Taipei 101', 'Sun Yat-Sen Memorial Hall', 'Chiang Kai-shek Memorial Hall', 'Taipei Zoo', '228 Peace Park', 'city', 'Taiwan', 'located'],
  ['airplane', 'helicopter'], ['ship', 'boat'], ['motorcycle', 'scooter', 'bike'], ['truck', 'bus', 'taxi', 'van'], ['transportation', 'airplane', 'helicopter', 'motorcycle', 'ship', 'truck', 'boat', 'train', 'bike', 'bus', 'scooter', 'taxi', 'van'],
  ['country', 'city', 'Taiwan', 'USA', 'Japan', 'China', 'South Korea'], ['natural disasters', 'earthquake', 'tsunami', 'tornado', 'hurricane', 'drought', 'flood', 'forest fire', 'avalanche'], ['tornado', 'hurricane'],
  ['weather', 'weather report', 'reporter', 'weather reporter', 'forecast'], ['temperature', 'high temperature', 'low temperature', 'degrees', 'hot', 'warm', 'cold', 'weather'], ['sunny', 'hot', 'warm', 'cloudy', 'weather', 'drought'],
  ['cold', 'avalanche', 'low temperature'], ['forest fire', 'hot'], ['month', 'year'],
  ['good', 'smart', 'fun', 'happy', 'excited', 'favorite'], ['bad', 'sad', 'scared'], ['play', 'fun', 'basketball', 'soccer', 'football', 'tennis', 'badminton'], ['dance', 'sing', 'run', 'fun'],
  // Semester 2
  ['MRT', 'MRT platform', 'MRT lines', 'transfer'], ['MRT etiquette', 'safety rules', 'priority stickers'], ['elderly', 'disabled', 'pregnant', 'oldest', 'seat', 'priority stickers'],
  ['Ximending', 'Shilin Night Market', 'Beitou Hot Spring Museum', 'Longshan Temple', 'Da’an Forest Park', 'Tamsui', 'Taipei', 'night market', 'tourist hotspots posters'],
  ['bank', 'ATM', 'account', 'open an account', 'transaction', 'deposit', 'withdraw', 'withdrawal slip', 'money'], ['bank passbook', 'passport', 'balance', 'account'], ['ID', 'driver’s license', 'passport', 'bankcard', 'credit card', 'PIN code'], ['form', 'sign'],
  ['biggest', 'most', 'too much', 'popular', 'oldest'], ['popular', 'crowded', 'recommend', 'convenient'], ['expensive', 'too much', 'dollars', 'money'], ['vegetables', 'pumpkin', 'tomato', 'fried taro'], ['butter', 'cheese', 'yogurt', 'milk'], ['seafood', 'prawns', 'fish'], ['cash', 'credit card', 'check out']
];

const WORDS = [], SENTENCES = [];
LESSONS.forEach((l, lesson) => {
  l.words = l.words.trim().split('\n').map(line => {
    const [text, pic, clue] = line.split('|');
    return { text, pic, clue, lesson, semester: l.semester, alike: new Set(ALIKE.filter(g => g.includes(text)).flat()) };
  });
  l.words.forEach(w => { w.id = WORDS.push(w) - 1; });
  l.sentences = l.sentences.map(text => { const s = { text, lesson }; s.id = SENTENCES.push(s) - 1; return s; });
});
const api = { LESSONS, WORDS, SENTENCES, ALIKE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TripWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
