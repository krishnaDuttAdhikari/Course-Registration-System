#include <algorithm>
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

using namespace std;

struct Student {
    string id;
    string name;
    vector<string> preferences;
};

struct Course {
    string id;
    string title;
    int credits;
    int seats;
    string slot;
};

struct Seat {
    string seatId;
    string courseId;
};

map<string, Course> buildCourseMap(const vector<Course>& courses) {
    map<string, Course> courseMap;

    for (const Course& course : courses) {
        courseMap[course.id] = course;
    }

    return courseMap;
}

vector<Seat> buildExpandedSeats(const vector<Course>& courses) {
    vector<Seat> seats;

    for (const Course& course : courses) {
        for (int i = 1; i <= course.seats; i++) {
            seats.push_back({course.id + "#" + to_string(i), course.id});
        }
    }

    return seats;
}

bool hasTimeConflict(
    const vector<string>& existingCourseIds,
    const string& nextCourseId,
    const map<string, Course>& courseMap
) {
    string nextSlot = courseMap.at(nextCourseId).slot;

    for (const string& courseId : existingCourseIds) {
        if (courseMap.at(courseId).slot == nextSlot) {
            return true;
        }
    }

    return false;
}

int preferenceRank(const Student& student, const string& courseId) {
    for (int i = 0; i < (int)student.preferences.size(); i++) {
        if (student.preferences[i] == courseId) {
            return i;
        }
    }

    return 999;
}

map<string, vector<Seat>> buildGraph(
    const vector<Student>& students,
    const vector<Course>& courses,
    int creditLimit
) {
    map<string, Course> courseMap = buildCourseMap(courses);
    vector<Seat> seats = buildExpandedSeats(courses);
    map<string, vector<Seat>> graph;

    for (const Student& student : students) {
        vector<Seat> edges;

        for (const Seat& seat : seats) {
            bool preferred = find(
                student.preferences.begin(),
                student.preferences.end(),
                seat.courseId
            ) != student.preferences.end();

            if (preferred && courseMap[seat.courseId].credits <= creditLimit) {
                edges.push_back(seat);
            }
        }

        sort(edges.begin(), edges.end(), [&](const Seat& a, const Seat& b) {
            return preferenceRank(student, a.courseId) < preferenceRank(student, b.courseId);
        });

        graph[student.id] = edges;
    }

    return graph;
}

int totalCredits(const vector<string>& courseIds, const map<string, Course>& courseMap) {
    int total = 0;

    for (const string& courseId : courseIds) {
        total += courseMap.at(courseId).credits;
    }

    return total;
}

bool tryAssign(
    const string& studentId,
    map<string, vector<Seat>>& graph,
    map<string, string>& seatOwner,
    map<string, vector<string>>& studentCourses,
    const map<string, Course>& courseMap,
    set<string>& visitedSeats,
    int creditLimit
) {
    vector<string>& currentCourses = studentCourses[studentId];
    int currentCredits = totalCredits(currentCourses, courseMap);

    for (const Seat& seat : graph[studentId]) {
        if (visitedSeats.count(seat.seatId)) continue;
        if (find(currentCourses.begin(), currentCourses.end(), seat.courseId) != currentCourses.end()) continue;
        if (hasTimeConflict(currentCourses, seat.courseId, courseMap)) continue;
        if (currentCredits + courseMap.at(seat.courseId).credits > creditLimit) continue;

        visitedSeats.insert(seat.seatId);

        if (!seatOwner.count(seat.seatId) ||
            tryAssign(seatOwner[seat.seatId], graph, seatOwner, studentCourses, courseMap, visitedSeats, creditLimit)) {

            if (seatOwner.count(seat.seatId)) {
                string previousOwner = seatOwner[seat.seatId];
                vector<string>& previousCourses = studentCourses[previousOwner];
                previousCourses.erase(
                    remove(previousCourses.begin(), previousCourses.end(), seat.courseId),
                    previousCourses.end()
                );
            }

            seatOwner[seat.seatId] = studentId;
            studentCourses[studentId].push_back(seat.courseId);
            cout << "Assigned " << studentId << " -> " << seat.courseId
                 << " using " << seat.seatId << endl;
            return true;
        }
    }

    return false;
}

int main() {
    vector<Student> students = {
        {"S101", "Krishna Dutt Adhikari", {"CS301", "MA210", "AI220", "DS240"}},
        {"S102", "Amarsh Adhikari", {"AI220", "CS301", "DB260", "MA210"}},
        {"S103", "Uday Kamboj", {"DS240", "DB260", "AI220", "CS301"}},
        {"S104", "Shriyansh Negi", {"CS301", "DS240", "DB260", "AI220"}},
        {"S105", "Demo Student", {"MA210", "DB260", "DS240", "CS301"}}
    };

    vector<Course> courses = {
        {"CS301", "Algorithm Design", 4, 2, "Mon 10:00"},
        {"AI220", "Artificial Intelligence", 4, 2, "Tue 11:00"},
        {"DS240", "Data Structures Lab", 3, 2, "Mon 10:00"},
        {"DB260", "Database Systems", 3, 2, "Wed 09:00"},
        {"MA210", "Discrete Mathematics", 4, 1, "Thu 12:00"}
    };

    int creditLimit = 8;
    map<string, Course> courseMap = buildCourseMap(courses);
    map<string, vector<Seat>> graph = buildGraph(students, courses, creditLimit);
    map<string, string> seatOwner;
    map<string, vector<string>> studentCourses;

    cout << "Smart Course Registration System - C++ DAA Algorithm" << endl;
    cout << "Building bipartite graph and running DFS-based matching..." << endl << endl;

    for (const Student& student : students) {
        studentCourses[student.id] = {};
    }

    for (const Student& student : students) {
        while (true) {
            set<string> visitedSeats;
            bool assigned = tryAssign(
                student.id,
                graph,
                seatOwner,
                studentCourses,
                courseMap,
                visitedSeats,
                creditLimit
            );

            if (!assigned || totalCredits(studentCourses[student.id], courseMap) >= creditLimit) {
                break;
            }
        }
    }

    cout << endl << "Final Allocation:" << endl;

    for (const Student& student : students) {
        cout << student.name << " (" << student.id << "): ";

        if (studentCourses[student.id].empty()) {
            cout << "No valid course allocated";
        } else {
            for (const string& courseId : studentCourses[student.id]) {
                cout << courseMap[courseId].title << " ";
            }

            cout << "| Credits: " << totalCredits(studentCourses[student.id], courseMap);
        }

        cout << endl;
    }

    return 0;
}
