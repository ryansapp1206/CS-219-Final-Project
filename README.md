# SimpleSchedule

**Team:** Bits, Bytes, & Compilers. Ryan, Benjamen, Aboubacar.

SimpleSchedule is a small web app for booking meetings. A host sets the days and
times they are available, shares a public booking link, and guests pick an open
time without needing an account. It is built for students, tutors and small
teams who want scheduling without a complicated tool.

## Live app

https://cs-219-final-project.onrender.com


(The first load can take up to a minute while the server wakes up.)

## Technologies used

- HTML
- CSS
- JavaScript
- Node.js
- MongoDB (Atlas)
- Git and GitHub

## Install and run

You need [Node.js](https://nodejs.org/) 20.6 or newer and a MongoDB connection string.

1. Clone the repo and go into its folder:

   ```
   git clone https://github.com/ryansapp1206/CS-219-Final-Project.git
   cd CS-219-Final-Project
   ```

2. Install the dependencies:

   ```
   npm install
   ```

3. Create a file named `.env` next to `server.js` with these two lines, putting
   your own MongoDB connection string after `MONGODB_URI=`:

   ```
   MONGODB_URI=
   PORT=3000
   ```

4. Start the server:

   ```
   npm start
   ```

5. Open http://localhost:3000 in your browser.

## Resources

- [SimpleSchedule-Snippets (teacher's repo, our starting code is its Step 13)](https://github.com/ShahinurEdu/SimpleSchedule-Snippets)
