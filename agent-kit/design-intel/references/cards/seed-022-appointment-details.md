---
id: seed-022
title: Appointment details and privacy
source: Original pattern study (2026-12-26)
primary: forms
tags: [archetype:health, pattern:calendar]
quality: 8
captured_by: Banger library
---

## What it is
A patient checks a booking and chooses whether reminders can show visit details.

```text
Tue 9 Feb · 14:30 local time
Clinic entrance B
Reminder preview: Appointment tomorrow
[Change reminder]  [Reschedule]
```

## Why it works (principles)
1. Show the full date, local time and location together so the patient can check all three before travelling.
2. Preview the notification before enabling it. Keep sensitive details hidden by default.
3. Keep the existing booking until a replacement slot is confirmed.

## Measurable traits (prototype targets)
Allow 48 px controls and two lines for location. Test long clinic names and changed time zones.

## Transferable principles (what we borrow)
Let patients preview what appears on a shared device.

## Do NOT copy
The sample values or wording. Use the actual product data and local terminology.

## Good for
Clinic and service bookings whose reminders may be read on a shared device.

## Not good for
Emergency triage or clinical diagnosis.
