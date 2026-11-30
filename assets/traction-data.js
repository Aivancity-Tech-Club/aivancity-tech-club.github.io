/* THE TRACTION NUMBERS shown on /traction.
   Organizers: add a line to EVENTS after each Thursday, or update WINDOW every two weeks, then open a pull request.
   Every change to this file is public in the site's GitHub history, which is what makes the numbers hard to tamper with:
   https://github.com/Aivancity-Tech-Club/aivancity-tech-club.github.io/commits/main/assets/traction-data.js

   Only numbers a person counted go here. Never put names, emails or phone numbers in this file (the repository is public).

   EVENTS  : one line per event. attended = people who came. registered = online sign-ups (leave out when unknown).
   WINDOW  : the newer count "people helped" over a period =
             people who attended + people who acted on an opportunity we shared + people who joined an activity on the website,
             each person counted once.
   IMPACT  : the Member Feedback Form results. */
window.TRACTION = {
  updated: '2026-11-30',
  events: [
    { date: '2026-10-22', label: 'Halloween event',       label_fr: 'Soirée Halloween',      attended: 7 },
    { date: '2026-10-29', label: 'Today at Apple outing', label_fr: 'Sortie Today at Apple', attended: 9 },
    { date: '2026-11-12', label: 'Thursday event',        label_fr: 'Événement du jeudi',    attended: 8, registered: 19 }
  ],
  window: {
    from: '2026-11-16', to: '2026-11-29', helped: 13,
    attended: 8, opportunities: 3, activities: 2
  },
  impact: {
    testers: 10, from: '2026-10-19', to: '2026-10-25',
    usefulness: 7.3, satisfied: 9, moreInvolved: 9
  },
  history: 'https://github.com/Aivancity-Tech-Club/aivancity-tech-club.github.io/commits/main/assets/traction-data.js'
};
