import { safeJsonRead, safeJsonWrite } from "../utils/dom.js";

const RECENT_KEY = "bare_acts_recent";
const BOOKMARKS_KEY = "bare_acts_bookmarks";
const MAX_RECENT = 20;

function readList(key) {
  const data = safeJsonRead(key, []);
  return Array.isArray(data) ? data.filter((x) => x && x.actId && x.sectionNo !== undefined) : [];
}

export function getRecentList() {
  return readList(RECENT_KEY);
}

export function saveRecentItem(country, act, section) {
  if (!act || !section) return;
  const list = getRecentList().filter(
    (x) => !(x.actId === act.id && String(x.sectionNo) === String(section.section_no))
  );
  list.unshift({
    countryId: country?.id || null,
    actId: act.id,
    actTitle: act.short_name || act.title,
    sectionNo: section.section_no,
    title: section.title,
  });
  safeJsonWrite(RECENT_KEY, list.slice(0, MAX_RECENT));
}

export function clearRecentList() {
  safeJsonWrite(RECENT_KEY, []);
}

export function getBookmarksList() {
  return readList(BOOKMARKS_KEY);
}

export function isSectionBookmarked(actId, sectionNo) {
  return getBookmarksList().some(
    (x) => x.actId === actId && String(x.sectionNo) === String(sectionNo)
  );
}

export function toggleBookmarkItem(country, actData, section) {
  const list = getBookmarksList();
  const exists = list.some(
    (x) => x.actId === actData.id && String(x.sectionNo) === String(section.section_no)
  );
  const next = exists
    ? list.filter((x) => !(x.actId === actData.id && String(x.sectionNo) === String(section.section_no)))
    : [
        {
          countryId: country?.id || null,
          actId: actData.id,
          actTitle: actData.short_name || actData.title,
          sectionNo: section.section_no,
          title: section.title,
        },
        ...list,
      ];
  safeJsonWrite(BOOKMARKS_KEY, next);
  return !exists;
}

export function removeBookmarkItem(actId, sectionNo) {
  const next = getBookmarksList().filter(
    (x) => !(x.actId === actId && String(x.sectionNo) === String(sectionNo))
  );
  safeJsonWrite(BOOKMARKS_KEY, next);
  return next;
}
