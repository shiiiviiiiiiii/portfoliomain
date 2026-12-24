/* ------------------------------------------------------------------
   EVERYTHING YOU NEED TO CHANGE LIVES IN THIS FILE.
   Pictures and videos go in  work/  and are written as "work/name.jpg".
------------------------------------------------------------------- */
const CONTENT = {
  name: "Shivam Kumar",
  headline: "Development, product & analytics",
  tagline: "Development / Product / Analytics",
  city: "Hyderabad, India",
  timeZone: "Asia/Kolkata",
  version: "Portfolio-V2",
  ticker: "Associate Software Engineer at Cloud41 Technologies.",
  intro: "Hello, I’m a software developer based in Hyderabad. I build web products from the React front end to the API and database behind it, and I use SQL and Power BI to work out what to fix or build next.",
  email: "shivam.connect@icloud.com",
  phone: "+91 85215 28744",   // shown on the Contact page. Leave it "" to hide it.
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/shiviiii/" },
    { name: "GitHub", url: "https://github.com/shiiiviiiiiiii/" },
    { name: "Instagram", url: "https://www.instagram.com/shiiviiiiiiiii/" },
  ],

  // The top of each page. `script` is the large faded word; a \n starts a new line in the title.
  pages: {
    about: { title: "I’m a\nsoftware\ndeveloper", label: "With a head for product and data", script: "परिचय" },
    skills: { title: "skills", label: "What I can do", script: "कौशल" },
    work: { title: "work", label: "Selected projects", script: "काम" },
    contact: { title: "contact", label: "Get in touch", script: "संपर्क" },
  },

  about: {
    image: "work/scene-about.jpg", alt: "Two projects on tablets: Roomie’s map search and a product analytics dashboard",
    figure: { label: "Lighthouse performance, Cloud41 on desktop", number: "90+" },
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
      label: "Three decisions that show how I work", image: "work/scene-approach.jpg",
      items: [
        { title: "Build it safe", text: "On Roomie, the browser never touches the database. Every read and write goes through one Express API, so permissions are checked in a single place and a new route can’t forget to." },
        { title: "Build it for someone", text: "Listing your room shouldn’t mean publishing where you live. Roomie shows a 600 m circle on the map instead of the exact address, and distance search uses the rounded point too." },
        { title: "Check that it worked", text: "In my product analytics case study, the A/B test came out at p = 0.051. I didn’t call it a win. I worked out the sample it needed and recommended a larger rerun before launch." },
      ],
    },
  },

  skills: [
    { title: "Development", script: "निर्माण", image: "work/scene-development.jpg", alt: "Code from Roomie on a dark screen",
      text: "Responsive front ends in React, and the APIs, sign-in and databases behind them. I write tests and rate limits, and care about how fast the page loads.",
      tools: "React, TypeScript, Tailwind CSS, Node.js, Express, Bun, PostgreSQL, Firebase, Docker" },
    { title: "Product", script: "उत्पाद", image: "work/scene-product.jpg", alt: "Roomie’s search page with a map of rents",
      text: "Working out what to build and why, then designing it. I sketch flows in Figma, plan experiments, and use what I learned from running budgets and speaking with customers to choose what comes first.",
      tools: "Figma, funnel analysis, A/B testing, power analysis, prioritisation" },
    { title: "Analytics", script: "विश्लेषण", image: "work/scene-analytics.jpg", alt: "A product analytics dashboard on a tablet",
      text: "Turning raw events into a clean data model, and the model into a recommendation. I test the data before I trust it, and say what the numbers don’t show.",
      tools: "SQL, Python, Pandas, Power BI, DAX, star schemas, cohort analysis" },
  ],

  // `image` shows a picture.  `films` turns the frame into a player.  `designs` turns it into a poster you can flip through.
  // `points` are short results listed under the text.  `also: true` moves a project below the "Outside of code" line.
  work: [
    { title: "Roomie", year: "2026", stack: "React, Node.js, Express, Firebase, Leaflet", role: "Full-stack developer", image: "work/scene-roomie.jpg", alt: "Roomie’s home page and listing page on tablets",
      text: "A live, broker-free marketplace for rooms and flatmates in five Indian cities, with map search, chat and visit booking.",
      points: ["Express API with zod validation and rate limits; all database access runs through it", "Search within 8 km of a place, and alerts for new rooms within 10 km", "Lint, tests and security scans on every push, then a check of the live site"],
      links: [{ text: "Launch website", url: "https://findyourroomie.netlify.app/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/roomie" }] },
    { title: "Cloud41", year: "2026", stack: "React, TypeScript, Tailwind CSS, Bun, PostgreSQL", role: "Associate Software Engineer", image: "work/scene-cloud41.jpg", alt: "The Cloud41 website on a tablet",
      text: "The website for Cloud41 Technologies, a software consultancy in Hyderabad, along with the enquiry system behind it. In progress.",
      points: ["15 page designs built as reusable components", "A quiz that recommends the right Salesforce Cloud to visitors", "Enquiry API and admin portal with signed-cookie sessions and rate limits, covered by 11 automated tests"] },
    { title: "Product Growth Analytics", year: "2026", stack: "SQL, Python, Power BI, DAX", role: "Product analyst", image: "work/scene-growth.jpg", alt: "The product growth dashboard on a tablet, beside a Power BI retention report",
      text: "A case study on where a subscription app loses its users, and what to fix first. The app is fictional and its 640,000 events are simulated.",
      points: ["Found a 19-point onboarding gap on Android, and recommended fixing it first", "Star schema with 14 automated data tests, and a three-page Power BI report checked against SQL", "A/B test at p = 0.051: recommended a larger rerun before launch"],
      links: [{ text: "Open the dashboard", url: "https://shiiiviiiiiiii.github.io/product-growth-analytics/" }, { text: "View the code", url: "https://github.com/shiiiviiiiiiii/product-growth-analytics" }] },
    { title: "Portfolio-V2", year: "2026", stack: "HTML, CSS, JavaScript", role: "Developer", image: "work/scene-portfolio.jpg", alt: "This website on a tablet",
      text: "The site you’re on, built by hand with no framework. The page switching, ink effect, paper grain and scrolling are all plain JavaScript, and a script draws the heading font.",
      links: [{ text: "View the code", url: "https://github.com/shiiiviiiiiiii/portfoliomain" }] },
    { also: true, title: "Campus Uncovered", year: "", stack: "", role: "Video editor",
      text: "An Instagram community sharing stories from the people of Thapar, my college. Made by a team of three, with more than 2,100 followers.",
      films: [{ title: "Campus Uncovered", video: "work/campus-uncovered.mp4", poster: "work/campus-uncovered.jpg" }], links: [{ text: "See it on Instagram", url: "https://www.instagram.com/campus_uncovered/" }] },
    { also: true, title: "Film", year: "", stack: "", role: "Video editor",
      text: "Two personal edits, cut from college footage and photographs.",
      films: [
        { title: "Friends, stacked", video: "work/reel.mp4", poster: "work/reel.jpg" },
        { title: "Fin.", video: "work/memories.mp4", poster: "work/memories.jpg" },
      ] },
    // Each design is cropped to fill the poster. `focus` is the part to keep in view: across, then down.
    // `zoom` crops in closer: 1.2 is 20% closer. Leave it out for none.
    { also: true, title: "Graphic design", year: "", stack: "", role: "Designer",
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
    image: "work/shivam.jpg", alt: "Me at my Thapar convocation in 2026, holding my degree folder and flowers",
    text: "Thank you for looking through my work. If you have a role, a project or a question about anything here, write to me.",
  },
};
