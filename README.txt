ANDAMAN TOURS & TRAVELS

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
