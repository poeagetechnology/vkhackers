// Edit the words on the site here.

// The business name. It appears in the header, text, footer, browser tab and giant lettering.
export const NAME = "VKHACKERS";
// The same name in two parts for the giant lettering: the diamond sits between them.
export const NAME_PARTS = ["VK", "HACKERS"];

// Your business email. Requests from the contact form are addressed to it.
export const CONTACT_EMAIL = "";

// Six services, one card each. The drawings are in components/Services.jsx.
export const SERVICES = [
  { title: "Websites and web apps", text: "Your site is the door everyone can reach. We look for ways to read, change or steal what is behind it.", points: ["Logins and password resets", "Payments and customer data", "APIs behind the pages"] },
  { title: "Mobile apps", text: "We take your Android or iOS app apart to see what it stores, what it sends and what it trusts.", points: ["Data left on the phone", "Traffic to your servers", "Hidden keys and secrets"] },
  { title: "Networks and servers", text: "We map everything you have facing the internet, including what you forgot, and try to get from one machine to the next.", points: ["Exposed and outdated services", "Office Wi-Fi and VPN", "Movement between machines"] },
  { title: "Cloud accounts", text: "One wrong setting can publish a whole database. We check who can reach what.", points: ["Public storage and databases", "Over-powerful accounts", "Backups and logging"] },
  { title: "People and phishing", text: "Attackers often ask for the password instead of breaking it. We run safe, agreed exercises to see how your team responds.", points: ["Realistic phishing emails", "Fake support calls", "Training after each exercise"] },
  { title: "After a break-in", text: "If someone is already inside, we help you find how they entered, shut them out and stop a repeat.", points: ["Tracing the way in", "Removing access", "Closing the gap for good"] },
];

export const STEPS = [
  { title: "Agree the scope", text: "We put in writing what we may test, when, and who to call." },
  { title: "Attack", text: "We try to get in by hand, not only with automated scanners." },
  { title: "Report", text: "You get each weakness ranked by real risk, with proof and a fix." },
  { title: "Retest", text: "Once your team has fixed the issues, we try the same doors again." },
];

export const RULES = [
  "We never test without written permission.",
  "What we find stays between us and you.",
  "We stop and call you if a test could disrupt your business.",
];

export const FINDING = {
  title: "Any customer can open another customer’s invoice",
  parts: [
    ["What is wrong", "The invoice page checks that you are logged in, but not that the invoice belongs to you."],
    ["How we proved it", "We logged in as test customer A, changed the invoice number in the address and saw test customer B’s name, address and order."],
    ["How to fix it", "On the server, compare the invoice’s owner with the logged-in user before sending the page. Return “not found” if they differ."],
  ],
};
