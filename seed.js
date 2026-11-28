const crypto = require("crypto");
const { connectToDatabase } = require("./database");

const TEST_NAME = "Alex Smith";
const TEST_EMAIL = "alex@example.com";
const TEST_PASSWORD = "simple123";

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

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
      $unset: { availability: "" },
      $setOnInsert: { createdAt: new Date()}
    },
    { upsert: true }
  );
  const user = await users.findOne({ email: TEST_EMAIL });

  await appointments.deleteMany({ userId: user._id });
  const newAppointments = SAMPLES.map(function (sample) {
    return {
      userId: user._id,
      guestName: sample[2],
      guestEmail: sample[2].split(" ")[0].toLowerCase() + "@example.com",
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

seed()
  .then(function () {
    process.exit(0);
  })
  .catch(function (error) {
    console.log("Seed failed:", error.message);
    process.exit(1);
});