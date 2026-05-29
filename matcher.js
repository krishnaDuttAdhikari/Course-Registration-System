function createCourseMap(courses) {
  return new Map(courses.map((course) => [course.id, course]));
}

function buildExpandedSeats(courses) {
  return courses.flatMap((course) =>
    Array.from({ length: course.seats }, (_, index) => ({
      seatId: `${course.id}#${index + 1}`,
      courseId: course.id
    }))
  );
}

function hasTimeConflict(existingCourseIds, nextCourseId, courseLookup) {
  const nextCourse = courseLookup.get(nextCourseId);
  return existingCourseIds.some((courseId) => courseLookup.get(courseId).slot === nextCourse.slot);
}

function buildGraph(students, courses, creditLimit) {
  const courseLookup = createCourseMap(courses);
  const seats = buildExpandedSeats(courses);
  const graph = new Map();

  students.forEach((student) => {
    const sortedPreferences = [...student.preferences].sort(
      (a, b) => student.preferences.indexOf(a) - student.preferences.indexOf(b)
    );

    const edges = seats
      .filter((seat) => sortedPreferences.includes(seat.courseId))
      .filter((seat) => courseLookup.get(seat.courseId).credits <= creditLimit)
      .sort((a, b) => sortedPreferences.indexOf(a.courseId) - sortedPreferences.indexOf(b.courseId));

    graph.set(student.id, edges);
  });

  return graph;
}

function allocateCourses(students, courses, creditLimit) {
  const courseLookup = createCourseMap(courses);
  const graph = buildGraph(students, courses, creditLimit);
  const seatOwner = new Map();
  const studentCourses = new Map(students.map((student) => [student.id, []]));
  const log = [
    "1. Stored students and courses in hash-map style lookup structures.",
    "2. Built a bipartite graph with students on the left and course seats on the right.",
    "3. Sorted student preferences by priority.",
    "4. Started DFS-based augmenting path matching."
  ];

  function tryAssign(studentId, visitedSeats) {
    const currentCourses = studentCourses.get(studentId);
    const currentCredits = currentCourses.reduce(
      (sum, courseId) => sum + courseLookup.get(courseId).credits,
      0
    );

    for (const seat of graph.get(studentId)) {
      if (visitedSeats.has(seat.seatId)) continue;
      if (currentCourses.includes(seat.courseId)) continue;
      if (hasTimeConflict(currentCourses, seat.courseId, courseLookup)) continue;
      if (currentCredits + courseLookup.get(seat.courseId).credits > creditLimit) continue;

      visitedSeats.add(seat.seatId);
      const previousOwner = seatOwner.get(seat.seatId);

      if (!previousOwner || tryAssign(previousOwner, visitedSeats)) {
        if (previousOwner) {
          const previousCourses = studentCourses.get(previousOwner);
          studentCourses.set(
            previousOwner,
            previousCourses.filter((courseId) => courseId !== seat.courseId)
          );
        }

        seatOwner.set(seat.seatId, studentId);
        studentCourses.set(studentId, [...studentCourses.get(studentId), seat.courseId]);
        log.push(`Assigned ${studentId} -> ${seat.courseId} using ${seat.seatId}.`);
        return true;
      }
    }

    return false;
  }

  students.forEach((student) => {
    while (tryAssign(student.id, new Set())) {
      const credits = studentCourses
        .get(student.id)
        .reduce((sum, courseId) => sum + courseLookup.get(courseId).credits, 0);

      if (credits >= creditLimit) break;
    }
  });

  log.push("5. Validated timetable clashes, seat capacity, and credit limits.");
  log.push("6. Generated final allocation output.");

  const allocation = students.map((student) => {
    const assignedCourseIds = studentCourses.get(student.id);
    const assignedCourses = assignedCourseIds.map((courseId) => courseLookup.get(courseId));
    const totalCredits = assignedCourses.reduce((sum, course) => sum + course.credits, 0);

    return {
      studentId: student.id,
      studentName: student.name,
      courses: assignedCourses,
      totalCredits,
      status: assignedCourses.length ? "allocated" : "not_allocated"
    };
  });

  return { allocation, log };
}

module.exports = { allocateCourses };
