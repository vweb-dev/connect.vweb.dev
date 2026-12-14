# Connect workspace v167

The home page puts search first and groups ten common destinations into a single navigation grid. The grid uses normal links so it remains useful before JavaScript loads. Recent pages still appear after the grid. The header retains search and the footer provides a second entry to the command center.

## Visual direction

The existing artwork in `assets/connect-visuals/` provides the references. Home and Studios set the dark background and mint highlights. Academy and Apps guide the spacing around illustrated content. Service Build and Service Automation supply the warm accents and depth. Keep the existing typefaces, use the gold action color for search and reserve motion for hover feedback. Narrow layouts prioritize search and illustrated shortcuts.

## Release checks

Run `scripts/local-ci.ps1` and the Chromium workflow. Check the home page at 320, 390, 768, 1024 and 1366 CSS pixels. Confirm the grid fits without horizontal scrolling. With reduced motion enabled, check that hovering a shortcut does not animate it. Use the following checks in a fresh browser session.

1. Type “qr wifi” in home search. Press Down and Escape. Focus should return to the search input.
2. Press Ctrl+K or Cmd+K. Only one dialog should appear. Escape should close it and restore focus.
3. Tap PDF tools. Results should stay open until a selection or outside tap.
4. Open QR Studio from the grid. Check browser Back and the compact sidebar.
5. After service worker activation, verify the v167 cache includes the workspace stylesheet. Reload the home page offline and check the shortcuts.

## Rollback

Revert the v167 feature commit on main with Git revert. Preserve any later documentation or user changes. Run the same checks before pushing the revert through the existing production workflow. Verify that the live HTML, JavaScript URLs and service worker match the restored revision. For an immediate rollback to v166, confirm the worker activates the v166 cache in a fresh session and an existing tab after reload. No database changes or hosting configuration changes are required.
