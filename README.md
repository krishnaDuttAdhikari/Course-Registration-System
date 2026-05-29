# Smart Course Registration System

This is a full-stack web application based on the project proposal concept.

The system allocates courses to students using:

- Bipartite graph modelling
- Maximum bipartite matching style allocation
- Timetable clash detection
- Course seat capacity checks
- Student credit limit checks
- Preference sorting
- Fast lookup using map/hash-style structures

## Folder Structure

```text
smart-course-registration-system/
  backend/
    data.js
    matcher.js
    server.js
  cpp-version/
    main.cpp
  frontend/
    index.html
    styles.css
    app.js
  .vscode/
    tasks.json
  package.json
  README.md
```

## How To Open In VS Code

Open VS Code, then choose:

```text
File > Open Folder
```

Select this folder:

```text
C:\Users\Shriy\Documents\Codex\2026-05-27\files-mentioned-by-the-user-temp\smart-course-registration-system
```

## How To Run

Open the VS Code terminal and run:

```powershell
npm start
```

Then open:

```text
http://127.0.0.1:3000
```

Important: do not directly open `frontend/index.html` by double-clicking unless the backend is also running. The frontend gets students, courses, and allocation results from the backend API.

If you use VS Code Live Server for the `frontend` folder, first run:

```powershell
npm start
```

Then Live Server can still call the backend at:

```text
http://127.0.0.1:3000
```

## C++ DAA Algorithm

The C++ implementation of the main algorithm is here:

```text
cpp-version/main.cpp
```

Show this file if your teacher asks where C++ is used. It includes bipartite graph construction, DFS-based matching, timetable conflict checking, seat capacity checking, credit limit checking, map lookup, and preference sorting.

To compile and run it:

```powershell
cd cpp-version
g++ main.cpp -o course_registration
.\course_registration.exe
```

## API Endpoints

```text
GET  /api/students
GET  /api/courses
POST /api/allocate
```

Example allocation request:

```json
{
  "creditLimit": 8
}
```
