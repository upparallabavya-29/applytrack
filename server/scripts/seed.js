import { config } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';
import { User } from '../src/models/User.js';
import { hashPassword } from '../src/utils/password.js';
import { validateRegister } from '../src/validators/auth.validator.js';

const daysFromToday = (days) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const SAMPLE_APPLICATIONS = [
  { company: 'Northwind Labs', role: 'Software Developer Intern', status: 'interview', jobType: 'internship', location: 'Bengaluru (Hybrid)', salaryMin: 25000, salaryMax: 35000, appliedDate: daysFromToday(-12), followUpDate: daysFromToday(2), jobUrl: 'https://example.com/jobs/northwind-intern', notes: 'Technical round scheduled. Revise React hooks and REST design.' },
  { company: 'Bluepeak Systems', role: 'Frontend Engineer', status: 'applied', jobType: 'full-time', location: 'Remote', salaryMin: 600000, salaryMax: 900000, appliedDate: daysFromToday(-6), followUpDate: daysFromToday(5), notes: 'Referred by a college senior.' },
  { company: 'Cedar Analytics', role: 'MERN Stack Developer', status: 'offer', jobType: 'full-time', location: 'Hyderabad', salaryMin: 700000, salaryMax: 850000, appliedDate: daysFromToday(-30), notes: 'Offer received. Reply by Friday.' },
  { company: 'Lumen Health', role: 'Backend Developer Intern', status: 'rejected', jobType: 'internship', location: 'Pune', appliedDate: daysFromToday(-21), notes: 'Feedback: practise more SQL/NoSQL data modelling.' },
  { company: 'Orbit Retail', role: 'Junior Full Stack Developer', status: 'applied', jobType: 'full-time', location: 'Chennai', appliedDate: daysFromToday(-15), followUpDate: daysFromToday(-1), notes: 'No reply yet. Send a follow-up email.' },
  { company: 'Kite Robotics', role: 'React Developer', status: 'wishlist', jobType: 'contract', location: 'Remote', jobUrl: 'https://example.com/jobs/kite-react' },
  { company: 'Harbor Fintech', role: 'Node.js Developer', status: 'interview', jobType: 'full-time', location: 'Mumbai', salaryMin: 800000, appliedDate: daysFromToday(-9), followUpDate: daysFromToday(1), notes: 'HR round done; system design round next.' },
  { company: 'Pinecrest Studios', role: 'UI Engineer Intern', status: 'applied', jobType: 'internship', location: 'Bengaluru', appliedDate: daysFromToday(-3) },
];

const STATUS_PATHS = {
  wishlist: [['wishlist', 0]],
  applied: [['applied', 0]],
  interview: [['applied', 0], ['interview', 4]],
  offer: [['applied', 0], ['interview', 7], ['offer', 20]],
  rejected: [['applied', 0], ['interview', 6], ['rejected', 12]],
};

function sampleHistory({ status, appliedDate }) {
  const start = appliedDate ?? daysFromToday(-2);
  return STATUS_PATHS[status].map(([step, afterDays], index) => ({
    status: step,
    changedAt: new Date(start.getTime() + afterDays * 86_400_000 + (9 + index * 2) * 3_600_000),
  }));
}

async function seed() {
  const { value, errors } = validateRegister({
    name: process.env.SEED_USER_NAME || 'Demo User',
    email: process.env.SEED_USER_EMAIL,
    password: process.env.SEED_USER_PASSWORD,
  });
  if (!value) {
    throw new Error(`Set valid SEED_USER_EMAIL and SEED_USER_PASSWORD in server/.env: ${JSON.stringify(errors)}`);
  }

  await connectDatabase(config.mongoUri, config.mongoDbName);

  const user = await User.findOneAndUpdate(
    { email: value.email },
    { name: value.name, email: value.email, passwordHash: await hashPassword(value.password) },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  await Application.deleteMany({ user: user._id });
  await Application.insertMany(SAMPLE_APPLICATIONS.map((item) => ({ ...item, statusHistory: sampleHistory(item), user: user._id })));

  console.log(`[seed] ${SAMPLE_APPLICATIONS.length} applications created for ${value.email} in "${config.mongoDbName}".`);
}

seed()
  .catch((error) => {
    console.error('[seed] Failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
