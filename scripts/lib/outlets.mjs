// Stories from an outlet we no longer read leave the site too, including the 30-day news window and
// the 90-day archive: a feed is removed when its terms don't allow our use, and its headlines and links
// must not stay up. `ok(outlet)` says whether an outlet is still read. A story another outlet we still
// read also reported ("also") stays, under that outlet.
export function keepOutlets(items, ok) {
  const out = [];
  for (const x of items) {
    const also = (x.also || []).filter((a) => ok(a.outlet));
    if (ok(x.outlet)) { out.push(x.also ? { ...x, also } : x); continue; }
    if (!also.length) continue;
    const [lead, ...rest] = also;
    out.push({ ...x, title: lead.title, link: lead.link, outlet: lead.outlet, also: rest });
  }
  return out;
}
