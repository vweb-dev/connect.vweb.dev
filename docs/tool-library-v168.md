# Tool library v168

The directory in `assets/tool-pages-v59.js` owns search, filtering, sorting and pagination. Its tool cards and the individual tool toolbar share the existing `connect.tools.bookmarks61` list of tool IDs in browser storage. Bookmarks stay on the current device. The command center and workspace maintain their own saved destinations.

The homepage **All tools** link opens the directory directly. In Quick Actions, use **Browse library** or **Saved tools**. The directory accepts `q`, `category`, `sort=az`, `sort=za` and `saved=1`. A shared link filters the recipient’s own saved tools. It contains no bookmark list.

## Verification

Run local CI and the Connect Quality Gate. On a narrow screen, try a multiword search, a category, alphabetical sorting and the Saved toggle. Refresh and check that the same results remain. Open a saved tool, remove its star, then go back. Check the empty state, reset and keyboard focus after Show more. Verify that the QR, conversion and Academy flows still open.

## Rollback

Revert the v168 feature commit with Git, run the checks and push the revert to main. Verify the restored stylesheet and script URLs and the v167 service worker after an immediate rollback. Leave local bookmarks intact. No database or hosting changes are needed.
