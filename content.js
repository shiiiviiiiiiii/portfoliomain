/* ------------------------------------------------------------------
   EVERYTHING YOU NEED TO CHANGE LIVES IN THIS FILE.

   Photos of friends: put the files in  photos/  and write  image: "photos/goa.jpg"
   Project images:    put the files in  work/    and write  image: "work/poster.jpg"
   Inside a project:  gallery: ["work/one.jpg", "https://youtu.be/...", "work/clip.mp4"]
                      (images, YouTube, Vimeo and .mp4 files all work, in any order)
   `link` adds a "Visit the project" link. Leave it "" for none.
   If an image can't be found, the drawing named in `scene` / `art` is shown instead.
------------------------------------------------------------------- */
const CONTENT = {
  city: "Hyderabad",
  timeZone: "Asia/Kolkata",
  email: "0828tejas@gmail.com",
  socials: [
    { name: "Instagram", url: "https://www.instagram.com/shiiviiiiiiiii/" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/shiviiii/" },
    { name: "GitHub", url: "https://github.com/shiiiviiiiiiii/" },
  ],

  // The TV. Each entry is a channel: a file, or a YouTube or Vimeo link. `poster` shows before you press play.
  reels: [
    { title: "Friends, stacked", video: "work/reel.mp4", poster: "work/reel.jpg" },
    { title: "Campus Uncovered", video: "work/campus-uncovered.mp4", poster: "work/campus-uncovered-still.jpg" },
    { title: "Fin.", video: "work/memories.mp4", poster: "work/memories.jpg" },
  ],

  // Shows a "sample projects" line on the Work page
  showSampleNote: false,

  projects: [
    { title: "This portfolio", role: "Design and code", type: "Website", year: "2026", colour: "#f9a8c9", art: "site", image: "work/portfolio-home.jpg", gallery: ["work/portfolio-reel.jpg", "work/portfolio-about.jpg"],
      about: "The site you're on. Photographs hang from a string you can tug, a retro TV plays my edits, and a trail of pixels follows your cursor. Hand-built in HTML, CSS and JavaScript.", did: ["Design", "Front end", "Motion"], link: "" },
    { title: "Cloud41", role: "Web developer", type: "Company website", year: "2026", colour: "#8fcdf5", art: "site", image: "work/cloud41-home.jpg", gallery: ["work/cloud41-intro.jpg", "work/cloud41-services.jpg"],
      about: "The website for CLOUD41 Technologies, a software consultancy in Hyderabad. I'm building it in React, and own the interface design decisions as well as the front end. In progress.", did: ["Interface design", "React", "Front end"], link: "" },
    { title: "Roomie", role: "Web developer", type: "Rooms and flatmates", year: "2026", colour: "#e9b79f", art: "app", image: "work/roomie-home.jpg", gallery: ["work/roomie-listings.jpg"],
      about: "A place to find rooms and flatmates in Mumbai, Hyderabad, Bangalore, Pune and Delhi NCR, with no brokers. You can search by area and budget, chat with owners directly and book a visit.", did: ["React", "Node.js", "Firebase"], link: "https://findyourroomie.netlify.app/" },
    { title: "Campus Uncovered", role: "Video editor", type: "Instagram community", year: "", colour: "#d9d4c7", art: "film", image: "work/campus-uncovered.jpg", gallery: ["work/campus-uncovered.mp4"],
      about: "An Instagram community built at Thapar, my college, sharing stories from the people who have been there through it all. Made by a team of three, with more than 2,100 followers.", did: ["Community", "Interviews", "Editing"], link: "https://www.instagram.com/campus_uncovered/" },
  ],

  // Graphic design, shown in the poster frame in "What I do". Each picture is cropped to fill the frame;
  // `focus` is the part to keep in view: across, then down. "50% 50%" is the middle.
  // `zoom` crops in closer: 1.2 is 20% closer. Leave it out for none.
  designs: [
    { title: "Frosh orientation", image: "work/frosh-orientation.webp", focus: "50% 50%" },
    { title: "Darpan", image: "work/darpan.webp", focus: "50% 50%" },
    { title: "Saturnalia 2025", image: "work/saturnalia-tee.webp", focus: "50% 45%", zoom: 1.35 },
    { title: "Shiv. live", image: "work/frosh-event.webp", focus: "50% 61%", zoom: 1.05 },
    { title: "Core 24 invite", image: "work/frosh-core-invite.webp", focus: "50% 50%" },
    { title: "Frosh road map", image: "work/frosh-roadmap.webp", focus: "52% 50%" },
    { title: "Campus map", image: "work/frosh-campus-map.webp", focus: "50% 50%" },
    { title: "Frosh ID card", image: "work/frosh-id-card.webp", focus: "50% 50%" },
  ],

  // The About page, laid out like the two sides of a cassette
  about: {
    sides: [
      { name: "Side A", label: "Work and study", tracks: [
        { title: "CLOUD41 Technologies", role: "Associate Software Engineer", when: "Oct 2026 to now", text: "Building the company website in React, from interface to front end, and setting up Salesforce." },
        { title: "Unlox Academy", role: "Business Development Associate", when: "May to Sep 2026", text: "Found and guided prospective students through outreach, referrals and campus ambassadors." },
        { title: "Thapar Institute", role: "BE, Electronics and Communication", when: "From 2022", text: "In Patiala, Punjab." },
      ] },
      { name: "Side B", label: "Campus", tracks: [
        { title: "Saturnalia", role: "Overall Finance Head", when: "From Jun 2024", text: "Ran the budget for a ₹1 crore college fest, and got vendors paid 4 days faster." },
        { title: "Frosh", role: "Finance and Design Head", when: "From Jun 2023", text: "Led 100+ people welcoming 20,000+ students, and cut costs by 20% on a ₹15 lakh budget." },
        { title: "Frosh app", role: "UI/UX design", when: "Jul 2024", text: "Redesigned the app in Figma to be more consistent and easier to find your way around." },
      ] },
    ],
    tools: ["Figma", "React", "JavaScript", "Python", "C/C++", "Firebase", "MySQL", "Apex", "SOQL", "Git", "Notion", "Excel"],
  },

  // The first four also hang on the string on the home page.
  // `date` is the orange camera stamp, for example "14 11 '24". Empty = no stamp.
  // `note` is the pencil writing hidden underneath each print.
  album: [
    { caption: "the whole gang", date: "11 04 '25", scene: "group", image: "photos/festival-night.jpg", note: "Whose set were you all waiting for?" },
    { caption: "that laugh", date: "19 02 '26", scene: "group", image: "photos/big-laugh.jpg", note: "What was the joke?" },
    { caption: "up in the hills", date: "07 03 '26", scene: "group", image: "photos/hills.jpg", note: "Where was this, and whose idea was it?" },
    { caption: "group hug", date: "", scene: "group", image: "photos/group-hug.jpg", note: "What was the occasion?" },
    { caption: "three to a sofa", date: "", scene: "group", image: "photos/sofa-pile.jpg", note: "What were you meant to be working on?" },
    { caption: "can't stop", date: "19 12 '23", scene: "group", image: "photos/hoods-up.jpg", note: "What set you two off?" },
    { caption: "one more round", date: "08 03 '26", scene: "group", image: "photos/green-light.jpg", note: "Which song was playing?" },
    { caption: "we made it", date: "02 11 '26", scene: "group", image: "photos/convocation.jpg", note: "Who did you call first?" },
    { caption: "may I help you?", date: "06 07 '25", scene: "group", image: "photos/on-duty.jpg", note: "Did anyone actually get help?" },
    { caption: "best seat in town", date: "", scene: "group", image: "photos/lounge.jpg", note: "What did you talk about until closing time?" },
    { caption: "core team", date: "01 09 '24", scene: "group", image: "photos/core-team.jpg", note: "What did you pull off together?" },
    { caption: "hold on tight", date: "05 12 '25", scene: "group", image: "photos/side-hug.jpg", note: "What was written on everyone?" },
    { caption: "no plans today", date: "", scene: "group", image: "photos/on-the-grass.jpg", note: "What were you supposed to be doing?" },
  ],
};
