# Todo for Mum

## Who · What · Why · When · Where

- Who: Mum
- What: Wash dishes, do laundry, and go shopping.
- Why: Mum forgets what she needs to do.
- When: In the morning or when she has a new chore.
- Where: On her phone at home.

## The 4 parts

- Data: The chores on Mum's list and whether each is done. On the first visit, the list starts with the three chores above.
- Display: Mum's list of chores, the filters, and the number of chores left.
- Actions: Mum can add, tick, untick, delete, and filter chores.
- Memory: The browser keeps the chores in localStorage under `todo-app`.

## Done when

- [ ] Wash dishes, Do laundry, and Go shopping appear on the first visit.
- [ ] Mum can add a chore and see it in the list.
- [ ] Mum can tick a chore when it is done and untick it if it still needs doing.
- [ ] Mum can delete a chore from the list.
- [ ] All shows every chore, Active shows unticked chores, and Done shows ticked chores.
- [ ] The counter shows how many unticked chores are left, even when the list is filtered.
- [ ] Tasks are still there after a reload.

## Not now

## Change requests

### 2026-12-09 · Urgent chores

- Who: Mum.
- What: Mark a chore as urgent.
- Why: Urgent and regular chores are mixed together.
- When: In the morning, when Mum checks what to do first.
- Where: On her phone.
- How: A button next to Delete marks a chore as urgent. Urgent chores get a bold banner and appear at the top of the list.

#### Done when

- [ ] Mum can mark a chore as urgent using a button next to Delete.
- [ ] Urgent chores have a bold banner.
- [ ] Urgent chores appear above regular chores.

### 2026-12-09 · Chore due dates and times

- Who: Mum.
- What: Show the date and time each chore is due.
- Why: Mum wants to finish chores by their deadlines.
- When: In the morning, when Mum checks what she needs to do and by when.
- Where: On her phone.
- How: When Mum adds a chore, a calendar and a clock open so she can choose its due date and time. Both appear above the chore name in the chore box.

#### Done when

- [ ] When adding a chore, Mum can choose a due date from a calendar and a due time from a clock.
- [ ] The chosen date and time appear above the chore name in its box.
- [ ] The chosen date and time are still there after a reload.

### 2026-12-09 · Chore order

- Who: Mum.
- What: Show chores in order by due date and time, with urgent chores first.
- Why: Mum can quickly see which chores to do first.
- When: In the morning, when Mum checks her list.
- Where: On her phone.
- How: Urgent chores stay at the top. Below them, regular chores due sooner appear above those due later. For chores due on the same day, the earlier time comes first.

#### Done when

- [ ] Urgent chores appear above regular chores.
- [ ] Among regular chores, those due sooner appear above those due later.
- [ ] When two regular chores are due on the same day, the one due earlier in the day appears first.

### 2026-12-09 · Chore category tabs

- Who: Mum.
- What: Group tasks by type. For example, English homework goes under School and buying milk goes under Shopping.
- Why: Mum wants a neater list that makes it easier to find tasks by type.
- When: When Mum checks her list.
- Where: On her phone.
- How: The main tab shows every chore. A button at the top lets Mum add and name a category tab. Mum can choose or change the colour of each category tab, and its button shows that colour. Tapping a category button shows that category's chores. Every tab uses the same layout, calendar, clock, and sorting rules.

#### Done when

- [ ] Mum can add and name a category tab and choose or change the colour shown on its button.
- [ ] The main tab shows every chore. Tapping a category tab shows the chores in that category. In both views, chores with a category match their tab button colour.
- [ ] Each tab uses the same layout, date and time picker, and sorting rules.
