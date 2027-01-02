GST TOUR & TRAVELS

Extract the entire ZIP. Open dist/index.html in your browser.

For the full planner experience, serve the site over HTTP so that saved
places and travel dates are shared between pages. From this folder, run
python -m http.server 8000 --directory dist
Then open http://localhost:8000 in your browser.

For static hosting, publish the contents of dist with index.html at the root.

Editing
The dist folder is the complete working website. Keep it when rebuilding.
Edit templates/chronicle.py for history and templates/packages.py for tours.
The destination data is in dist/places.js. Styles, images, fonts and several
page scripts live directly in dist. To regenerate HTML and dist/main.js,
install Python 3 and Node.js and run python build.py from this folder.
Back up edits first, as the build overwrites generated files.

Maps and external references require internet access. Email enquiries open
the visitor's email app. No booking or payment server is included.
Confirm brochure rates and image permissions before public use.

Home page
The words and photo choices are in templates/home.py. Trips and prices come
from templates/packages.py. The drawings are made by templates/scenery.py
(palms and hills), templates/lettering.py (the large floating letters) and
templates/chart.py (the island map). Run python build.py after a change.
The layout is in dist/home.css and the movement is in dist/home.js. The
header, menu, buttons and smooth scrolling are shared with the Destinations
page, the islands and the places: dist/poster.css and dist/poster.js. The
colours come from the values at the top of dist/style.css.
Visitors who turn on "reduce motion", or have no JavaScript, get the same
content as a normal page without the moving scenes.
"Swing through a day": the six places are the list STOPS in templates/home.py.
Their photos are in dist/day, each one twice: wide for computers (59.webp) and
nearly square for phones (59-tall.webp, 1300 by 1444 pixels). The traveller on
the swing is drawn in dist/home.js.

Destinations page
The words and the order of the stamps are in templates/atlas.py. The places
come from dist/places.js. Run python build.py after a change. The layout is in
dist/atlas.css and the movement and search are in dist/atlas.js.
Each stamp uses a small copy of the photo from dist/stamps. If you replace a
photo, for example dist/55.webp, also save a copy 480 pixels wide as
dist/stamps/55.webp.

Island pages and place pages
Each of the six islands has a page with a moving poster, a fold-out booklet of
its places, the trips that stop there and the next island. The words are in
templates/atlas.py and templates/island.py, the drawings in templates/views.py.
Each of the 73 places has a postcard that turns over. Its words come from
dist/places.js, the buttons and headings from templates/place.py. The prices
on the tickets come from templates/packages.py.
Run python build.py after a change. The layout is in dist/island.css and
dist/postcard.css, the movement in dist/island.js and dist/postcard.js. The
stamps, the colours of the islands and the flying stamp are shared with the
Destinations page: dist/stamps.css and dist/stamps.js.

My island trip (planner page)
A suitcase that opens on the saved places, the trips as luggage tags, the days
of the chosen trip and the card to send. The words are in
templates/suitcase.py and dist/suitcase.js, the trips and prices in
templates/packages.py. Run python build.py after a change. The layout is in
dist/suitcase.css, the movement in dist/suitcase.js.
"Draft email enquiry" opens the trip as an airmail letter (dist/letter.js,
dist/letter.css). Its words are at the top of dist/letter.js. "Open in email"
starts a plain text email, because email apps take only plain text from a
website. "Copy with design" copies the same letter with colours, to paste into
an empty email. The site itself sends and stores nothing. The text of the other
email buttons is in build.py (search for: def mail).

Experiences page
A climb down from the summit to the reef, with a traveller who changes gear in
every zone. The words and the drawings are in templates/descent.py. Run
python build.py after a change. The layout is in dist/descent.css, the
movement in dist/descent.js.

Tours page
A departure board with all the trips, then a ride: every day passes outside
the ferry window. The words are in templates/departures.py, the trips and
prices in templates/packages.py. Run python build.py after a change. The
layout is in dist/departures.css, the movement in dist/departures.js. A link
such as tours.html#route-7-bay opens one trip. LENGTH in the same file holds
the words about 5, 6 and 7 days.

Six days and trip cost (two guides)
andaman-itinerary-6-days.html is a wall calendar that loses a sheet for every
day. Its words are in templates/sixdays.py, the looks in dist/sixdays.css, the
movement in dist/sixdays.js. A link such as
andaman-itinerary-6-days.html#day-3 opens one day.
andaman-trip-cost.html prints a bill, lists all prices and has a calculator.
Its words are in templates/bill.py, the looks in dist/bill.css, the movement
and the sums in dist/bill.js. The package prices come from
templates/packages.py. Nothing that a visitor types is sent anywhere.
Both guides name ferry times, opening hours and official ticket prices with the
day they were checked. Look at them again every season: TIMES in sixdays.py,
FARES, MUSEUMS and CHECKED in bill.py. New ferry fares start on 1 April.
Run python build.py after a change.

Questions and answers
The questions on the Tours page, the 8 trip pages and the two guides are in
templates/questions.py. Write only what the brochure or an official page says.
When a trip or a price changes, read its answers again, and LENGTH, sixdays.py
and bill.py too.

History page
A cut tree trunk. Every ring is a time in the islands' story: the oldest is in
the middle, the newest is at the bark. The words are in templates/chronicle.py.
Run python build.py after a change. The layout is in dist/rings.css, the
movement in dist/rings.js. A link such as history.html#era4 opens one chapter.

Travel tips page
A lighthouse at night. The light turns while you scroll and shows one tip at a
time, until it is morning. The words, the drawings and the list to tick are in
templates/lighthouse.py. Run python build.py after a change. The layout is in
dist/lighthouse.css, the movement in dist/lighthouse.js. A link such as
travel-tips.html#ferries opens one tip.

Trip pages (full itinerary)
One long drive through the whole trip, moving sideways: a plane lands, a van
passes the photos, ferries cross the sea and it gets dark at every hotel. The
trips and prices are in templates/packages.py. SCENES in templates/panorama.py
says what stands beside the road on each day: a new day title needs a line
there. Run python build.py after a change. The layout is in dist/panorama.css,
the movement in dist/panorama.js. A link such as reefs-caves.html#day-3 opens
one day.

PDF itinerary
"Download PDF" on My island trip and on the trip pages makes a PDF in the look
of the site, in the visitor's browser. Nothing is sent anywhere. The design and
the words are in dist/brochure.js, the button in templates/download.js.
build.py writes dist/brochure-data.js (drawings, maps, fonts) from
templates/brochure.py. Phone and email are at the top of part 2 in
dist/brochure.js. Photos need the site to be online: opened as a file, the PDF
shows drawings instead.

Credits for all the pages with drawings
Londrina Solid font, SIL Open Font License (dist/londrina-license.txt).
Lenis smooth scrolling, MIT licence (dist/lenis-license.txt).
Island outlines from Natural Earth, public domain. Not for navigation.

Which trip goes where
templates/trips.py reads the trips and finds the places each one visits. The
place pages use it for "Trips to ...". A new day title in packages.py needs a
line in STOPS there.

Google
templates/seo.py writes the page titles, the facts for Google, sitemap.xml and
robots.txt. A new page needs a title there. templates/dates.json remembers the
day on which the words of a page last changed: the sitemap tells it to Google.
Do not edit dates.json by hand.

Footer
The end of every page is templates/footer.py (words and links), dist/footer.css
(looks) and dist/footer.js (the ferry that sails to the islands). The phone
number and email address in it are set in build.py. Run python build.py after a
change.

Logo
The logo is the symbol "mark" in templates/index.html. The header, the footer
and the PDF itinerary all use it. Run python build.py after a change. Its
sizes and colours are the .brand rules in dist/style.css and dist/poster.css.
The icons for the browser tab and the phone are dist/favicon.ico,
dist/icon.svg and dist/apple-touch-icon.png.
The logo folder has files for other uses, such as WhatsApp, business cards and
signs: wide (the main logo), stacked and symbol, each in colour, light (for
dark backgrounds), black and white. SVG files stay sharp at any size, PNG files
have a clear background. The logo folder does not need to be published. Other
ideas from December 2026 are in logo/options.
Rules (logo/preview.png shows them): keep half the height of the window empty
on every side; never stretch, turn or recolour the logo; use the main logo from
44 pixels high and the icon with only the window below that.
Colours: red #e01f3a, dark #35070f, cream #fffaf3, gold #ffe5bf.
