let openedMember = null;

const slugOf = member => member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function linkHtml(link) {
  const icon = icons[String(link.label).toLowerCase()];
  const label = escapeHtml(link.label);
  const attributes = icon ? ` class="has-icon" aria-label="${label}"` : '';
  const svg = icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>` : '';
  return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener"${attributes}>${svg}<span>${label}</span></a>`;
}

function buildMembers() {
  const people = $('#screen-members .people');
  const roster = $('#screen-members .menu');

  for (const member of members) {
    const links = (member.links || []).map(linkHtml).join('');
    const person = document.createElement('li');
    person.innerHTML = `<span class="name">${escapeHtml(member.name)}</span><span class="links">${links || 'links soon'}</span>`;
    people.appendChild(person);
    if (!member.embed) continue;
    const avatar = document.createElement('li');
    avatar.innerHTML = `<button data-go="m/${slugOf(member)}"><span>${escapeHtml(member.name)}</span><span class="enter">enter</span></button>`;
    roster.appendChild(avatar);
  }

  if (!roster.children.length) $('#screen-members .roster').remove();
}

function openMember(slug) {
  const member = members.find(candidate => slugOf(candidate) === slug && candidate.embed);
  if (!member) return false;

  openedMember = member;
  $('#member-name').textContent = member.name;
  $('#member-tag').textContent = member.tag ? '/ ' + member.tag : '';
  $('#member-open').href = member.embed;
  $('#location').textContent = member.name;

  const embed = $('#embed');
  if (embed.getAttribute('src') === member.embed) return true;
  $('#loader').classList.remove('done');
  embed.title = member.name;
  embed.src = member.embed;
  return true;
}

function bindMemberEmbed() {
  $('#embed').addEventListener('load', () => {
    if ($('#embed').getAttribute('src')) $('#loader').classList.add('done');
  });
}
