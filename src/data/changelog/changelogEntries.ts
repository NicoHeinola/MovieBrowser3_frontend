import type { ChangelogEntry } from '@/interfaces/changelog/ChangelogEntry';

import { ChangelogChangeType } from '@/enums/changelog/ChangelogChangeType';

/**
 * Every version, newest first. The top entry may be the next, unreleased version (`date: null`): its lines collect
 * there until the release dates it, and the changelog page lists them as upcoming. Users who have not seen a released
 * version get the "What's new" popup on their next visit.
 */
export const changelogEntries: ChangelogEntry[] = [
  { version: '3.1.1', date: null, changes: [] },
  {
    version: '3.1.0',
    date: '2026-12-27',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: '"Find torrents" works on a new show before it is saved. The torrents come back to the open show.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: '"Find torrents" in the show editor picks the site that suits the show, not the last used one.',
        details: ['Anime open nekoBT, and shows with an IMDb link open The Pirate Bay.'],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Torrents in the show editor have a "Pick files" button, and say whether their files are picked.',
        details: ['Creating a show warns when an added torrent has no picked files, as nothing would download.'],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Discover adds new shows through the show editor, where you find torrents for them.',
        details: [
          '"Add to library" replaces "Add to new show", and "Find torrents" for titles not in the library.',
          '"Add to existing show" is now called "Add to a show I have".',
          'A new show that you only filled in from a link closes without asking about unsaved changes.',
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Checked torrents have their own buttons above the list, which replace the Actions menu.',
        details: ['While torrents are checked, the download buttons on the rows are off, so you add the checked ones.'],
      },
      {
        type: ChangelogChangeType.Removed,
        text: 'The "Create a show from this" button on torrents, which left the torrent out of the new show.',
        details: ['Use "Download into a show" and pick "New show" instead.'],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Discover details show scores out of 10, such as 7.4/10, instead of out of 100.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Categories and tags can be merged, to clear up typos and duplicates.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Videos on show and Discover cards play with sound.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The home page banner video always plays with sound, instead of starting muted with a volume button.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Category and tag fields always show a button to add a new one.',
      },
      {
        type: ChangelogChangeType.Added,
        text: "Discover shows last season's anime in a new row, and can list any earlier season.",
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'A new show from a link now adds its missing categories on save, instead of only listing them.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Files can be picked again after switching to another torrent in the file picker for episodes.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'The home page banner video stops when you scroll past it.',
      },
      {
        type: ChangelogChangeType.Removed,
        text: "The volume button on the home page banner. Set the volume in a show's drawer instead.",
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'AniList, Cinemeta and nekoBT pagers show a "?" for more pages and keep the ones you have seen.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: "Admin pages no longer complain that qBittorrent can't be used when they don't need it.",
      },
    ],
  },
  {
    version: '3.0.0',
    date: '2026-12-13',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'A Discover page for admins suggests anime, series and movies to add to the library.',
        details: [
          'Anime come from AniList: trending, this season, next season, popular and top rated.',
          'Series and movies come from IMDb: popular now, new this year and top rated.',
          'Hovering a card plays its trailer, and a bookmark marks the titles already in the library.',
          'Search, genre filters and "See all" on a list open a grid with pages.',
          'Anime also filter by season and start year.',
          'Clicking a title opens its details: trailer, facts, cast, links to its pages and related titles.',
          '"Find torrents" searches nekoBT for anime and The Pirate Bay for the rest, and downloads into a new show.',
          'A title already in the library downloads into its show, and "Edit show" opens its editor.',
          '"Add to new show" opens a new show filled in from the title.',
          '"Add to existing show" downloads a new season into a show you have, and remembers its title.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The Torrents page can search for movies and TV too.',
        details: [
          'The Pirate Bay results list in the app, like nekoBT, and download into a show the same way.',
          'The Pirate Bay filters pick movies, TV or other video, and can hide untrusted uploaders.',
          'Without a search term, it lists the most seeded videos.',
          'A result that names its IMDb page can start a new show, filled in from that page.',
          '1337x is there too. Its searches open on the 1337x site, in a new tab.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The show editor has a "Find torrents" button, which opens the Torrents page for that show.',
        details: [
          'The page opens in a new tab, so unsaved changes in the editor stay.',
          "It searches for the show's title, and a banner names the show the torrents go into.",
          'Download buttons add to that show without asking. The tab then closes, and the editor has the torrents.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Several torrents can be checked in the nekoBT and The Pirate Bay results, to download them at once.',
        details: [
          'The Actions menu downloads the checked torrents into a show.',
          'Torrents stay checked across pages and searches.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Downloads are easier to follow and repair.',
        details: [
          'The show editor shows how far its torrents have downloaded, with their speed and time left.',
          'Importing downloads show how many of their files are in place.',
          'The Torrents link shows a dot while downloads are moving, and its Downloads tab shows how many.',
          'A button in the Downloads tab checks which files are really there, and starts what is missing.',
          'Adding a torrent that was added before does the same, instead of only opening it.',
          'A download can be cancelled while its files are imported.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Discard in the show editor offers to cancel the torrents added there that no show uses yet.',
        details: ['Leaving a new show offers it too.'],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'AniList and IMDb work as sources for shows.',
        details: [
          'A new show can be filled in from an AniList anime page or an IMDb title page.',
          'Anime can be searched on AniList to add a link to a season or movie.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Seasons and movies can have several links, each with a tag such as "Trailer".',
        details: [
          'The show editor has an "Add link" button on each season or movie, for up to 20 links.',
          'A new link guesses its tag from its site, such as "MyAnimeList" for a myanimelist.net page.',
          'You can also pick another tag, or type a new one.',
          'The show drawer has a button for each link of the selected season or movie.',
          'The Shows page has an "Entry link tags" tab to add, rename and delete the tags.',
          'A click on the use count of a tag there lists the shows with that tag.',
          'The Shows page filters can include or leave out shows by link tag, such as shows without a MAL link.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Categories work like the other tags now, and every tag can have an icon.',
        details: [
          'A new tag typed in a tag field opens a small dialog for its name and icon.',
          "The tags tabs show each tag's icon. A click on it changes the tag's name and icon.",
          "Website cards and the show drawer's link buttons show the icons.",
          'The show editor and the Home section dialog can make a new category.',
          'The Categories tab has search, use counts and renaming. A click on a use count lists its shows.',
          'The category filter shows how many shows have each category.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The admin area is quicker to get around.',
        details: [
          "Hovering a link in the top bar lists its page's tabs, to open one straight away.",
          'The admin area has the search field too, with Ctrl+K. A show opens in its editor.',
          'Enter lists the matching shows on the Shows page.',
          'The search also finds admin pages and tabs by name: "backups" opens the Backups tab of Settings.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins can check for updates from the changelog page.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The show editor shows when a title, name or web address is too long, before you save.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The admin area has 7 links instead of 8, and each page holds one subject.',
        details: [
          'Categories are a tab of the Shows page.',
          'The new Home page holds the default banner media and the Home sections.',
          'Downloads are a tab of the Torrents page.',
          'The download client and the users are tabs of the Settings page.',
          'The torrent sites are a list beside the search, instead of tabs.',
          'The open tab is in the address, so a reload, a link or Back opens the same tab.',
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The nekoBT results give the torrent names more room.',
        details: [
          'Seeders, leechers and downloads have icons as column titles instead of words, with the name in a hint.',
          'Rows show "Download into a show", "Create a show from this" and "More options", not six buttons.',
          'What the badges mean is a list beside the results, instead of a section above them.',
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Downloads reach episodes much faster, at once on the same drive, instead of always being copied.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The folder that holds all videos is now called the video base folder, instead of the video folder.',
        details: ['Moving it to another drive is much faster.'],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'A bookmarked search from before no longer filters by its categories.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The video file check now reads missing episode lengths too, so the separate length scan is gone.',
        details: [
          'The video file scan is now called a check everywhere, instead of a scan.',
          'Lengths are kept while a drive is away, instead of being forgotten.',
          'The show editor checks the video files of one show and says what it found.',
          'There is no button to read all lengths again. A replaced file is still read again on its own.',
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Website, user and show template dialogs explain fields with a help icon, not text under the field.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Tables show a loading bar under their headers instead of placeholder rows.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: '"Preview on home" shows the real home banner, with its volume control, instead of a silent copy of it.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'The Torrents page opens and changes pages without lagging.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Importing downloads is more reliable.',
        details: [
          'Many imports no longer hold up watch progress, new downloads and checks.',
          'An import cut off by a restart starts over, instead of failing every time after.',
          'One file that fails to import no longer holds back the other files of its torrent.',
        ],
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'An upload while the video drive is not connected is refused, instead of saving it in the wrong place.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'The same error message no longer shows several times at once.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'The "No videos available." message for the home banner looks like all other messages.',
      },
      {
        type: ChangelogChangeType.Removed,
        text: 'The "+ MAL" button on the Shows page. Add new titles from the Discover page.',
      },
      {
        type: ChangelogChangeType.Removed,
        text: 'The "Value" field of categories.',
        details: ['A show from a MAL or nekoBT page now gets the categories named like its genres.'],
      },
      {
        type: ChangelogChangeType.Removed,
        text: 'The command that imported shows from MovieBrowser2.',
      },
    ],
  },
  {
    version: '2.4.0',
    date: '2026-11-23',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'Password fields have an eye button that shows or hides what you typed.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins can search anime torrents on the new Torrents page.',
        details: [
          'Results come from nekoBT, biggest first, with release groups, languages, quality and batches marked.',
          'Each torrent has its magnet link, .torrent file and nekoBT page one click away.',
          'A help section explains what each badge means.',
          'Filters narrow the results by level, source, codec, audio language, batches, translation and hardsubs.',
          'Searches start on Japanese audio, with hardsubs and machine translations hidden.',
          'A nyaa tab opens the same search on nyaa, with its own categories, filters and the mirror you picked last.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'A new show can be filled in from a link to its nekoBT or MyAnimeList page.',
        details: [
          'Titles, description, banner, cover and categories are filled in for you to check.',
          'Torrents with a nekoBT page have a "Create a show from this" button that opens the filled-in editor.',
          'The shows page has a "+ MAL" button: search MyAnimeList and pick an anime to open the filled-in editor.',
          'The new show editor has a "Fill from a link" button for pasting a nekoBT or MyAnimeList link yourself.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Seasons and movies can link to an outside page, such as their MyAnimeList page.',
        details: [
          'The show editor has a link field on each season or movie, with a button that searches MyAnimeList for it.',
          'A show filled in from a link starts with its first season linked to that page.',
          "The show drawer has a button that opens the selected season's or movie's page.",
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins can download torrents straight into shows through their own qBittorrent.',
        details: [
          'Settings and the setup wizard connect to qBittorrent and pick the folder it downloads into.',
          'Torrents have a "Download into a show" button: pick an existing show or start a new one.',
          'In the show editor, "Add from torrent" turns picked files into episodes. Video files start picked.',
          'An episode can take a file from the torrent too, such as a better release of its video.',
          'The show editor has an "Add torrent" button for a magnet link from any site, such as nyaa.',
          'A show can take files from several torrents. Its editor lists every torrent it still waits for.',
          'Only the picked files download, starting when the show is saved. Each episode shows where its file stands.',
          'Deleting a show removes its downloads, and deleting an episode stops downloading its file.',
          'The new Downloads page lists every download with its progress, speed and time left, and cancels them.',
          'Finished files are copied into their episodes within a minute, ready to play. A failed copy can be retried.',
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The settings page is split into tabs: Videos, Downloads, Home banner and Backups.',
      },
    ],
  },
  {
    version: '2.3.0',
    date: '2026-11-22',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'Playing an episode sets its season or movie to Watching, unless you already completed it.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The top bar has a "Surprise me" dice that opens a random show you haven\'t watched.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The home banner plays its videos with sound, with a volume control in its corner.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The show drawer and the home banner remember your volume and mute choice in this browser.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Episodes know how long they are, read from their video files in the background.',
        details: [
          "The show drawer shows each episode's length.",
          "The show editor shows each episode's length and the show's total runtime.",
          'The dashboard shows the total runtime of every video.',
          'Uploaded videos get their length on their own.',
          'Settings can read the missing lengths, and the show editor can read one show again.',
        ],
      },
    ],
  },
  {
    version: '2.2.1',
    date: '2026-11-16',
    changes: [
      {
        type: ChangelogChangeType.Fixed,
        text: "The update notice shows the app's version, not the server's.",
      },
    ],
  },
  {
    version: '2.2.0',
    date: '2026-11-16',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'The database is backed up automatically once a day and before each update.',
        details: [
          'Settings lists the backups with their dates and sizes.',
          'Back up now from Settings, which says why when backing up fails.',
          'Copy the command that restores a backup.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Move episodes to another season or movie in the show editor.',
        details: [
          "Pick the entry from the episode's move menu.",
          'The episode keeps its video file and watch progress.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'While a show saves, the save bar shows its progress.',
        details: ['Episodes saved and video uploaded so far, out of the total.', 'An estimate of the time left.'],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Changing the video folder moves the videos in the background and shows how far the move is.',
        details: [
          'The progress shows in Settings and in the setup wizard, also after leaving the page and coming back.',
          'If the move fails, the videos are moved back and the folder stays as it was.',
          'Editing shows and episodes, playing videos and scanning video files wait until the move is done.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The VLC path must point to vlc or vlc.exe.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The video file scan in Settings shows its progress with a bar and says when every file was found.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Usernames ignore case when you log in.',
        details: ['Two users can no longer have names that differ only by case.'],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The show preview video is muted when you start watching the show, keeping your own volume choice.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The "See all results" button in the show search is rounded to match the search menu.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: "The only admin can no longer lose admin rights, so there's always someone who can manage the app.",
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Settings can no longer be read without logging in.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: "Adding a removed episode's video file to another entry in the same save no longer loses the file.",
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Saving a show again after a failed save no longer uploads the video files that already went through.',
      },
    ],
  },
  {
    version: '2.1.0',
    date: '2026-11-08',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'Entries are marked completed when you reach the end of their last episode.',
        details: ['Watch status changes show up right away in every open tab.'],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'See how much space your videos take.',
        details: [
          'The dashboard shows the total size of all video files.',
          'A storage chart shows used and free disk space and how much each show takes.',
          'The show editor shows the size of the show, each season and each episode.',
          'The video file check is now "Scan video files" in the settings and measures file sizes too.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Dashboard counts open their admin page: shows, websites, users, or shows with missing episode files.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'New notifications show instantly when many are on screen: the oldest ones make room.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Error and warning notifications stay on screen longer so long messages are easier to read.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins can drag video files from a file explorer onto a show entry to add them as episodes.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'No list reloads or reshuffles anymore when you play a show whose video file is missing.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins edit and add shows on a page of their own instead of in a dialog.',
        details: [
          'Each show has its own link, so a reload keeps it open.',
          'The header previews the title, images and categories as you type.',
          'A side menu jumps between sections and marks the ones with fields to fix.',
          'Leaving or discarding with unsaved changes asks first, and Ctrl+S saves.',
          'While saving, it shows which episode is uploading.',
        ],
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'In Firefox, floating buttons and bars stay visible while a dialog is open.',
      },
    ],
  },
  {
    version: '2.0.0',
    date: '2026-11-07',
    changes: [
      {
        type: ChangelogChangeType.Changed,
        text: 'Your watch progress on the episode you are watching now updates every 5 seconds instead of every 30.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Missing video files are found and flagged.',
        details: [
          'Admins can filter shows with episodes that have no video file, or whose video file is gone.',
          'Episodes without a video file show a "No video file" label in the show drawer and the edit dialog.',
          'The admin dashboard shows how many episode files are missing.',
          'They are looked for once a day, or right away with a button in Settings.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Show search has more ways to find shows.',
        details: [
          'It also checks descriptions, categories, season and movie names, and can mix words from each.',
          'Filter by the status of a whole show or any entry. The new Mixed option finds partly watched shows.',
          "Filter by a show's minimum and maximum episode count.",
          'Completed shows no longer appear in the Random row, and the search page hides them by default.',
          'Show pages fit the number of shows per page to your screen, so a full page fills the screen.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The home page banner reacts more.',
        details: [
          'It goes back to normal a while after you stop hovering a latest show.',
          'It changes on its own when there are several default images.',
        ],
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Preview the home page backgrounds and videos, with or without the latest shows and navigation bar.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Continue watching cards show a loader while the video player opens.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Reordering the frontpage categories confirms when the new order is saved.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Dragging a row to the edge of a long list scrolls the list.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Error messages from the server appear in your language.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Long updates on the changelog page are shortened, with a "Read more" button to show the rest.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'First-time setup has a new centered look.',
        details: [
          'Its last step takes you straight to the home page.',
          'It suggests a video folder on a Windows drive, so VLC can open your videos.',
          'The "Save anyway" button is gone. Only paths that pass the check are saved.',
          String.raw`Windows paths such as G:\Videos are no longer accepted. Use /mnt/g/Videos instead.`,
        ],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The app has a new glass look.',
        details: ['The login page, side drawers, menus and dropdowns.', 'Main buttons look the same across the app.'],
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Videos in the show editor and settings open a muted preview when clicked, instead of playing in place.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The show drawer has smaller season cards, and its buttons fit their text on smaller screens.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The loading bar at the top is thicker and shows on every page, including login and setup.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'Loading placeholders only appear when a page takes a moment to load, so fast pages no longer flicker.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Videos open in VLC when a show, entry or episode name ends in a dot or has characters Windows forbids.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Your next search or filter reflects a watch status you just changed, instead of up to a minute later.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: '"Add another" buttons in the show editor no longer sit right against the items above them.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Editing a show no longer fails when the app is opened from another device on the network.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Button text and icons are no longer oversized in the installed app.',
      },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-11-03',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'Episodes continue where you stopped in VLC. The arrow on the resume button plays from the start.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The episode you are watching shows how far in you are, and updates live while VLC plays.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admins see an "Update available" button when a new version is out, with the update command and links.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'The "What\'s new" popup no longer appears the first time you sign in.',
      },
      {
        type: ChangelogChangeType.Fixed,
        text: 'Show search finds titles regardless of upper and lower case.',
      },
      {
        type: ChangelogChangeType.Changed,
        text: 'The version in the top left shows the version you are running.',
      },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-03',
    changes: [
      {
        type: ChangelogChangeType.Added,
        text: 'Home page with the latest shows on a banner that plays trailers or shows backgrounds.',
      },
      { type: ChangelogChangeType.Added, text: 'Category rows on the home page, chosen by admins.' },
      {
        type: ChangelogChangeType.Added,
        text: 'Show search with sorting and filters for categories, watch status and previews.',
      },
      { type: ChangelogChangeType.Added, text: 'Search, filters and sorting are kept in the page URL.' },
      { type: ChangelogChangeType.Added, text: 'Quick show search in the top navigation, focused with Ctrl+K.' },
      {
        type: ChangelogChangeType.Added,
        text: 'Show cards play a preview on hover and show your watch status and the full title.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Show drawer with the trailer, seasons, episodes and related shows in collapsible sections.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'The show drawer opens on the season you last watched, marked with a play icon, with its episodes ready.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Episodes match their progress color: watched ones are green and the one you last watched is blue.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Start or continue watching a show, season or episode, with your progress saved as you watch.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Watch statuses (watching, plan to watch, completed, on hold, dropped) for seasons or whole shows.',
      },
      { type: ChangelogChangeType.Added, text: 'The app is available in English and Finnish.' },
      {
        type: ChangelogChangeType.Added,
        text: 'First-time visitors are asked which language to use, and the account menu switches it later.',
      },
      { type: ChangelogChangeType.Added, text: 'Profile page for changing your username and password.' },
      { type: ChangelogChangeType.Added, text: 'Changelog page and a "What\'s new" popup after each update.' },
      {
        type: ChangelogChangeType.Added,
        text: 'New admins get a short setup that picks the video folder and finds VLC, so videos play right away.',
      },
      { type: ChangelogChangeType.Added, text: 'Admins can run the setup again from the Settings page.' },
      {
        type: ChangelogChangeType.Added,
        text: 'Admin dashboard with stats, favorite websites and recently added shows.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admin show editing: details, seasons and movies, episodes from files, categories and related shows.',
      },
      {
        type: ChangelogChangeType.Added,
        text: 'Admin category management, including which categories appear on the home page.',
      },
      { type: ChangelogChangeType.Added, text: 'Admin website management with tags and favorites.' },
      { type: ChangelogChangeType.Added, text: 'Admin user management with search and filters.' },
      {
        type: ChangelogChangeType.Added,
        text: 'Admin settings for home banner videos and backgrounds, and video playback paths.',
      },
    ],
  },
];
