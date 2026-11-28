/**
 * Open (or download) a file whose link has to be fetched from the server first.
 *
 * Browsers block a new tab that is opened AFTER an await, so for "open" we open the tab
 * immediately (while the click is still fresh) and point it at the link once we have it.
 * A download just navigates the current page to a link that sends the file as an attachment.
 */
export const openFileLink = async (getUrl, { download = false } = {}) => {
  const tab = download ? null : window.open('', '_blank');
  try {
    const url = await getUrl();
    if (!url) throw new Error('No link');
    if (download) {
      window.location.assign(url);
    } else if (tab) {
      tab.opener = null;
      tab.location.href = url;
    } else {
      window.location.assign(url); // pop-up blocked: fall back to this tab
    }
  } catch (err) {
    if (tab) tab.close();
    throw err;
  }
};
