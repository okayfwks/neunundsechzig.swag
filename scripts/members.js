let openedMember = null;

const slugOf = member => member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function linkHtml(link) {
  const icon = icons[String(link.label).toLowerCase()];
  const label = escapeHtml(link.label);
  const face = icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>` : label;
  return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener" aria-label="${label}" title="${label}">${face}</a>`;
}

function pictureHtml(member) {
  if (member.picture) return `<img class="gamerpic" src="${escapeHtml(member.picture)}" alt="">`;
  return `<span class="gamerpic" style="--hue:${members.indexOf(member) * 57}" aria-hidden="true">${escapeHtml(member.name[0])}</span>`;
}

function gamercardHtml(member) {
  const links = (member.links || []).map(linkHtml).join('');
  return `<article class="gamercard"><h3>${escapeHtml(member.name)}</h3>${pictureHtml(member)}<div class="links">${links || 'links soon'}</div></article>`;
}

function buildMembers() {
  const [group, ...crew] = members;
  $('#group-card').innerHTML = gamercardHtml(group);
  $('#screen-members .people').innerHTML = crew.map(member => `<li>${gamercardHtml(member)}</li>`).join('');

  const avatars = members.filter(member => member.embed);
  if (!avatars.length) return $('#screen-members .roster').remove();
  $('#screen-members .menu').innerHTML = avatars.map(member => `<li><button data-go="m/${slugOf(member)}"><svg aria-hidden="true"><use href="#icon-avatar"/></svg>${escapeHtml(member.name)}</button></li>`).join('');
}

function openMember(slug) {
  const member = members.find(candidate => slugOf(candidate) === slug && candidate.embed);
  if (!member) return false;
  if (openedMember === member) return true;

  openedMember = member;
  $('#member-card').innerHTML = gamercardHtml(member);
  $('#member-open').href = member.embed;
  $('#loader').classList.remove('done');
  $('#embed').title = member.name;
  $('#embed').contentWindow.location.replace(member.embed);
  return true;
}

function bindMemberEmbed() {
  $('#embed').addEventListener('load', () => {
    if (openedMember) $('#loader').classList.add('done');
  });
}
