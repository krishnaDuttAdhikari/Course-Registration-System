let students = [];
let courses = [];
let allocationRunCount = 0;

const API_BASE_URL = location.port === "3000" ? "" : "http://127.0.0.1:3000";
const courseMap = () => new Map(courses.map((course) => [course.id, course]));

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }

  return response.json();
}

function renderMetrics() {
  document.querySelector("#studentCount").textContent = students.length;
  document.querySelector("#courseCount").textContent = courses.length;
  document.querySelector("#seatCount").textContent = courses.reduce((sum, course) => sum + course.seats, 0);
}

function renderStudents() {
  const lookup = courseMap();
  document.querySelector("#studentList").innerHTML = students
    .map((student) => `
      <article class="item">
        <header>
          <strong>${student.name}</strong>
          <span class="tag">${student.id}</span>
        </header>
        <div class="tag-row">
          ${student.preferences.map((courseId, index) => `
            <span class="tag">${index + 1}. ${lookup.get(courseId).title}</span>
          `).join("")}
        </div>
      </article>
    `)
    .join("");
}

function renderCourses() {
  document.querySelector("#courseList").innerHTML = courses
    .map((course) => `
      <article class="item">
        <header>
          <strong>${course.title}</strong>
          <span class="tag">${course.id}</span>
        </header>
        <p class="meta">${course.credits} credits | ${course.seats} seats | ${course.slot}</p>
      </article>
    `)
    .join("");
}

function clearAllocation(message) {
  document.querySelector("#allocationList").innerHTML = `
    <article class="item">
      <header>
        <strong>No allocation generated yet</strong>
        <span class="tag warn">Waiting</span>
      </header>
      <p class="meta">Click Run Smart Allocation to calculate course assignments through the backend.</p>
    </article>
  `;
  document.querySelector("#algorithmLog").textContent =
    "Waiting for input. The backend algorithm log will appear after you run the allocation.";
  document.querySelector("#statusMessage").textContent = message;
}

function renderAllocation(allocation, log, creditLimit) {
  allocationRunCount += 1;

  document.querySelector("#allocationList").innerHTML = allocation
    .map((studentResult) => {
      const statusClass = studentResult.courses.length ? "ok" : "warn";
      const statusText = studentResult.courses.length
        ? `${studentResult.totalCredits}/${creditLimit} credits`
        : "No valid seat";

      return `
        <article class="item">
          <header>
            <strong>${studentResult.studentName}</strong>
            <span class="tag ${statusClass}">${statusText}</span>
          </header>
          <div class="tag-row">
            ${studentResult.courses.length
              ? studentResult.courses.map((course) => `<span class="tag ok">${course.title}</span>`).join("")
              : "<span class=\"tag warn\">No allocation possible</span>"}
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelector("#algorithmLog").textContent = log.join("\n");
  document.querySelector("#statusMessage").textContent =
    `Allocation run ${allocationRunCount} completed by backend with ${creditLimit} max credits.`;
}

async function loadProjectData() {
  try {
    const [studentResponse, courseResponse] = await Promise.all([
      apiRequest("/api/students"),
      apiRequest("/api/courses")
    ]);

    students = studentResponse.students;
    courses = courseResponse.courses;
    renderMetrics();
    renderStudents();
    renderCourses();
    clearAllocation("Ready. Click Run Smart Allocation to start.");
  } catch (error) {
    document.querySelector("#statusMessage").textContent = `Unable to load backend data: ${error.message}`;
  }
}

async function runAllocation() {
  const creditLimit = Number(document.querySelector("#creditLimit").value);
  document.querySelector("#statusMessage").textContent = "Running backend allocation...";

  try {
    const result = await apiRequest("/api/allocate", {
      method: "POST",
      body: JSON.stringify({ creditLimit })
    });

    renderAllocation(result.allocation, result.log, creditLimit);
  } catch (error) {
    document.querySelector("#statusMessage").textContent = `Allocation failed: ${error.message}`;
  }
}

function resetResult() {
  allocationRunCount = 0;
  document.querySelector("#creditLimit").value = 8;
  clearAllocation("Result reset. Click Run Smart Allocation to start again.");
}

document.querySelector("#runMatching").addEventListener("click", runAllocation);
document.querySelector("#resetData").addEventListener("click", resetResult);
document.querySelector("#creditLimit").addEventListener("input", () => {
  clearAllocation("Credit limit changed. Run the allocation again to apply it.");
});

loadProjectData();
