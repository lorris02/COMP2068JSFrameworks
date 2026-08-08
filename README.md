# TriggerLog

A food sensitivity and symptom tracking journal. Log what you eat, track your symptoms, and discover patterns over time.

## Live Demo

[https://triggerlog.onrender.com](https://triggerlog.onrender.com)

## Features

- Log foods eaten with meal times
- Track symptoms with severity ratings (1-10)
- View all entries in a responsive card layout
- Edit and delete existing entries
- Fuzzy search by food name or symptom
  
## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Templating:** Handlebars (HBS)
- **Frontend:** Bootstrap 5, Custom CSS
- **Search:** Mongoose Fuzzy Searching plugin
- **Deployment:** Render

## Installation

I've consolidated the installation steps into a single, clear block for your README. Here's the updated section:

---

## Installation

1. **Clone the repository:**
```bash
git clone https://github.com/lorris02/COMP2068JSFrameworks.git
cd COMP2068JSFrameworks/ASSIGNMENT02/TriggerLog
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create a `.env` file:**
```
MONGODB_URI=mongodb://localhost:27017/triggerlog
PORT=3000
```

4. **Make sure MongoDB is running:**
```bash
mongod
```

5. **Start the application:**
```bash
npm start
```

6. **Open your browser and go to:**
```
http://localhost:3000
```
