# Requested work

- [x] Add fixed bottom-right call (+998 95 746 11 11) and Telegram contact buttons using the footer links; desktop/mobile visibility and Telegram opening verified without runtime errors.

- [x] Replace the home image and header/footer logo with the uploaded images; desktop/mobile loaded and inspected, no horizontal overflow.
- [x] Harden admin login: dedicated saved credentials, no source-code fallbacks, signed-token validation and persistent 10-attempt/15-minute throttling. Private visitor/settings grants checked; real admin login/read/refresh and unsigned replay denial passed.
- [x] Harden external price-sync fetches: HTTPS-only public domains, no credential redirects, 30-second timeout, 20 MB response limit, and secret-redacted status messages; source-policy tests added.

- [x] Restrict visitor recording, IP groups and history to verified medilife.cloud/www requests; exclude legacy unattributed logs, preview traffic, unknown IPs and identifiable bots. Eleven tests passed, database attribution/grants checked, authenticated admin empty-state/search/refresh and mobile checked; no synthetic live visits added.
- [ ] Verify a real medilife.cloud visit through to admin IP history after publishing this version; blocked on publication and a real visitor, because the current live version does not record the source hostname.

- [x] Finish visitor/order metadata verification and add once-per-new-IP welcome fireworks plus 20 kinds of continuous medical/delivery icon rain; desktop/mobile, reload, reduced motion and atomic concurrent IP claims passed. Published edge-IP readback still requires publishing this version.

- [x] Add private order IP/device metadata and automatic visitor logging, with admin IP grouping and paginated visit history; signed-out access denial, authenticated admin history and order metadata readback passed.

- [x] Show 20 random medicines initially and append 20 more per click in both Uzbek scripts; restore footer social icons. Home and catalogue readback passed in the browser.
- [x] Add one to three relevant emoji to every Telegram button without changing callbacks. Existing operator callback/action tests passed; real Telegram-client press remains the separate operator check below.
- [x] Verify the catalogue flow and deliver an updated, inspected source ZIP. Desktop/mobile checked; source-only archive excludes credentials, dependencies and repository metadata. Independent deployment and live data are not bundled.

- [x] Remove three admin menus and pictured footer social rows; add Maps Coordinate beside branches with persisted Yandex coordinates and route orders only to configured branches. Admin link input, save/reload readback and cleanup passed; routing rules tested. Real Telegram order delivery remains unverified.

- [x] Add controlled published-app offline support, cached medicines-only view, and best-effort refresh/gesture prevention; live browser disconnect check passed. Published cold-start check awaits a user-requested release.
- [x] Enlarge the support phone action and show full Instagram/Telegram names; use the uploaded medicine image for offline entries; desktop/mobile inspected.
- [x] Verify Telegram operator callbacks with disposable rows and mocked outbound Telegram, and confirm live webhook callbacks enabled, zero pending/error, unauthorized webhook denied; existing bot configuration unchanged.
- [x] Keep the downloadable ZIP unchanged until explicitly requested.

- [x] Search the full catalogue with bounded result pages for public/admin searches and full-name-first AI matching; no capacity advertising.
- [x] Tie prescription requests to a private anonymous browser capability; do not collect or share IP addresses.
- [x] Add per-request Telegram operator claim, add, preview, remove, undo and send controls.
- [x] Deliver operator selections only to the requesting browser, with sound, seven-second notice and automatic cart opening; real upload and database delivery verified.
- [x] Separate operator and customer cart items, preserve reload state and test the rules.
- [ ] Manual Telegram button-to-browser check: requires the user's operator to press real buttons in Telegram; database-backed callback sequence and delivery rules passed, live webhook healthy. Browser sound depends on autoplay permission.

- [x] Shorten opening/loading hold and retain the branded fade.
- [x] Persist language and appearance safely across reloads; browser and unit tests passed.
- [x] Prepare independent PostgreSQL backend and connected TanStack self-hosted site without Lovable credentials.
- [x] Preserve existing Telegram handler behavior and document migration; live bot settings untouched.
- [x] Verify authenticated admin save/readback, image upload/rendering, public catalogue and private-data denial; build and type checks passed.
- [ ] Live data cutover, real Telegram/OTP/AI and Docker Compose deployment: require the user's running computer/server and external services; instructions supplied.