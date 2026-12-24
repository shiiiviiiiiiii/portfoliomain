/* ------------------------------------------------------------------
   EVERYTHING YOU NEED TO CHANGE LIVES IN THIS FILE.
   Pictures and videos go in  work/  and are written as "work/name.jpg".
   When you replace a picture, give the new file a new name: browsers keep old copies.
------------------------------------------------------------------- */
const CONTENT = {
  name: "Shivam Kumar",
  role: "Software developer",
  place: "Hyderabad, India",
  timeZone: "Asia/Kolkata",
  zone: "IST",
  email: "shivam.connect@icloud.com",
  phone: "+91 85215 28744",   // shown on the Contact page. Leave it "" to hide it.
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/shiviiii/" },
    { name: "GitHub", url: "https://github.com/shiiiviiiiiiii/" },
    { name: "Instagram", url: "https://www.instagram.com/shiiviiiiiiiii/" },
  ],

  // The Approach page. Each line flies in as you scroll, then the letters form the portrait.
  approach: {
    hint: "Keep scrolling",
    portrait: "work/me-blazer.jpg",
    portraitLight: "work/me-blazer-light.jpg",   // the same, on white, for when the lights are on
    crop: [0.12, 0, 0.76],   // the part of the portrait to use: left, top and width, each from 0 to 1
    lines: [
      "I’m Shivam, a software developer.",
      "I build web products end to end,",
      "then check the numbers to see if they worked.",
      "Now: Associate Software Engineer at Cloud41.",
      "Before: sales at Unlox, 3,000+ students reached.",
      "Finance head for a ₹1 crore college festival.",
      "React, TypeScript, Node.js, PostgreSQL.",
      "SQL, Python and Power BI for the numbers.",
      "Figma for the screens. Video and posters too.",
      "BE, Electronics and Communication, Thapar.",
    ],
  },

  // The letter on the Contact page. The two lists are the choices a visitor can click through.
  letter: {
    topics: ["a developer role", "a product role", "an analyst role", "a new website", "something else"],
    times: ["as soon as possible", "this month", "in the next few months", "whenever suits you"],
  },

  // `slug` is the project's address: #work/roomie.  `images` fill its gallery, and the first one is on the reel (all 16:10).
  // `clip` plays on the reel when the project is in front.  `films` adds players to the project's information,
  // and a film whose `poster` is one of the `images` also plays when that picture is clicked.
  // `tags` sit at the corners of the frame (up to four).
  work: [
    { slug: "roomie", title: "Roomie", kind: "Full-stack product", date: "2026", tags: ["Development", "UX design", "Full stack"],
      images: ["work/roomie-1.jpg", "work/roomie-2.jpg", "work/roomie-3.jpg", "work/roomie-4.jpg"],
      line: "A live, broker-free marketplace for rooms and flatmates in five Indian cities, with map search, chat and visit booking.",
      about: ["Every read and write goes through one Express API with validation and rate limits, so permissions are checked in a single place.",
        "The map shows a 600 m circle instead of an exact address. Lint, tests and security scans run on every push."],
      role: "Full-stack developer", stack: "React, Node.js, Express, Firebase, Leaflet",
      links: [{ text: "Launch website", url: "https://findyourroomie.netlify.app/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/roomie" }] },
    { slug: "cloud41", title: "Cloud41", kind: "Company website", date: "2026", tags: ["Development", "UX design", "React"],
      images: ["work/cloud41-1.jpg", "work/cloud41-2.jpg", "work/cloud41-3.jpg", "work/cloud41-4.jpg", "work/cloud41-5.jpg", "work/cloud41-6.jpg"],
      line: "The website for Cloud41 Technologies, a software consultancy in Hyderabad, along with the enquiry system behind it.",
      about: ["I turned 15 page designs into reusable, responsive components. It scores 90+ on desktop for Lighthouse performance.",
        "Behind it is an enquiry API and admin portal with rate limits, covered by 11 automated tests. In progress."],
      role: "Associate Software Engineer", stack: "React, TypeScript, Tailwind CSS, Bun, PostgreSQL" },
    { slug: "growth-analytics", title: "Growth Analytics", kind: "Product analytics", date: "2026", tags: ["Analytics", "Product", "SQL", "Power BI"],
      images: ["work/growth-2.jpg", "work/growth-1.jpg", "work/growth-3.jpg", "work/growth-4.jpg", "work/growth-5.jpg"],
      line: "A case study on where a subscription app loses its users, and what to fix first. The app is fictional and its data is simulated.",
      about: ["I found a 19-point onboarding gap on Android and recommended fixing it first.",
        "The A/B test came out at p = 0.051. I didn’t call it a win: I worked out the sample it needed and recommended a larger rerun."],
      role: "Product analyst", stack: "SQL, Python, Power BI, DAX",
      links: [{ text: "Open the dashboard", url: "https://shiiiviiiiiiii.github.io/product-growth-analytics/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/product-growth-analytics" }] },
    { slug: "portfolio", title: "This portfolio", kind: "Website", date: "2026", tags: ["Development", "WebGL", "Motion"],
      images: ["work/site-1.jpg", "work/site-6.jpg", "work/site-3.jpg", "work/site-4.jpg"],
      line: "The site you’re on, built by hand with no framework, no libraries and no build step.",
      about: ["The reel, the galleries and the tunnel of letters are drawn in WebGL, written from scratch.",
        "Browser tests, security scans and a check of the live site run on every push."],
      role: "Developer", stack: "HTML, CSS, JavaScript, WebGL",
      links: [{ text: "View the code", url: "https://github.com/shiiiviiiiiiii/portfoliomain" }] },
    { slug: "campus-uncovered", title: "Campus Uncovered", kind: "Interview series", date: "Thapar", tags: ["Video editing", "Interviews"],
      images: ["work/campus-logo.jpg", "work/campus-aunty.jpg", "work/campus-patiala.jpg", "work/campus-mantu.jpg", "work/campus-canteen.jpg", "work/campus-aahar.jpg", "work/campus-amul.jpg", "work/campus-uncovered.jpg"],
      line: "Interviews with the people who keep our campus running, from canteen owners to the dean’s office. Made by a team of three.",
      about: ["I made it with Apaar and Hritish. We share the stories on Instagram, with more than 2,100 followers."],
      role: "Video editor", films: [
        { title: "G Block wali Aunty", video: "work/campus-aunty.mp4", poster: "work/campus-aunty.jpg" },
        { title: "Patiala Shahi, G Block", video: "work/campus-patiala.mp4", poster: "work/campus-patiala.jpg" },
        { title: "Mantu Cheese Omelette", video: "work/campus-mantu.mp4", poster: "work/campus-mantu.jpg" },
        { title: "Tslas Canteen, Old Aahar", video: "work/campus-canteen.mp4", poster: "work/campus-canteen.jpg" },
        { title: "Aahar Health Point", video: "work/campus-aahar.mp4", poster: "work/campus-aahar.jpg" },
        { title: "Amul vale Uncle", video: "work/campus-amul.mp4", poster: "work/campus-amul.jpg" },
        { title: "Dr. Ashish Purohit, ADoSA", video: "work/campus-uncovered.mp4", poster: "work/campus-uncovered.jpg" },
      ],
      links: [{ text: "See it on Instagram", url: "https://www.instagram.com/campus_uncovered/" }] },
    { slug: "film", title: "Film", kind: "Personal edits", date: "Thapar", tags: ["Video editing", "Motion"], clip: "work/reel.mp4",
      images: ["work/film-1.jpg", "work/edit-graduation.jpg", "work/edit-fin.jpg", "work/edit-college.jpg", "work/edit-love.jpg"],
      line: "Five personal edits, cut from college footage and photographs.",
      about: ["“Graduation” turns convocation footage into cut-outs with hand-drawn lines and paper textures. “Fin.” and “College days” are cut from college clips. “Friends, stacked” and “All the love” are made from photos."],
      role: "Editor", films: [
        { title: "Friends, stacked", video: "work/reel.mp4", poster: "work/film-1.jpg" },
        { title: "Graduation", video: "work/edit-graduation.mp4", poster: "work/edit-graduation.jpg" },
        { title: "Fin.", video: "work/edit-fin.mp4", poster: "work/edit-fin.jpg" },
        { title: "College days", video: "work/edit-college.mp4", poster: "work/edit-college.jpg" },
        { title: "All the love", video: "work/edit-love.mp4", poster: "work/edit-love.jpg" },
      ] },
    { slug: "graphic-design", title: "Graphic design", kind: "College festivals", date: "Thapar", tags: ["Graphic design", "Print", "Illustration"],
      images: ["work/design-6.jpg", "work/design-1.jpg", "work/design-2.jpg", "work/design-3.jpg", "work/design-4.jpg", "work/design-5.jpg", "work/design-7.jpg", "work/design-8.jpg"],
      line: "Posters, invitations, merchandise and maps for college festivals at Thapar.",
      about: ["Work for Frosh, Saturnalia and Darpan: orientation posters, an illustrated road map, a campus map, T-shirts, invites and ID cards."],
      role: "Designer" },
  ],
};
