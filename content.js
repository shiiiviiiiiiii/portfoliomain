/* ------------------------------------------------------------------
   EVERYTHING YOU NEED TO CHANGE LIVES IN THIS FILE.
   Pictures and videos go in  work/  and are written as "work/name.jpg".
------------------------------------------------------------------- */
const CONTENT = {
  name: "Shivam Kumar",
  wordmark: "shivam.",
  roles: ["Software Developer", "UX Designer", "Creative Editor"],
  city: "Hyderabad, India",
  timeZone: "Asia/Kolkata",
  intro: "I’m a software developer based in Hyderabad. I build web products from the React front end to the API and database behind it, and I use SQL and Power BI to work out what to fix or build next.",
  email: "shivam.connect@icloud.com",
  phone: "+91 85215 28744",   // shown on the Contact page. Leave it "" to hide it.
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/shiviiii/" },
    { name: "GitHub", url: "https://github.com/shiiiviiiiiiii/" },
    { name: "Instagram", url: "https://www.instagram.com/shiiviiiiiiiii/" },
  ],

  // The clocks along the top. The first one is home, and is highlighted.
  clocks: [
    ["Hyderabad", "Asia/Kolkata"], ["Dubai", "Asia/Dubai"], ["London", "Europe/London"], ["New York", "America/New_York"],
    ["San Francisco", "America/Los_Angeles"], ["Tokyo", "Asia/Tokyo"], ["Singapore", "Asia/Singapore"],
  ],

  // `poster` has to be the first frame of the video: the opening shows it, then the video takes over.
  hero: { video: "work/blue-reel.mp4", poster: "work/blue-reel.jpg", alt: "Photos of my friends stacking up on a blue background" },

  // When you replace a photo, give the new file a new name. Browsers keep old copies of files they have seen.
  photos: {
    side: { image: "work/me-campus.jpg", alt: "Me leaning on a wall in a blazer and tie" },                                  // beside the reel
    grow: { image: "work/me-evening-wide.jpg", alt: "Me smiling outdoors on convocation night" },                            // grows as you scroll
    cutout: { image: "work/me-gown.webp", alt: "Me in my convocation gown, holding my degree and flowers" },                 // beside the works slider
    disc: { image: "work/me-flowers.webp", alt: "Me in my convocation gown, holding a folder and flowers" },                 // in front of the spinning disc
    about: { image: "work/me-evening.jpg", alt: "Me smiling outdoors on convocation night" },
    me: { image: "work/me-campus.jpg", alt: "Me leaning on a wall in a blazer and tie", caption: "Shivam Kumar" },
    strip: [
      { image: "work/festival-night.jpg", alt: "Me with friends at a college festival at night" },
      { image: "work/me-evening.jpg", alt: "Me on convocation night" },
      { image: "work/group-hug.jpg", alt: "Me with two friends on campus" },
      { image: "work/me-convocation.jpg", alt: "Me at my convocation" },
      { image: "work/hills.jpg", alt: "Me with two friends in the hills" },
      { image: "work/me-campus.jpg", alt: "Me in a blazer and tie" },
    ],
  },

  about: {
    // This line fills in word by word as you scroll.
    statement: "I build web products end to end, then check the numbers to see if they worked.",
    numbers: [
      { number: "90+", label: "Lighthouse performance on desktop, Cloud41" },
      { number: "3,000+", label: "prospective students reached at Unlox" },
      { number: "20,000+", label: "students onboarded at Frosh" },
      { number: "20%", label: "cut from a ₹15 lakh festival budget" },
    ],
    profile: [
      "I’m an Associate Software Engineer at Cloud41 Technologies, where I turned 15 page designs into the company’s website. In my own time I built Roomie, a live flatmate marketplace for five Indian cities.",
      "Before that I ran budgets for college festivals and talked to thousands of prospective students in a sales role. So I tend to ask who a feature is for, and how we’ll know it worked, before I start building it.",
    ],
    stack: [
      { label: "Front end", text: "React, TypeScript, JavaScript, Tailwind CSS, Vite, Leaflet" },
      { label: "Back end", text: "Node.js, Express, Bun, REST APIs, PostgreSQL, Firebase" },
      { label: "Analytics", text: "SQL, Python, Pandas, Power BI, DAX" },
      { label: "Tools", text: "Git, Docker, Figma, Netlify, Cloudinary" },
    ],
    record: [
      { title: "experience", rows: [
        { when: "Oct 2026 to now", role: "Associate Software Engineer", where: "Cloud41 Technologies, Hyderabad", points: [
          "Built the company website’s front end in React, turning 15 page designs into reusable, responsive components.",
          "It scores 90+ on desktop and 85+ on mobile for Lighthouse performance.",
          "Made the interface decisions too, designing screens in Figma before writing them in code."] },
        { when: "May to Sep 2026", role: "Business Development Associate", where: "Unlox Academy, Bengaluru", points: [
          "Reached 3,000+ prospective students and converted 10% of leads into enrolments.",
          "Qualified leads on goals, fit and intent, and tracked every follow-up in the company’s CRM."] },
      ] },
      { title: "leadership", rows: [
        { when: "Jun 2024 to May 2026", role: "Overall Finance Head", where: "Saturnalia, Thapar", points: [
          "Ran budgeting and payments for a ₹1 crore college festival, with 100% audit compliance.",
          "Ran a live dashboard of expenses across departments: vendors were paid 4 days sooner, with 15% fewer payment errors."] },
        { when: "Jun 2023 to Mar 2025", role: "Finance and Design Head", where: "Frosh, Thapar", points: [
          "Cut costs by 20% on a ₹15 lakh budget by comparing vendor quotes early.",
          "Ran onboarding for 20,000+ students, supervising 100+ student leaders."] },
      ] },
      { title: "education", rows: [
        { when: "Nov 2022 to Oct 2026", role: "BE, Electronics and Communication", where: "Thapar Institute of Engineering & Technology, Patiala", points: [] },
      ] },
    ],
    approach: {
      label: "Three decisions that show how I work",
      items: [
        { title: "Build it safe", text: "On Roomie, the browser never touches the database. Every read and write goes through one Express API, so permissions are checked in a single place and a new route can’t forget to." },
        { title: "Build it for someone", text: "Listing your room shouldn’t mean publishing where you live. Roomie shows a 600 m circle on the map instead of the exact address, and distance search uses the rounded point too." },
        { title: "Check that it worked", text: "In my product analytics case study, the A/B test came out at p = 0.051. I didn’t call it a win. I worked out the sample it needed and recommended a larger rerun before launch." },
      ],
    },
  },

  skills: [
    { title: "Development", image: "work/scene-development.jpg", alt: "Code from Roomie on a dark screen",
      text: "Responsive front ends in React, and the APIs, sign-in and databases behind them. I write tests and rate limits, and care about how fast the page loads.",
      tools: ["React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Bun", "PostgreSQL", "Firebase", "Docker"] },
    { title: "UX Design", image: "work/skill-product.jpg", alt: "Roomie’s search page, with filters and rooms in Hyderabad",
      text: "Working out what to build and who it’s for, then designing it. I sketch flows and screens in Figma, and use what I learned from speaking with customers to choose what comes first.",
      tools: ["Figma", "User flows", "Interface design", "Prototyping", "A/B testing", "Prioritisation"] },
    { title: "Creative Editing", image: "work/frosh-roadmap.webp", alt: "A road map I designed for the Frosh orientation festival",
      text: "Video edits and graphic design under one roof. I cut reels and interviews for a campus community, and designed posters, merchandise and maps for college festivals.",
      tools: ["Video editing", "Reels", "Subtitles", "Posters", "Merchandise", "Illustrated maps"] },
    { title: "Analytics", image: "work/skill-analytics.jpg", alt: "The product growth dashboard: signup funnel and weekly active users",
      text: "Turning raw events into a clean data model, and the model into a recommendation. I test the data before I trust it, and say what the numbers don’t show.",
      tools: ["SQL", "Python", "Pandas", "Power BI", "DAX", "Star schemas", "Cohort analysis"] },
  ],

  // `slug` is the project's address: #work/roomie.  `screen` plays on its laptop (`poster` shows until then).
  // `films` adds players and `designs` adds a gallery to the project's page.
  // `points` are short results.  `tags` are the filters on the Work page.  `also: true` keeps a project out of the slider and the laptops.
  work: [
    { slug: "roomie", tags: ["Development", "UX Design"], title: "Roomie", kind: "Full-stack product", year: "2026", stack: "React, Node.js, Express, Firebase, Leaflet", role: "Full-stack developer", screen: "work/roomie.mp4", poster: "work/roomie.jpg",
      text: "A live, broker-free marketplace for rooms and flatmates in five Indian cities, with map search, chat and visit booking.",
      points: ["Express API with zod validation and rate limits; all database access runs through it", "Search within 8 km of a place, and alerts for new rooms within 10 km", "Lint, tests and security scans on every push, then a check of the live site"],
      links: [{ text: "Launch website", url: "https://findyourroomie.netlify.app/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/roomie" }] },
    { slug: "cloud41", tags: ["Development", "UX Design"], title: "Cloud41", kind: "Company website", year: "2026", stack: "React, TypeScript, Tailwind CSS, Bun, PostgreSQL", role: "Associate Software Engineer", screen: "work/cloud41.mp4", poster: "work/cloud41.jpg",
      text: "The website for Cloud41 Technologies, a software consultancy in Hyderabad, along with the enquiry system behind it. In progress.",
      points: ["15 page designs built as reusable components", "A quiz that recommends the right Salesforce Cloud to visitors", "Enquiry API and admin portal with signed-cookie sessions and rate limits, covered by 11 automated tests"] },
    { slug: "growth-analytics", tags: ["Analytics", "Product"], title: "Product Growth Analytics", kind: "Analytics case study", year: "2026", stack: "SQL, Python, Power BI, DAX", role: "Product analyst", screen: "work/growth.mp4", poster: "work/growth.jpg",
      text: "A case study on where a subscription app loses its users, and what to fix first. The app is fictional and its 640,000 events are simulated.",
      points: ["Found a 19-point onboarding gap on Android, and recommended fixing it first", "Star schema with 14 automated data tests, and a three-page Power BI report checked against SQL", "A/B test at p = 0.051: recommended a larger rerun before launch"],
      links: [{ text: "Open the dashboard", url: "https://shiiiviiiiiiii.github.io/product-growth-analytics/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/product-growth-analytics" }] },
    { slug: "portfolio", tags: ["Development", "UX Design"], title: "This portfolio", kind: "Website", year: "2026", stack: "HTML, CSS, JavaScript", role: "Developer", screen: "work/this-site.mp4", poster: "work/this-site.jpg",
      text: "The site you’re on, built by hand with no framework and no build step.",
      points: ["Laptops drawn and turned in 3D with CSS alone", "A 3D opening, scrolling effects and dark mode in plain JavaScript", "Browser tests, security scans and a live-site check on every push"],
      links: [{ text: "View the code", url: "https://github.com/shiiiviiiiiiii/portfoliomain" }] },
    { also: true, slug: "campus-uncovered", tags: ["Video Editing"], title: "Campus Uncovered", kind: "Instagram community", role: "Video editor",
      text: "An Instagram community sharing stories from the people of Thapar, my college. Made by a team of three, with more than 2,100 followers.",
      films: [{ title: "Campus Uncovered", video: "work/campus-uncovered.mp4", poster: "work/campus-uncovered.jpg" }], links: [{ text: "See it on Instagram", url: "https://www.instagram.com/campus_uncovered/" }] },
    { also: true, slug: "film", tags: ["Video Editing"], title: "Film", kind: "Personal edits", role: "Video editor",
      text: "Two personal edits, cut from college footage and photographs.",
      films: [
        { title: "Friends, stacked", video: "work/reel.mp4", poster: "work/reel.jpg" },
        { title: "Fin.", video: "work/memories.mp4", poster: "work/memories.jpg" },
      ] },
    // Each design is cropped to fill its frame. `focus` is the part to keep in view: across, then down.
    // `zoom` crops in closer: 1.2 is 20% closer. Leave it out for none.
    { also: true, slug: "graphic-design", tags: ["Graphic Design"], title: "Graphic design", kind: "College festivals", role: "Designer",
      text: "Posters, invitations, merchandise and maps for college festivals at Thapar.",
      designs: [
        { title: "Frosh orientation", image: "work/frosh-orientation.webp", focus: "50% 50%" },
        { title: "Darpan", image: "work/darpan.webp", focus: "50% 50%" },
        { title: "Saturnalia 2025", image: "work/saturnalia-tee.webp", focus: "50% 45%", zoom: 1.35 },
        { title: "Shiv. live", image: "work/frosh-event.webp", focus: "50% 61%", zoom: 1.05 },
        { title: "Core 24 invite", image: "work/frosh-core-invite.webp", focus: "50% 50%" },
        { title: "Frosh road map", image: "work/frosh-roadmap.webp", focus: "52% 50%" },
        { title: "Campus map", image: "work/frosh-campus-map.webp", focus: "50% 50%" },
        { title: "Frosh ID card", image: "work/frosh-id-card.webp", focus: "50% 50%" },
      ] },
  ],

  contact: {
    image: "work/me-convocation.jpg", alt: "Me laughing at my convocation, holding my degree and flowers",
    text: "Thank you for looking through my work. If you have a role, a project or a question about anything here, write to me.",
  },
};
