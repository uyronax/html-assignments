# HTML, CSS & JavaScript Assignments

Web development assignments 2–7. Each folder holds the assignment PDF (screenshots of the work) and its source code.

| # | Assignment | Code |
|---|------------|------|
| 2 | Netflix landing page clone (HTML & CSS) | [Assignment_02](Assignment_02/) |
| 3 | CSS layouts: Flexbox Froggy, movie layout, popup box, responsive footer, Tom & Jerry | [Assignment_03](Assignment_03/) |
| 4 | JavaScript basics: arrays, objects, student management tasks | [Assignment_04](Assignment_04/) |
| 5 | DOM product cards, LocalStorage, College Event Registration, Travel Destination Portal | [Assignment_05](Assignment_05/) |
| 6 | Promises & async/await, Student Management System (Fetch API + mock REST API) | [Assignment_06](Assignment_06/) |
| 7 | map / filter / reduce, ShopEase e-commerce site (Fake Store API) | [Assignment_07](Assignment_07/) |

## Folder contents

- **Assignment_02** – `index.html`, `style.css`
- **Assignment_03** – `PS2-Movie-Layout/`, `PS3-Popup-Box/`, `PS4-Responsive-Footer/`, `PS5-Tom-and-Jerry/` (PS1, Flexbox Froggy, was played online, so it has screenshots only)
- **Assignment_04** – `rearrangeFruits.js`, `studentManagement.js`, `array.js`, `objects.js`
- **Assignment_05** – `1-Product-Cards/`, `2-LocalStorage/` (`q1.html`–`q5.html`), `3-College-Event-Registration/`, `4-Travel-Destination-Portal/`
- **Assignment_06** – `Promises-Async-Await/` (`q1.js`–`q8.js`), `Student-Management-System/`
- **Assignment_07** – `map-filter-reduce.js`, `ShopEase/`

## About the code

Where a PDF shows the source code, the code here is transcribed from it. That applies to Assignments 2, 3 and 4, the Promises/async-await questions in 6, and `map-filter-reduce.js` in 7.

Some PDFs show only the finished pages, not the code. For those, the code was rewritten to produce the same pages and behaviour shown in the screenshots:

- all of Assignment 5
- `Assignment_06/Student-Management-System/` (its mock API is a small Python server, `mock_server.py`)
- `Assignment_07/ShopEase/`

## Images and media

The images are cut out of the screenshots in each assignment's PDF, so they match what the finished pages looked like:

- `Assignment_03/PS2-Movie-Layout/images/` – the six movie posters
- `Assignment_03/PS4-Responsive-Footer/images/` – `lotus.png` logo and `india-flag.png` (the flag was redrawn because it is too small in the screenshot)
- `Assignment_03/PS5-Tom-and-Jerry/images/` – `tom.png` and `jerry.png`, with transparent backgrounds
- `Assignment_05/1-Product-Cards/images/` – the six product photos
- `Assignment_05/3-College-Event-Registration/media/` – the event photo and the promo video's still frame
- `Assignment_05/4-Travel-Destination-Portal/media/` – the four gallery photos and the video's still frame

Because they come from screenshots, some images are lower resolution than the originals. The video and audio files (`promo.mp4`, `welcome.mp3`, `manali.mp4`, `audio-guide.mp3`) can't be recovered from a PDF and are not included. The video players show the still frame from the screenshot instead. ShopEase gets its product images from the API.

## Running a program

JavaScript files (Node.js):

```bash
node Assignment_04/array.js
node Assignment_06/Promises-Async-Await/q1.js
```

HTML pages: open the `index.html` in a browser.

Student Management System (needs the mock API on port 3000):

```bash
cd Assignment_06/Student-Management-System
python3 mock_server.py
```

Then open <http://localhost:3000>.

ShopEase loads its products from <https://fakestoreapi.com>, so it needs an internet connection.
