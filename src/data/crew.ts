import { publicPath } from '../lib/basePath';

import { crewRecords } from './generated/crew';

import type { CrewMember } from './types';

export type { CrewMember, CrewRecord, CrewRole } from './types';

/** Cast portraits live in public/cast and ship with the site. */
export const crewMembers: CrewMember[] = crewRecords.map((member) => ({
  id: member.id,
  name: member.name,
  role: member.role,
  location: member.location,
  yearsOnSeries: member.yearsOnSeries,
  specialty: member.specialty,
  bio: member.bio,
  quote: member.quote,
  credits: member.credits,
  imageUrl: publicPath(`cast/${member.imageFile}`),
}));
