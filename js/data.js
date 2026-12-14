/* StandIn sample data. Everything here is made up for the prototype.
   To add a service: add an item to CATEGORIES.  To add a person: add an item to HELPERS. */
window.STANDIN_DATA = (function () {
  const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Hyderabad', 'Kolkata', 'Chennai', 'Jaipur', 'Lucknow'];

  const AVATARS = ['🙂', '😎', '🧑🏽', '👩🏽', '👨🏽', '🧔🏽', '👩🏻‍🦱', '👵🏽', '👴🏽', '🦸🏽'];

  const CATEGORIES = [
    {
      id: 'queue', emoji: '🧍', tile: 'Stand in line', short: 'Queue',
      name: 'Stand in Line',
      blurb: 'Passport office, bank, temple darshan, concert box office.',
      keywords: 'line queue passport bank ticket darshan aadhaar ration launch box office counter',
      where: 'e.g. Passport Seva Kendra, Andheri',
      notePh: 'e.g. Token counter opens at 9. Call me when you are 5th in line.',
      note: 'Some counters need you in person. Your StandIn holds your spot and calls you when you are close.',
    },
    {
      id: 'partner', emoji: '💑', tile: 'Rent a girlfriend', short: 'Plus-one',
      name: 'Rent a Girlfriend / Boyfriend',
      blurb: 'A plus-one for weddings, family functions and office parties.',
      keywords: 'girlfriend boyfriend date plus one partner wedding party family function relatives reunion',
      where: 'e.g. Sharma wedding, Leela Palace',
      notePh: 'e.g. We met at college. My aunt will ask a LOT of questions.',
      note: 'Strictly platonic. No romance or physical contact. StandIns can leave and report anyone who breaks the rules.',
    },
    {
      id: 'parent', emoji: '👔', tile: 'Rent a dad / mom', short: 'Stand-in parent',
      name: 'Rent a Dad / Mom',
      blurb: 'A calm, well-dressed stand-in for PTMs, school events and society meetings.',
      keywords: 'ptm parent teacher meeting school dad mom father mother guardian society meeting annual day',
      where: 'e.g. DPS Whitefield, Class 7B',
      notePh: "e.g. Ask about the maths marks and the science project.",
      note: "For busy parents: the parent sends a signed note to the school naming the StandIn, and gets a full written report after the meeting.",
    },
    {
      id: 'hype', emoji: '📣', tile: 'Hype squad', short: 'Hype',
      name: 'Hype Squad',
      blurb: 'Cheerers for birthdays, presentations, gigs and match days.',
      keywords: 'cheer hype fans crowd birthday presentation match gig fest support clap',
      where: 'e.g. Turf 7, Powai — the final at 6 PM',
      notePh: 'e.g. Bring a poster that says "BOWLER OF THE YEAR".',
    },
    {
      id: 'baraati', emoji: '💃', tile: 'Baraat dancers', short: 'Baraat',
      name: 'Baraat & Wedding Crowd',
      blurb: 'Dancers and guests to fill your side of the dance floor.',
      keywords: 'baraat wedding dance dancers sangeet crowd guests shaadi naach',
      where: 'e.g. Rambagh lawns, Jaipur',
      notePh: 'e.g. We need 6 dancers for the baraat, 8 PM to 10 PM.',
    },
    {
      id: 'wait', emoji: '🛋️', tile: 'Wait at home', short: 'Wait at home',
      name: 'Wait at Home',
      blurb: 'Someone waits for the plumber, courier or AC repair while you are at work.',
      keywords: 'wait home plumber courier delivery repair ac technician electrician',
      where: 'e.g. Flat 1203, Lodha Amara, Thane',
      notePh: 'e.g. AC repair guy is coming "between 10 and 6". Spare key is with the guard.',
      note: 'StandIns are ID-verified, but lock away valuables anyway. It is just good sense.',
    },
    {
      id: 'bargain', emoji: '🛍️', tile: 'Mol-bhav expert', short: 'Mol-bhav',
      name: 'Mol-Bhav Expert',
      blurb: 'A pro haggler for markets, car dealers and wedding vendors.',
      keywords: 'bargain haggle mol bhav market shopping sarojini price negotiate dealer vendor',
      where: 'e.g. Sarojini Nagar market, Gate 2',
      notePh: 'e.g. Looking for a lehenga, budget ₹8,000.',
    },
    {
      id: 'listener', emoji: '👂', tile: 'Listener', short: 'Listener',
      name: 'Professional Listener',
      blurb: 'Rant about your boss. They nod, gasp at the right moments and never judge.',
      keywords: 'listen listener talk rant vent chat lonely boss ex',
      where: 'e.g. Café near Indiranagar metro, or a video call',
      notePh: 'e.g. I just need to complain about my manager for an hour.',
      note: 'This is not therapy. If things feel heavy, please talk to a professional (Tele-MANAS helpline: 14416).',
    },
    {
      id: 'buddy', emoji: '🏋️', tile: 'Gym buddy', short: 'Buddy',
      name: 'Gym & Walk Buddy',
      blurb: 'Someone who shows up at 6 AM so you can\'t bail.',
      keywords: 'gym walk run jog workout fitness buddy partner badminton morning',
      where: 'e.g. Lodhi Garden, main gate',
      notePh: "e.g. Please don't accept any excuses from me.",
    },
    {
      id: 'photo', emoji: '📸', tile: 'Insta photographer', short: 'Photos',
      name: 'Insta Photographer Friend',
      blurb: 'Takes 200 shots until you get The One. Knows your good angles.',
      keywords: 'photo photographer instagram insta pictures reels shoot camera',
      where: 'e.g. Bandra Bandstand',
      notePh: 'e.g. Golden-hour pics for my birthday post.',
    },
    {
      id: 'call', emoji: '☎️', tile: 'Hold the line', short: 'Hold line',
      name: 'Hold-the-Line Caller',
      blurb: 'Sits on hold with helplines and hands you the call when a human answers.',
      keywords: 'call phone helpline customer care hold support bank telecom airline ivr',
      where: 'e.g. Airline helpline — refund',
      notePh: 'e.g. Refund for a cancelled flight. Booking ref is with me.',
      note: 'StandIns never ask for OTPs, PINs or passwords. If anyone does, report them.',
    },
    {
      id: 'movie', emoji: '🍿', tile: 'Movie buddy', short: 'Movie buddy',
      name: 'Movie & Food Buddy',
      blurb: 'Never watch a film or try a new restaurant alone again.',
      keywords: 'movie film cinema food restaurant dinner lunch company friend',
      where: 'e.g. PVR Phoenix, 7:30 PM show',
      notePh: 'e.g. 3-hour film, I will buy the popcorn.',
    },
  ];

  const HELPERS = [
    {
      id: 'ramesh', name: 'Ramesh Yadav', nick: 'Queue King', emoji: '👨🏽‍🦱', color: '#FFE3D3',
      city: 'Mumbai', cats: ['queue', 'wait'], rate: 149, rating: 4.9, reviews: 318, jobs: 412, reply: '~5 min',
      langs: ['Hindi', 'Marathi'], tags: ['Brings own stool', 'Never leaves the spot', 'Early riser'], verified: true,
      bio: "Once stood 11 hours for a phone launch and didn't sit down once. Passport office, ration office, darshan queue, concert box office: give me the token and go live your life.",
      hello: 'Namaste! Folding stool and chai flask are packed. Which queue are we conquering?',
      reviewsList: [
        { by: 'Neha, Andheri', stars: 5, text: 'Held my spot at the passport office from 6 AM. I walked in at 11 and was next in line. Legend.' },
        { by: 'Sameer', stars: 5, text: 'Sent me a photo of the queue every hour. Very professional.' },
      ],
    },
    {
      id: 'priya', name: 'Priya Sharma', emoji: '👩🏻', color: '#E4DBFF',
      city: 'Delhi', cats: ['partner', 'movie'], rate: 599, rating: 4.8, reviews: 204, jobs: 230, reply: '~15 min',
      langs: ['Hindi', 'English', 'Punjabi'], tags: ['Aunty-approved', 'Dances on cue', 'Platonic only'], verified: true,
      bio: "I've been to 38 weddings as someone's 'friend from college'. Your relatives will stop asking 'koi mili?' for at least a year. Strictly platonic, very convincing.",
      hello: "Hi! Tell me the dress code and the names of the nosiest relatives. I'll handle the rest 😄",
      reviewsList: [
        { by: 'Karan, Gurgaon', stars: 5, text: 'My mom asked about her for three months after the wedding.' },
        { by: 'Aditya', stars: 4, text: "Danced better than me at my own cousin's sangeet. Slightly embarrassing." },
      ],
    },
    {
      id: 'vikram', name: 'Vikram Malhotra', nick: 'Vikram Uncle', short: 'Vikram Uncle', emoji: '👨🏻‍🦳', color: '#D7F2E3',
      city: 'Bengaluru', cats: ['parent', 'listener'], rate: 449, rating: 4.9, reviews: 156, jobs: 171, reply: '~30 min',
      langs: ['English', 'Hindi', 'Kannada'], tags: ['Formal shirt', 'Asks the right questions', 'Takes notes'], verified: true,
      bio: 'Retired bank manager, father of three. Busy parents send me to PTMs and society meetings with their signed OK. I take notes, ask the right questions and send you a full report.',
      hello: "Good evening. Please share the class teacher's name, recent marks and your signed note for the school. I'll prepare my questions.",
      reviewsList: [
        { by: 'Rashmi (mom of 2)', stars: 5, text: "I was stuck abroad for work. He sent me a 2-page summary of the PTM. Better than I'd have done." },
        { by: 'Sanjay', stars: 5, text: 'Asked about the science project before the teacher could bring it up. Respect.' },
      ],
    },
    {
      id: 'sunita', name: 'Sunita Kulkarni', nick: 'Sunita Aunty', short: 'Sunita Aunty', emoji: '👩🏽‍🦳', color: '#FFE9A8',
      city: 'Pune', cats: ['parent', 'listener', 'bargain'], rate: 399, rating: 4.8, reviews: 129, jobs: 140, reply: '~20 min',
      langs: ['Marathi', 'Hindi', 'English'], tags: ['Ex-teacher', 'Calm & firm', 'Great listener'], verified: true,
      bio: "Taught for 22 years, so I know what teachers want to hear and what they're not saying. Also happy to sit and listen while you rant over chai.",
      hello: "Namaskar beta! Tell me what's on your mind. Chai is optional, honesty is not 🙂",
      reviewsList: [
        { by: 'Mihir', stars: 5, text: 'She spotted that my son was copying homework from the class topper. Within 10 minutes.' },
        { by: 'Pooja', stars: 4, text: 'Bargained 40% off at Laxmi Road without raising her voice once.' },
      ],
    },
    {
      id: 'hypegang', name: 'Rahul & The Hype Gang', short: 'the Hype Gang', emoji: '📣', color: '#FFD6E7',
      city: 'Delhi', cats: ['hype', 'baraati'], rate: 199, rating: 4.9, reviews: 88, jobs: 96, reply: '~10 min',
      langs: ['Hindi', 'English'], tags: ['Group of 5', 'Posters included', 'Very loud'], verified: true,
      bio: "Price is per person, per hour. Birthday? College fest? Gully cricket final? First stand-up gig? We bring posters, whistles and lungs of steel.",
      hello: 'YOOO! 🔥 Who are we cheering for and how loud is too loud?',
      reviewsList: [
        { by: 'Ishaan', stars: 5, text: 'The other team thought I was famous. I scored 4 runs.' },
        { by: 'Tanya', stars: 5, text: 'Booked them for my first open mic. The real audience started clapping too.' },
      ],
    },
    {
      id: 'arjun', name: 'Arjun Mehta', emoji: '👨🏽', color: '#D6ECFF',
      city: 'Mumbai', cats: ['partner', 'movie', 'buddy'], rate: 549, rating: 4.7, reviews: 143, jobs: 160, reply: '~10 min',
      langs: ['English', 'Hindi', 'Gujarati'], tags: ['Talks cricket with dads', 'Great at small talk', 'Platonic only'], verified: true,
      bio: "The perfect plus-one for weddings and office parties. I'll talk cricket with your dad and skincare with your cousins, and leave before dessert if you want. Strictly platonic.",
      hello: "Hey! What's the event, what's our 'how we met' story, and how long should I stay?",
      reviewsList: [
        { by: 'Simran', stars: 5, text: 'My dad now calls him "that sensible boy". He has never said that about anyone.' },
        { by: 'Ritu', stars: 4, text: 'Great at the office party. Knew more about my team than I did by the end.' },
      ],
    },
    {
      id: 'meena', name: 'Meena Arora', emoji: '👩🏽', color: '#FBD9C5',
      city: 'Delhi', cats: ['bargain'], rate: 249, rating: 4.9, reviews: 301, jobs: 330, reply: '~5 min',
      langs: ['Hindi', 'Punjabi'], tags: ['Sarojini veteran', 'Walk-away expert', 'Never pays MRP'], verified: true,
      bio: "Got a ₹2,000 kurta for ₹350 once. The shopkeeper thanked me. Markets, car dealers, furniture shops, wedding vendors: I don't pay MRP and neither will you.",
      hello: "Hello ji! Which market, and what's your budget? Don't tell the shopkeeper anything, let me talk.",
      reviewsList: [
        { by: 'Ankit', stars: 5, text: 'Saved ₹38,000 on our wedding caterer. Her fee was the best money I spent.' },
        { by: 'Devika', stars: 5, text: 'The shopkeeper offered HER a job.' },
      ],
    },
    {
      id: 'kabir', name: 'Kabir Rao', emoji: '🧔🏽', color: '#E9F5C9',
      city: 'Bengaluru', cats: ['listener', 'movie'], rate: 199, rating: 4.8, reviews: 176, jobs: 190, reply: '~15 min',
      langs: ['English', 'Hindi', 'Telugu'], tags: ['Ex-bartender', 'Never judges', 'Advice only if asked'], verified: true,
      bio: "Ex call-centre, ex-bartender. I've heard it all. Your boss, your ex, your landlord: bring it. I nod, I gasp at the right moments, and I give advice only if you ask.",
      hello: "Hey 🙂 I'm all ears. Start with the part that annoyed you the most.",
      reviewsList: [
        { by: 'Aarti', stars: 5, text: 'Talked about my manager for 90 minutes. Felt 10 kg lighter.' },
        { by: 'Vivek', stars: 5, text: 'He remembered my coworkers by name the second time. Elite listener.' },
      ],
    },
    {
      id: 'faizan', name: 'Faizan Qureshi', nick: 'Fitness Faizan', emoji: '🏃🏽‍♂️', color: '#D7F2E3',
      city: 'Hyderabad', cats: ['buddy'], rate: 149, rating: 4.9, reviews: 97, jobs: 120, reply: '~5 min',
      langs: ['Hindi', 'Urdu', 'Telugu', 'English'], tags: ['5:45 AM sharp', "Won't let you skip", 'Free motivation'], verified: true,
      bio: 'I ring your bell at 5:45 AM. You will come for the walk. Gym buddy, running partner, badminton opponent: I show up so you can\'t bail.',
      hello: "Assalamualaikum! What time do we start? And no, 'tomorrow' is not a time 😄",
      reviewsList: [
        { by: 'Harsh', stars: 5, text: 'Three weeks, zero skipped mornings. My doctor is confused.' },
        { by: 'Nisha', stars: 5, text: 'He stood outside my door doing jumping jacks until I came out.' },
      ],
    },
    {
      id: 'ananya', name: 'Ananya Iyer', emoji: '👩🏻‍🦱', color: '#FFD6E7',
      city: 'Mumbai', cats: ['photo', 'hype'], rate: 349, rating: 4.8, reviews: 210, jobs: 245, reply: '~20 min',
      langs: ['English', 'Tamil', 'Hindi'], tags: ['Knows your angles', 'Golden-hour spots', 'Edits included'], verified: true,
      bio: "The friend who takes 200 shots until you get The One. I know every golden-hour spot in Bandra, and I'll hype you up between shots.",
      hello: 'Hiii! Share a few pics you love so I know your vibe ✨',
      reviewsList: [
        { by: 'Zoya', stars: 5, text: 'My birthday post got more likes than my engagement post. Sorry, Rohit.' },
        { by: 'Kunal', stars: 4, text: 'Made me jump 40 times for one photo. Worth it.' },
      ],
    },
    {
      id: 'bablu', name: 'Bablu Das', emoji: '👨🏾', color: '#FFE9A8',
      city: 'Kolkata', cats: ['queue', 'wait', 'call'], rate: 129, rating: 4.7, reviews: 264, jobs: 300, reply: '~5 min',
      langs: ['Bengali', 'Hindi'], tags: ['Infinite patience', 'Never asks for OTPs', 'Sends updates'], verified: true,
      bio: "Plumber said 'between 10 and 6'? I'll wait at your home. Bank put you on hold? I'll sit through the music and hand you the phone when a human picks up. Waiting is my cardio.",
      hello: "Nomoskar! Tell me what we're waiting for. I've brought a book and a power bank.",
      reviewsList: [
        { by: 'Sourav', stars: 5, text: 'Waited 7 hours for the AC guy and even made sure he cleaned up.' },
        { by: 'Rimi', stars: 4, text: 'Got through to my telecom company in 40 minutes. I had given up after 2 days.' },
      ],
    },
    {
      id: 'naach', name: 'Naach Ninjas', short: 'Naach Ninjas', emoji: '💃', color: '#E4DBFF',
      city: 'Jaipur', cats: ['baraati', 'hype'], rate: 299, rating: 4.9, reviews: 64, jobs: 70, reply: '~1 hr',
      langs: ['Hindi', 'Rajasthani'], tags: ['Troupe of 8', 'Own speaker', 'Nagin dance certified'], verified: true,
      bio: "Price is per dancer, per hour. Your side of the baraat looking thin? We arrive in matching kurtas and don't stop until the DJ does.",
      hello: 'Ram Ram sa! 💃 Date, venue, and how many dancers do you need?',
      reviewsList: [
        { by: 'Manish', stars: 5, text: "The bride's side thought we had 200 cousins. We have 12." },
        { by: 'Pallavi', stars: 5, text: 'They got my 80-year-old nani dancing. Unbelievable energy.' },
      ],
    },
    {
      id: 'rohan', name: 'Rohan Joshi', emoji: '👨🏻', color: '#D6ECFF',
      city: 'Pune', cats: ['movie', 'buddy'], rate: 249, rating: 4.6, reviews: 82, jobs: 95, reply: '~15 min',
      langs: ['Marathi', 'Hindi', 'English'], tags: ['No spoilers', 'Shares popcorn', 'Food explorer'], verified: false,
      bio: "Want to see the 3-hour film nobody else will watch? Try the new biryani place across town? I'm in, I'll be on time, and I won't spoil the ending.",
      hello: "Hey! Movie or food? If it's a movie, I'm against front-row seats. Everything else is negotiable 🍿",
      reviewsList: [
        { by: 'Shreya', stars: 5, text: 'Finally watched the 4-hour director’s cut. He stayed awake. Hero.' },
        { by: 'Nikhil', stars: 4, text: 'Knows every misal place in Pune. Ate too much.' },
      ],
    },
    {
      id: 'kavya', name: 'Kavya Reddy', emoji: '👩🏽', color: '#FFE3D3',
      city: 'Hyderabad', cats: ['partner', 'photo'], rate: 649, rating: 4.9, reviews: 118, jobs: 126, reply: '~30 min',
      langs: ['Telugu', 'English', 'Hindi'], tags: ['Office-party pro', 'Great at small talk', 'Platonic only'], verified: true,
      bio: "Professional plus-one. Office party, college reunion, a wedding where you don't know anyone: I bring confidence, small talk and a great saree. Strictly platonic.",
      hello: "Hi! What's the event, and is there anyone you'd like me to keep you away from? 😄",
      reviewsList: [
        { by: 'Pranav', stars: 5, text: 'Walked into my college reunion like a celebrity. Everyone wanted to know her.' },
        { by: 'Sid', stars: 5, text: 'Rescued me from my uncle\'s crypto lecture. Twice.' },
      ],
    },
    {
      id: 'guptaji', name: 'Gupta Ji', short: 'Gupta Ji', emoji: '👴🏽', color: '#E9F5C9',
      city: 'Lucknow', cats: ['call', 'bargain', 'queue'], rate: 99, rating: 4.8, reviews: 390, jobs: 520, reply: '~5 min',
      langs: ['Hindi', 'Urdu'], tags: ['IVR master', 'Never asks for OTPs', 'Polite but firm'], verified: true,
      bio: "I've beaten every 'press 1 for…' menu ever made. I sit on hold, reach a real person, and hand the call to you. I never ask for your OTP, PIN or password, and neither should anyone.",
      hello: 'Adaab! Which helpline are we fighting today? Keep your phone nearby. I will call you once a human answers.',
      reviewsList: [
        { by: 'Faraz', stars: 5, text: 'Two weeks of trying to cancel a subscription. He did it in one afternoon.' },
        { by: 'Shalini', stars: 5, text: 'So polite on the phone that the agent upgraded my plan for free.' },
      ],
    },
    {
      id: 'lakshmi', name: 'Lakshmi Amma', short: 'Lakshmi Amma', emoji: '👵🏽', color: '#FBD9C5',
      city: 'Chennai', cats: ['parent', 'listener', 'wait'], rate: 349, rating: 4.9, reviews: 101, jobs: 115, reply: '~1 hr',
      langs: ['Tamil', 'English'], tags: ['Grandma energy', 'Brings snacks', 'Infinite patience'], verified: true,
      bio: 'Grandmother of five. I go to PTMs and school events for busy families (with your signed note), wait at home for repair people, and listen to anyone who needs it.',
      hello: 'Vanakkam kanna! Tell me what you need. Have you eaten?',
      reviewsList: [
        { by: 'Arun', stars: 5, text: 'The class teacher now asks when Amma is coming again.' },
        { by: 'Divya', stars: 5, text: 'Waited for the carpenter AND left murukku for us. 10/10.' },
      ],
    },
  ];

  return { CITIES, AVATARS, CATEGORIES, HELPERS };
})();
