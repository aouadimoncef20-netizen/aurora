export const commentsData = {
  1: [
    { id: 'c1', author: 'Sarah Chen', avatar: 'SC', text: 'This is exactly what I needed! Been looking for a comprehensive full-stack tutorial. The way you explain the backend architecture is crystal clear.', time: '2 hours ago', likes: 342, replies: [
      { id: 'r1', author: 'CodeMaster Pro', avatar: 'CM', text: 'Glad you found it helpful Sarah! More content coming next week 🚀', time: '1 hour ago', likes: 89, isChannel: true },
      { id: 'r2', author: 'Alex Rivera', avatar: 'AR', text: 'Agreed, the MongoDB section was particularly well explained.', time: '45 min ago', likes: 23 },
    ]},
    { id: 'c2', author: 'Marcus Webb', avatar: 'MW', text: 'Can you do a follow-up on deployment? Would love to see how to ship this to production.', time: '5 hours ago', likes: 156, replies: []},
    { id: 'c3', author: 'Priya Patel', avatar: 'PP', text: 'I built my first full stack app following this! Thank you so much 🙏', time: '1 day ago', likes: 89, replies: []},
    { id: 'c4', author: 'James Wilson', avatar: 'JW', text: 'The part about authentication at 32:15 is gold. I\'ve been implementing JWT wrong this whole time.', time: '2 days ago', likes: 67, replies: [
      { id: 'r3', author: 'CodeMaster Pro', avatar: 'CM', text: 'JWT edge cases are tricky! I\'ll make a dedicated video on security best practices.', time: '1 day ago', likes: 45, isChannel: true },
    ]},
    { id: 'c5', author: 'Lena Fischer', avatar: 'LF', text: 'As someone with 2 years of experience, I still learned new patterns here. Great production tips.', time: '3 days ago', likes: 45, replies: []},
  ],
  2: [
    { id: 'c6', author: 'David Kim', avatar: 'DK', text: 'Number 7 literally saved me hours of work every week. These AI tools are getting scary good.', time: '1 hour ago', likes: 234, replies: [
      { id: 'r4', author: 'TechReview Daily', avatar: 'TR', text: 'Right?! The pace of innovation is insane right now.', time: '30 min ago', likes: 56, isChannel: true },
    ]},
    { id: 'c7', author: 'Emma Torres', avatar: 'ET', text: 'I use 4 of these daily now. Game changers.', time: '6 hours ago', likes: 98, replies: []},
  ],
  3: [
    { id: 'c8', author: 'NightOwl Dev', avatar: 'ND', text: 'This has been my coding playlist for the past week. Absolute vibes 🎧', time: '4 hours ago', likes: 512, replies: []},
    { id: 'c9', author: 'Sophie Martin', avatar: 'SM', text: 'Finally found a lo-fi mix without annoying ads in the middle. Thank you!', time: '12 hours ago', likes: 178, replies: [
      { id: 'r5', author: 'LoFi Paradise', avatar: 'LP', text: 'We keep it pure vibes only 🌙✨', time: '8 hours ago', likes: 89, isChannel: true },
    ]},
  ],
  9: [
    { id: 'c10', author: 'Ryan O\'Brien', avatar: 'RO', text: 'WHAT A MATCH! The ending had me on the edge of my seat!', time: '30 min ago', likes: 892, replies: [
      { id: 'r6', author: 'SportsCentral', avatar: 'SC', text: 'Unbelievable finish! Thanks for watching 🔥', time: '15 min ago', likes: 112, isChannel: true },
    ]},
    { id: 'c11', author: 'Aisha Mohammed', avatar: 'AM', text: 'Best match of the tournament so far. The comeback was incredible.', time: '2 hours ago', likes: 445, replies: []},
    { id: 'c12', author: 'Carlos Gomez', avatar: 'CG', text: 'That last minute goal will be replayed for years!', time: '3 hours ago', likes: 334, replies: []},
  ],
};

export const defaultComments = [
  { id: 'dc1', author: 'Jordan Lee', avatar: 'JL', text: 'Great content! Keep it up 💯', time: '1 hour ago', likes: 45, replies: []},
  { id: 'dc2', author: 'Nina Petrova', avatar: 'NP', text: 'Underrated channel. The quality of production here is top notch.', time: '3 hours ago', likes: 78, replies: []},
  { id: 'dc3', author: 'Tom Harrison', avatar: 'TH', text: 'First time watching. Subscribed immediately!', time: '5 hours ago', likes: 23, replies: []},
  { id: 'dc4', author: 'Yuki Tanaka', avatar: 'YT', text: 'I appreciate how much effort went into this. The editing is superb.', time: '8 hours ago', likes: 56, replies: []},
  { id: 'dc5', author: 'Omar Hassan', avatar: 'OH', text: 'Can we appreciate the thumbnail design? So clean 👌', time: '1 day ago', likes: 34, replies: []},
];
