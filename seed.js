// =========================================================
// seed.js — create the README's test account and some sample appointments
// Run it with:  npm run seed
// Safe to run again: it resets ONLY the test account (password, hours,
// settings and appointments) and never touches anyone else's data.
// =========================================================

const crypto = require("crypto");                       // built in: hash the password
const { connectToDatabase } = require("./database");    // the same connection server.js uses

// The login that goes in the README (item 6) and the Blackboard text box
const TEST_NAME = "Alex Smith";
const TEST_EMAIL = "alex@example.com";
const TEST_PASSWORD = "simple123";

// Same hashing as server.js, so the test account signs in like any other account
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

// A date some days from today as "YYYY-MM-DD" (same as daysFromToday in appointments.js),
// so the Dashboard's "today" and "this week" always have something to show
function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// The sample appointments: [days from today, time, guest name, meeting type, status]
const SAMPLES = [
  [0, "10:00", "Jordan Miller", "Project discussion", "upcoming"],
  [0, "14:30", "Priya Patel", "Quick meeting", "upcoming"],
  [1, "11:00", "Sam Lee", "Project discussion", "upcoming"],
  [3, "09:30", "Taylor Brooks", "Quick meeting", "upcoming"],
  [5, "13:00", "Morgan Davis", "Project discussion", "upcoming"],
  [2, "15:00", "Casey Nguyen", "Quick meeting", "cancelled"]
];

async function seed() {
  const db = await connectToDatabase();
  const users = db.collection("users");
  const appointments = db.collection("appointments");

  // a) The test account: create it if it's missing, or reset it if it's already there.
  //    "upsert" means update the match, or insert a new document when nothing matches.
  const salt = crypto.randomBytes(16).toString("hex");
  await users.updateOne(
    { email: TEST_EMAIL },
    {
      $set: {
        name: TEST_NAME,
        email: TEST_EMAIL,
        salt: salt,
        passwordHash: hashPassword(TEST_PASSWORD, salt),
        timezone: "Eastern Time (US & Canada)",
        meetingLink: "https://meet.example.com/alex"
      },
      $unset: { availability: "" },              // no saved hours, so it gets the default hours
      $setOnInsert: { createdAt: new Date()}     // only set when the account is first created
    },
    { upsert: true }
  );
  const user = await users.findOne({ email: TEST_EMAIL });

  // b) Replace the test account's appointments with fresh samples
  await appointments.deleteMany({ userId: user._id });
  const newAppointments = SAMPLES.map(function (sample) {
    return {
      userId: user._id,
      guestName: sample[2],
      guestEmail: sample[2].split(" ")[0].toLowerCase() + "@example.com", // "Jordan Miller" -> jordan@example.com
      date: daysFromToday(sample[0]),
      time: sample[1],
      type: sample[3],
      notes: "",
      status: sample[4],
      createdAt: new Date()
    };
  });
  await appointments.insertMany(newAppointments);

  console.log("Test account ready: " + TEST_EMAIL + " / " + TEST_PASSWORD);
  console.log("   " + newAppointments.length + " sample appointments, starting " + daysFromToday(0));
}

// Run it, then exit so the terminal comes back (the database connection would keep it open)
seed()
  .then(function () {
    process.exit(0);
  })
  .catch(function (error) {
    console.log("Seed failed:", error.message);
    process.exit(1);
});