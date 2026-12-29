# Day boundary

CadenceDay.read() and complete(displayedDay) return promises of {day: string, completed: boolean}. Only a matching device day permits insertion. Duplicate and stale commands return current state. Failed storage rejects, leaving retry available. The native widget uses the same store and date parameter. Invalidate widgets after commit and reread the app on resume.
