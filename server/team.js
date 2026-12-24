const { TeamMember } = require('./models/Schemas');

// The bundled roster is the starting point. A member gets a database record
// the first time an administrator edits their profile.
const roster = require('../src/data/team-members.json').map(member => ({ ...member, id: member.slug }));
const bundledMembers = new Map(roster.map(member => [member.id, member]));

async function findMember(slug, ready) {
    const member = bundledMembers.get(slug);
    if (!member || !ready) return member;
    const saved = await TeamMember.findOne({ id: slug }).lean();
    return saved ? { ...member, ...saved } : member;
}

module.exports = { roster, bundledMembers, findMember };
