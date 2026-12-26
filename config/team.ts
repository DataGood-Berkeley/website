// People on the /team page. Update this file each semester.

export type Member = {
  /** Also names the photo: public/team/<id>.webp, square. */
  id: string;
  name: string;
  role: string;
  /** Year and majors. */
  line: string;
  bio: string;
  linkedin: string;
  /** Coffee chat booking link. */
  chat: string;
  /** Zooms the photo in slightly, to crop out uneven edges. */
  tightPhoto?: boolean;
};

export type TeamGroup = { name: string; members: Member[] };

export const TEAM: TeamGroup[] = [
  {
    name: "Executives",
    members: [
      {
        id: "juna-park",
        name: "Juna Park",
        role: "Co-President",
        line: "Senior · Data Science",
        bio: "Hi! I’m Juna, a 4th-year Data Science major currently in my 6th semester with DataGood. You can usually find me at Bay Street watching a movie, eating malatang at Zhangliang, keeping up with college football (GO BEARS!), or shopping in Walnut Creek.",
        linkedin: "https://www.linkedin.com/in/juna-park/",
        chat: "https://calendly.com/junapark/datagood-coffee-chat-juna-park?month=2026-08",
      },
      {
        id: "christine-xu",
        name: "Christine Xu",
        role: "Co-President",
        line: "Senior · Data Science, Economics",
        bio: "hello! im christine, a ds + econ 4th yr. i recently started crocheting, making bracelets, pickleballing, and laxing literally anywhere (not rly new). passionate about eating and watching whatever sport is on tv. if anyone has show recs pls let me know ive been searching… excited for this sem — lets all have some fun !!",
        linkedin: "https://www.linkedin.com/in/christine-xu-bba3a2255/",
        chat: "https://calendly.com/christinexu05-berkeley/30min",
      },
      {
        id: "esther-yang",
        name: "Esther Yang",
        role: "External Vice President",
        line: "Senior · Data Science, Economics",
        bio: "hello, my name is esther and i'm a senior studying data science and economics. my professional interests include data analytics and product management, but outside of work, i love watching movies and going to the city!",
        linkedin: "https://www.linkedin.com/in/dh-estheryang/",
        chat: "https://calendly.com/daheeyang/coffee-chat",
      },
      {
        id: "katherine-ge",
        name: "Katherine Ge",
        role: "Internal Vice President",
        line: "Junior · Data Science, Statistics",
        bio: "Hi! I'm Katherine, a junior studying Stats and Data science and the current IVP of DataGood. I love arts and crafts, snowboarding, music, fashion, movies, matcha, cats, and traveling.",
        linkedin: "https://www.linkedin.com/in/katherinexge/",
        chat: "https://calendly.com/katherine_ge-berkeley/datagoodcoffeechats",
      },
      {
        id: "anderson-mao",
        name: "Anderson Mao",
        role: "Co-VP of Projects",
        line: "Junior · Data Science, Computer Science",
        bio: "Hey I'm Andy! I'm a Junior studying CS+DS and I'll be a VPP for DataGood this semester. I love to lift, play volleyball, play different instruments, and to talk about random topics. I love eating too :()",
        linkedin: "https://www.linkedin.com/in/andersonmao1/",
        chat: "https://calendly.com/andersonmao-berkeley/anderson-mao-coffee-chat",
      },
      {
        id: "tanushri-pinjala",
        name: "Tanushri Pinjala",
        role: "Co-VP of Projects",
        line: "Junior · Data Science",
        bio: "Hi, I'm Tanushri! I'm a junior studying Data Science with an emphasis in Business Analytics, and I'm from the bay area. The areas of social good I'm passionate about include education, environmental sustainability, humanitarian aid, and financial literacy. In my free time, I love to read, build lego botanicals sets, binge-watch TV shows, and try new sweet treats!",
        linkedin: "https://www.linkedin.com/in/tanushri-pinjala/",
        chat: "https://calendly.com/tanushri_pinjala-berkeley/datagood-berkeley-coffee-chat-tanushri",
      },
      {
        id: "kennard-hou",
        name: "Kennard Hou",
        role: "VP of Professional Development",
        line: "Senior · Data Science, Statistics",
        bio: "hi, i'm ken. i'm a senior studying data sci + stats, originally from Richland, WA but now living in the chicago burbs. I like a lot of things; pickleball, badminton, ping pong, poker, chess, board games, stonks & options, sitcoms, movies, eating, and i like trying new things. if u want to do something just ask, don't be shy, i will probably say yes or make up some excuse to say no",
        linkedin: "https://www.linkedin.com/in/kennardhou/",
        chat: "https://calendly.com/kennard-berkeley/datagood-coffee-chat",
      },
      {
        id: "mahika-bhan",
        name: "Mahika Bhan",
        role: "Co-VP of Social",
        line: "Sophomore · MCB, Data Science",
        bio: "Hey Everyone! I’m Mahi, a sophomore studying MCB and Data Science, originally from Portland, Oregon. I’m very passionate about beverages, and in my free time I love swimming/paddleboarding, singing with my a cappella group, cooking, playing volleyball, and taking digi flicks / creating vlogs. Please coffee chat me:) I'm more than willing to give advice or talk about anything!",
        linkedin: "https://www.linkedin.com/in/mahikabhan1",
        chat: "https://calendly.com/mbhan-berkeley/30min",
      },
      {
        id: "cooper-owen",
        name: "Cooper Owen",
        role: "Co-VP of Social",
        line: "Senior · Data Science, Economics",
        bio: "Hi guys I'm Cooper, a senior from Southern California. This will be my 5th semester in DG, and I'm super excited to make it an awesome and memorable one as VP of Social. My social good interests are primarily in education and public policy causes, as well as throwing the most lit socials. Outside of school and DG, I'm super into movies, tv shows, Noah Kahan, and finding great food spots around the Bay. Feel free to coffee chat with me!",
        linkedin: "https://www.linkedin.com/in/cooper-owen-a8a24a28b/",
        chat: "https://calendly.com/coopernowen-berkeley/datagood",
      },
      {
        id: "ashley-xiao",
        name: "Ashley Xiao",
        role: "VP of Finance",
        line: "Junior · Data Science, Economics",
        bio: "Hi, I'm Ashley! I'm a junior studying Economics and Data Science. I'm originally from Queens, NY, but I've lived in Scottsdale for most of my life. I LOVE a big bowl of fresh fruit, unnecessarily deep conversations, Diet Coke, and naps in the sun. My day gets exponentially better after a morning run, and I've found that writing poetry is an unpatched coping mechanism. If you’re reading this, I hope we get the chance to meet-- I’d love to hear about you!",
        linkedin: "https://www.linkedin.com/in/ashley-x-9590bb342/",
        chat: "https://calendly.com/ashley-xiao",
      },
      {
        id: "julina-vuong",
        name: "Julina Vuong",
        role: "VP of Technology",
        line: "Junior · Data Science, Economics",
        bio: "hi, i'm Julina! i'm from the bay and i love listening to music, raving, eating, sidequesting, and having fun with my friends. i'm so ready to meet all of you and make amazing memories this year!",
        linkedin: "https://www.linkedin.com/in/julinavuong/",
        chat: "https://calendly.com/julinavuong-berkeley/dgcoffeechats",
      },
      {
        id: "lawrenze-vigo",
        name: "Lawrenze Vigo",
        role: "VP of Outreach",
        line: "Junior · Data Science, Urban Studies",
        bio: "Hi I'm Lawrenze! I'm a 3rd year studying Urban Studies and DS from San Jose, CA. I love public transit, singing with my a cappella group, iced americanos, matcha, and spicy food. You might see me around if you're a BayPass fan. I'm excited to meet you all this semester!!",
        linkedin: "https://www.linkedin.com/in/lawrenzevigo/",
        chat: "https://calendly.com/lawrenze-berkeley/30min",
        tightPhoto: true,
      },
      {
        id: "paco-lau",
        name: "Paco Lau",
        role: "VP of Marketing",
        line: "Sophomore · Data Science",
        bio: "Hi! I'm Paco and a sophomore originally from Hong Kong. I'm passionate about the intersection of Data Science and Design and how data could be used for creative solutions for those in need. Beyond DataGood, I love playing tennis and collecting a bunch of small random desk decor.",
        linkedin: "https://www.linkedin.com/in/pacolau/",
        chat: "https://calendly.com/pacolau-berkeley/30min",
      },
    ],
  },
  {
    name: "Industry PMs",
    members: [
      {
        id: "adrian-nguyen",
        name: "Adrian Nguyen",
        role: "Industry PM",
        line: "Sophomore · Data Science",
        bio: "Hi, I’m Adrian! I’m currently a sophomore studying data science. I love trying new cafes (to find my next lock in spot) going to the gym/bouldering, and playing racket sports like tennis, pickleball, etc.",
        linkedin: "https://www.linkedin.com/in/adrian-nguyen124/",
        chat: "https://calendly.com/adrianln124-berkeley/30min",
      },
      {
        id: "sherry-shen",
        name: "Sherry Shen",
        role: "Industry PM",
        line: "Sophomore · Data Science, Economics",
        bio: "Hi, I'm Sherry and I'm a sophomore majoring in Data Science and Economics. I am originally from Hong Kong. I am particularly interested in promoting equity through data-driven decisions. My interests outside of DG include solving sudoku, F1, and marching band. Feel free to ask me any questions about DataGood!",
        linkedin: "https://www.linkedin.com/in/sherry-shen-zl/",
        chat: "https://calendly.com/sherryshenzl-berkeley/30min",
      },
      {
        id: "athena-chen",
        name: "Athena Chen",
        role: "Industry PM",
        line: "Junior · Data Science, Business",
        bio: "Hi, I'm Athena! I'm a junior double majoring in Business and Data Science, and I'm from the Chicagoland area. I'm passionate about youth entrepreneurship, education, nonprofits, and financial literacy. I love anything related to crochet, junk journalling, hiking, and am always doing for a warm chocolate chip cookie!",
        linkedin: "https://www.linkedin.com/in/athenafangchen/",
        chat: "https://calendly.com/athena-f-chen/30min",
      },
      {
        id: "saransh-jain",
        name: "Saransh Jain",
        role: "Industry PM",
        line: "Junior · Data Science, Economics",
        bio: "Hey! I'm Saransh, a junior from Fremont, CA studying Data Science and Economics. I'm interested in the intersections of data science with financial equity, economic policy, and social welfare. In my free time, I like to play pickleball, bike, watch football, make vegan desserts, and learn about architecture!",
        linkedin: "https://www.linkedin.com/in/saranshjain-/",
        chat: "https://calendly.com/saranshjain-berkeley/datagood-coffee-chat",
      },
      {
        id: "michael-birmingham",
        name: "Michael Birmingham",
        role: "Industry PM",
        line: "Junior · Data Science, Physics",
        bio: "Hi I'm Michael, I'm a third year studying DS & physics and I'm an industry PM this semester. Looking forward to meeting everyone!",
        linkedin: "https://www.linkedin.com/in/michael-birmingham-cal/",
        chat: "https://calendly.com/michael_birmingham-berkeley/datagood-coffee-chats",
      },
      {
        id: "justin-fu",
        name: "Justin Fu",
        role: "Industry PM",
        line: "Sophomore · Data Science",
        bio: "Hello. I'm Justin, a second-year student curious about how technology can be used to create meaningful social impact. I've joined orgs here on campus like DataGood because I want to use the skills I've learned to help those who need it the most.",
        linkedin: "https://www.linkedin.com/in/fu-justin7/",
        chat: "https://calendly.com/jfu7171-berkeley/30min",
      },
      {
        id: "vrajesh-daga",
        name: "Vrajesh Daga",
        role: "Industry PM",
        line: "Junior · Data Science, Economics",
        bio: "Hey, I'm Vrajesh! I'm a junior from Fremont studying Data Science and Econ and I'm passionate about harnessing AI/ML to make a positive impact in education. I love basketball, EDM, coffee, sudokus, TV shows (HIMYM, Ted Lasso, Breaking Bad, etc.), and food runs!",
        linkedin: "https://www.linkedin.com/in/vrajeshdaga/",
        chat: "https://calendly.com/vrajeshdaga-berkeley/30min",
      },
      {
        id: "jaylen-marshall",
        name: "Jaylen Marshall",
        role: "Industry PM",
        line: "Junior · Data Science",
        bio: "Hey, my name is Jaylen Marshall and I’m a junior studying DS. I’m from San Fernando Valley in socal. I love volleyball, watching tv, singing, and playing video games.",
        linkedin: "https://www.linkedin.com/in/jaylen-marshall-4b54a7324/",
        chat: "https://calendly.com/jaylen115-berkeley/new-meeting",
      },
    ],
  },
  {
    name: "Research PMs",
    members: [
      {
        id: "christine-ren",
        name: "Christine Ren",
        role: "Research PM",
        line: "Sophomore · Data Science, Economics",
        bio: "hi! my name is christine ren, i’m a sophomore studying economics and data science. i grew up in hong kong but left for boarding school in oxford (uk) at 14- im passionate about finance, dj-ing, and reading. feel free to reach out :p",
        linkedin: "https://www.linkedin.com/in/christinerenbe/",
        chat: "https://calendly.com/christineren-berkeley/30min",
      },
      {
        id: "mirabelle-anderson",
        name: "Mirabelle Anderson",
        role: "Research PM",
        line: "Sophomore · Data Science, Applied Math",
        bio: "Hi, I'm Mirabelle! I'm a sophomore from San Diego studying Data Science and Applied Math. I'm passionate about using data to make positive change, especially in healthcare and the environment. In my free time, I love playing soccer, flag football and pickleball, snowboarding, hiking, painting, embroidering (any crafts), and grabbing a coffee/boba.",
        linkedin: "https://www.linkedin.com/in/mirabelle-anderson/",
        chat: "https://calendly.com/mirabelle-berkeley",
      },
      {
        id: "jillian-noblejas",
        name: "Jillian Noblejas",
        role: "Research PM",
        line: "Sophomore · Cognitive Science",
        bio: "Hi, I’m Jillian! I am from the Bay Area and am majoring in Cognitive Science. I love going to concerts, watching the sunset, and grabbing a sweet treat with friends!",
        linkedin: "https://www.linkedin.com/in/jillian-rae-noblejas-301061381/",
        chat: "http://calendly.com/jillian-r4e-berkeley",
      },
      {
        id: "victor-chen",
        name: "Victor Chen",
        role: "Research PM",
        line: "Sophomore · Data Science",
        bio: "Hi, my name is Victor, and I am a sophomore studying Data Science. I am passionate about social good and helping others. In my free time, I like exploring cafes/resturants, watching movies, and sewing. I also enjoy going to concerts, exploring SF, and being in nature.",
        linkedin: "https://www.linkedin.com/in/victor-chen26/",
        chat: "https://calendly.com/vhenc-berkeley/datagood-coffee-chat",
      },
    ],
  },
];
