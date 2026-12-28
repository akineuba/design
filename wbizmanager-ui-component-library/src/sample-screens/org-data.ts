import type { OrgPerson } from '../components/OrgNavigator/OrgNavigator';
import type { Tone } from '../utils/tones';

/** Sample org for the HR overview: 53 people in 7 departments, 11 with no working supervisor. */
export type OrgFlag = 'asked' | 'leave' | 'joined' | 'locked';
export type OrgFilter = 'all' | 'nosup' | OrgFlag;
export const orgFilters: { value: OrgFilter; label: string; tone: Tone }[] = [
  { value: 'all', label: 'Everyone', tone: 'brand' },
  { value: 'nosup', label: 'No working supervisor', tone: 'amber' },
  { value: 'asked', label: 'Asked for leave', tone: 'violet' },
  { value: 'leave', label: 'On leave today', tone: 'sky' },
  { value: 'joined', label: 'Joined since 29 Sep', tone: 'green' },
  { value: 'locked', label: 'Can’t sign in', tone: 'rose' },
];
const flagTag: Record<OrgFlag, { label: string; tone: Tone }> = {
  asked: { label: 'Asked for leave', tone: 'violet' },
  leave: { label: 'On leave today', tone: 'sky' },
  joined: { label: 'Joined since 29 Sep', tone: 'green' },
  locked: { label: 'Can’t sign in', tone: 'rose' },
};

export type OrgRow = OrgPerson & { flags: OrgFlag[] };
export const orgTop = { name: 'Olu Bankole', title: 'CEO' };

const first = ['Tunde', 'Bisi', 'Kemi', 'Ifeanyi', 'Uche', 'Nneka', 'Segun', 'Yemi', 'Aisha', 'Bola', 'Chidi', 'Dayo', 'Efe', 'Funmi', 'Gbenga', 'Hauwa', 'Ike', 'Jide', 'Kelechi', 'Lola', 'Mide', 'Nkem', 'Obinna', 'Ope', 'Rotimi', 'Sade', 'Temi', 'Uju', 'Wale', 'Yinka', 'Zara', 'Adaeze', 'Babatunde', 'Chinedu', 'Damilola', 'Ebuka'];
const last = ['Okonkwo', 'Balogun', 'Adebayo', 'Lawal', 'Ogunleye', 'Nwachukwu', 'Afolabi', 'Bakare', 'Chukwu', 'Danladi', 'Ekwueme', 'Garba', 'Idowu', 'Jimoh', 'Kalu', 'Mohammed', 'Nnamdi', 'Popoola', 'Salami', 'Taiwo', 'Umeh', 'Yusuf', 'Oyelaran'];
let n = 0;
const nm = () => { const i = n++; return `${first[i % first.length]} ${last[(i * 7) % last.length]}`; };

export const org: OrgRow[] = [];
const add = (p: Omit<OrgRow, 'id' | 'flags' | 'tags'> & { flags?: OrgFlag[] }) => {
  const flags = p.flags ?? [];
  const id = `e${org.length}`;
  org.push({ ...p, id, flags, tags: flags.map((f) => flagTag[f]) });
  return id;
};

// Engineering 35
const eng = add({ name: 'Tobi Adeyemi', group: 'Engineering', title: 'Head of Engineering', flags: ['asked'] });
([['Grace Nwosu', 'Front-end', 9], ['Ibrahim Sule', 'Back-end', 9], ['Zainab Bello', 'Mobile', 6]] as const).forEach(([lead, team, k], t) => {
  const l = add({ name: lead, group: 'Engineering', managerId: eng, title: `${team} lead`, flags: t === 0 ? ['asked'] : [] });
  for (let i = 0; i < k; i++) {
    const flags: OrgFlag[] = [];
    if (i % 3 === 2) flags.push('joined');
    if (t === 1 && i < 2) flags.push('leave');
    const name = t === 0 && i === 2 ? 'Daniel Okon' : t === 2 && i === 0 ? 'Halima Garba' : nm();
    add({ name, group: 'Engineering', managerId: l, title: `${team} engineer`, flags });
  }
});
for (let i = 0; i < 7; i++) add({ name: nm(), group: 'Engineering', title: 'Engineer', noSupervisor: true });
// Product Management 11
const prod = add({ name: 'Amaka Nnaji', group: 'Product Management', title: 'Head of Product' });
const pl = add({ name: 'Seyi Ola', group: 'Product Management', managerId: prod, title: 'Group product manager' });
for (let i = 0; i < 7; i++) add({ name: nm(), group: 'Product Management', managerId: pl, title: 'Product manager', flags: i < 3 ? ['joined'] : [] });
for (let i = 0; i < 2; i++) add({ name: nm(), group: 'Product Management', title: 'Product analyst', noSupervisor: true });
// Smaller departments
const data = add({ name: 'Musa Danjuma', group: 'Data', title: 'Data lead' });
add({ name: nm(), group: 'Data', managerId: data, title: 'Data analyst', flags: ['joined'] });
const ops = add({ name: 'Ngozi Okeke', group: 'Operations', title: 'Operations manager' });
add({ name: 'Emeka Obi', group: 'Operations', managerId: ops, title: 'Operations officer', flags: ['locked'] });
add({ name: 'Femi Ade', group: 'Corporate Sales', title: 'Sales manager', noSupervisor: true, flags: ['leave'] });
add({ name: 'Chioma Eze', group: 'Finance', title: 'Accountant', flags: ['leave'] });
add({ name: 'Kunle Bello', group: 'HR', title: 'HR business partner', noSupervisor: true });

export const orgMatch = (f: OrgFilter) => (p: OrgPerson) => {
  const r = p as OrgRow;
  return f === 'all' || (f === 'nosup' ? !!r.noSupervisor : r.flags.includes(f));
};
export const orgCount = (f: OrgFilter) => org.filter(orgMatch(f)).length;
