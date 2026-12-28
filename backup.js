// ADMIN PAGE: "Download a backup". Saves the site's database content as one file on this computer, table by table, and checks that every row arrived.
// Not included, because the database lets nobody but the member read them: members' own book notes, reflection notes, private dates and reminder choices, and answers given anonymously. Also not included: passwords and uploaded photos.
// When a new table is added to the database, add it to TABLES (name: the column(s) that make a row unique).
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("ov-backup");
  if (!box || !D || !D.READY) return;
  var TABLES = {
    site_settings: "key", profiles: "id", member_onboarding: "user_id", membership_applications: "id", profile_questions: "id", profile_answers: "user_id,question_id",
    programs: "id", events: "id", registrations: "id", testimonials: "id", articles: "id", products: "id",
    quotes: "id", votd_day: "day", library_books: "slug", weekly_quote: "week_key", songbook: "id", temple_program: "id",
    courses: "id", course_modules: "id", course_lessons: "id", course_blocks: "id", course_lesson_faqs: "id", course_quizzes: "id", course_questions: "id", course_question_options: "id",
    course_groups: "id", course_group_members: "group_id,user_id", course_enrolments: "id", course_cohorts: "id", course_cohort_teachers: "cohort_id,user_id", course_cohort_students: "cohort_id,user_id",
    course_module_unlocks: "cohort_id,module_id", course_lesson_progress: "id", course_quiz_attempts: "id", course_attempt_answers: "id", course_practice_logs: "id", course_submissions: "id",
    course_questions_inbox: "id", course_lesson_feedback: "id", course_reviews: "id", course_certificates: "id"
  };
  var PAGE = 1000, REMIND_DAYS = 30, KEY = "backup_last";
  box.innerHTML = '<h3 class="adm-sub">Backup</h3><div class="adm-panels"><section class="adm-panel"><p id="bu-last" class="adm-help">Checking when the last backup was made...</p>' +
    '<p><button type="button" class="button secondary" id="bu-go">Download a backup</button></p><p id="bu-stat" class="adm-help" role="status"></p>' +
    '<p class="adm-help">It holds members\' names and contacts, so keep it private. Uploaded photos, passwords, members\' private notes and anonymous answers are not in it.</p></section></div>';
  var last = document.getElementById("bu-last"), go = document.getElementById("bu-go"), stat = document.getElementById("bu-stat");

  function showLast(iso) {
    var t = iso ? Date.parse(iso) : NaN;
    if (isNaN(t)) { last.innerHTML = "<strong>No backup has been made yet.</strong> The free database does not keep one for you."; return; }
    var days = Math.floor((Date.now() - t) / 864e5), when = new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    last.innerHTML = days >= REMIND_DAYS ? "<strong>Time for a new backup.</strong> The last one was on " + when + ", " + days + " days ago." : "Last backup: " + when + ". Make a new one every month, and before big changes.";
  }
  D.client.from("site_settings").select("value").eq("key", KEY).then(function (r) {
    if (r.error) { last.textContent = "The date of the last backup could not be read."; return; }
    showLast(r.data && r.data[0] && r.data[0].value);
  });

  // all rows of one table, a page at a time, in a fixed order so that no row is missed or taken twice
  function whole(name) {
    var rows = [];
    function page(total) {
      var q = D.client.from(name).select("*", rows.length ? undefined : { count: "exact" });
      TABLES[name].split(",").forEach(function (c) { q = q.order(c); });
      return q.range(rows.length, rows.length + PAGE - 1).then(function (r) {
        if (r.error) throw new Error(r.error.message);
        if (total == null) total = r.count;
        rows = rows.concat(r.data);
        if (rows.length < total && r.data.length) return page(total);
        if (rows.length !== total) throw new Error("only " + rows.length + " of " + total + " rows arrived");
        return rows;
      });
    }
    return page(null);
  }
  go.addEventListener("click", function () {
    var names = Object.keys(TABLES), out = {}, count = {}, bad = [], n = 0, sum = 0, now = new Date();
    go.disabled = true;
    function next() {
      if (n >= names.length) return finish();
      var t = names[n]; stat.textContent = "Saving " + (n + 1) + " of " + names.length + "...";
      return whole(t).then(function (rows) { out[t] = rows; count[t] = rows.length; sum += rows.length; }, function (e) { bad.push(t + " (" + e.message + ")"); }).then(function () { n++; return next(); });
    }
    function finish() {
      var file = "iskcon-juja-backup-" + now.toISOString().slice(0, 10) + (bad.length ? "-INCOMPLETE" : "") + ".json";
      var a = document.createElement("a"), url = URL.createObjectURL(new Blob([JSON.stringify({ made: now.toISOString(), complete: !bad.length, missing: bad, rows: count, tables: out })], { type: "application/json" }));
      a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      go.disabled = false;
      if (bad.length) { stat.textContent = "This backup is NOT complete. Please try again. Not saved: " + bad.join("; "); return; }
      stat.textContent = "Done: " + sum + " rows from " + names.length + " tables, saved as " + file + " in your Downloads folder.";
      showLast(now.toISOString());
      return D.client.from("site_settings").upsert([{ key: KEY, value: now.toISOString() }]).then(function (r) { if (r.error) stat.textContent += " (The date could not be recorded, so the reminder will not know about it.)"; });
    }
    next();
  });
})();
