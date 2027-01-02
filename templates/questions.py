"""Questions and answers: on the Tours page, the 8 trip pages and the two guides. Change the words here, then run python build.py.
Write only what the brochure (templates/packages.py) or an official page says. When a trip changes, read its answers again.
A link is written [words](page.html). Instead of a page it can name a trip by its key, [words](6-neil), or a place by its number, [words](@55)."""
import re
from html import escape
from templates.trips import catalog,LOW,HIGH,money,trip_url,place_url
KEY={x['key']:j for j,x in enumerate(catalog)}
rate=lambda k:catalog[KEY[k]]['rate']
SIX_DAYS,TRIP_COST='andaman-itinerary-6-days.html','andaman-trip-cost.html'

def words(t):
    """The text for the page: signs made safe, [words](page) turned into a link."""
    def link(m):
        to=m[2];to=trip_url(KEY[to]) if to in KEY else place_url(int(to[1:])) if to[0]=='@' else to
        return f'<a href="{to}"{" target=_blank rel=noopener" if to.startswith("http") else ""}>{m[1]}</a>'
    return re.sub(r'\[(.+?)\]\((.+?)\)',link,escape(t,quote=False))
def ask(items,name):
    """A list of questions that open one at a time. The first one is open."""
    return '<div class="qa">'+''.join(f'<details name="{name}"{"" if n else " open"}><summary><h3>{words(q)}</h3></summary><p>{words(a)}</p></details>' for n,(q,a) in enumerate(items))+'</div>'

# --- The trip pages, by the key of the trip in packages.py
TRIPS={
'5':[
 ('What does the Three Island Escape cost?',f'{rate("5")} per person for five days and four nights in 3-star hotels. Breakfast, dinner, a private A/C vehicle, entry permits and private cruise tickets between the islands are included. Boat tickets to Ross Island and North Bay are on the list too.'),
 ('Which three islands do we visit?','Havelock, Neil and Ross Island. You sleep one night on Havelock and one on Neil. Ross Island is a boat trip from Port Blair on day 4.'),
 ('Are five days enough?',f'For these three islands and Port Blair, yes. The limestone caves of Baratang need one more day: [Neil & Baratang](6-neil) takes six days and costs {rate("6-neil")}.'),
 ('Is lunch included?','No. Breakfast and dinner are in the price, lunch is up to you.'),
 ('Do we stop at North Bay?','It is on the ticket list but not on the day plan. Ask us to confirm it before you book.'),
 ('Why does it cost more than some six-day trips?',f'It comes with 3-star hotels. Our trips for {rate("6")}, {rate("6-neil")} and {rate("7")} use Standard hotels.')],
'6':[
 ('What does Reefs & Caves cost?',f'{rate("6")} per person, the lowest price of our eight trips. It covers five nights in Standard A/C hotels, breakfast, lunch and dinner, a private A/C vehicle, entry permits, private cruise tickets between the islands and the boats to Ross Island and North Bay.'),
 ('How many nights do we spend on the islands?','One on Havelock. Neil is a day visit, with Bharatpur Beach and Natural Bridge before the evening ferry. The other four nights are in Port Blair.'),
 ('Is North Bay really on the plan?','Yes. Day 2 goes by speedboat to the ruins of Ross Island and the coral waters of North Bay. It is our only six-day trip with North Bay on the day plan.'),
 ('How do we get to the limestone caves?','On day 5 you leave Port Blair early for Baratang, take a boat through the mangroves and walk to the caves. You are back in the evening. Bring your original photo ID: it is checked before the road enters the Jarawa Reserve.'),
 ('Can we dive or try a sea walk?','Yes, at extra cost. Scuba diving, sea walking and coral rides are not in the price. Tell us when you book, so that the day leaves room for it.'),
 ('Which trip should we take to sleep on Neil?',f'[Neil & Baratang](6-neil) for {rate("6-neil")} per person. It has a night on Neil, sees Ross Island on day 4 and leaves out the day at North Bay.')],
'6-neil':[
 ('What does Neil & Baratang cost?',f'{rate("6-neil")} per person for six days and five nights in Standard hotels. Breakfast, dinner, a private A/C vehicle, entry permits, private cruise tickets between the islands and boat tickets to Ross Island and North Bay are on the list.'),
 ('How is it different from Reefs & Caves?',f'You sleep on Neil, with Laxmanpur and Bharatpur beaches on day 3. [Reefs & Caves](6) sees Neil in a day and keeps a full day for Ross Island and North Bay. It costs {rate("6")} and includes lunch.'),
 ('What happens on day 4?','It is the fullest day: Natural Bridge on Neil, the ferry to Port Blair, check-in at the hotel and then Ross Island.'),
 ('Is lunch included?','The brochure lists breakfast and dinner, but it also carries a label for all meals. Ask us to confirm lunch for your dates.'),
 ('What should we bring for Baratang?','The original photo ID of every traveller. Copies are generally not accepted at the checkpoint. The road crosses the Jarawa Reserve in a convoy, without stops and without photos.'),
 ('Is there a plan with ferry times?',f'Yes. Our [6-day Andaman itinerary]({SIX_DAYS}) follows this route day by day, with crossing times and opening hours.')],
'6-flag':[
 ('What does the Flag Point Circuit cost?',f'{rate("6-flag")} per person for six days and five nights in Star category A/C hotels, with breakfast, lunch and dinner. A private A/C vehicle, entry permits, private cruise tickets between the islands and boat tickets to Ross Island and North Bay are on the list.'),
 ('What is Flag Point?','A place in Port Blair. In 2018 a ceremony there marked 75 years since Subhas Chandra Bose raised the Indian tricolour in the town. The first flag is remembered at the [30th December Memorial](@39). You see Flag Point on day 4, then Corbyn’s Cove.'),
 ('How is it different from Neil & Baratang?',f'The islands and the number of days are the same. This trip has Star category A/C hotels, includes lunch, and visits Flag Point and Corbyn’s Cove on day 4 instead of Ross Island. [Neil & Baratang](6-neil) costs {rate("6-neil")}.'),
 ('Does it visit Ross Island or North Bay?','Not on the day plan. One version of the brochure adds Ross Island on the first day. Ask us to confirm this stop, and any visit to North Bay, before you book.'),
 ('When is the light and sound show?','On day 1, at the Cellular Jail. The tourism department gives the time as 5:30 to 6:30 pm, so choose a flight that lands by early afternoon.'),
 ('Do we reach the limestone caves?','Yes, on day 5: by road to Baratang, then by boat through the mangroves. You are back in Port Blair in the evening.')],
'6-escape':[
 ('What does the Andaman Island Escape cost?','The price is on request. Send us your dates and the number of travellers, and we reply with a quote.'),
 ('What is special about this trip?','4-star hotels, two nights on Havelock, a dinner cruise, a candlelight dinner on the beach, a professional photoshoot and scuba diving. Breakfast, lunch and dinner are included.'),
 ('Is it a good honeymoon trip?','It suits couples well: dinner on the water on day 1, dinner by candlelight on the beach on day 2 and tea at sunset on day 3.'),
 ('Can everybody dive?','Diving depends on the clearance of the operator and on the sea. Tell the dive centre about any health questions and your flight time before you fix the day.'),
 ('Does it go to Baratang?','No. It has a second night on Havelock instead. For the limestone caves, look at the [Flag Point Circuit](6-flag) or [Neil & Baratang](6-neil).'),
 ('In which order do we see the islands?','Port Blair, Havelock for two nights, Neil for one night and back to Port Blair. The ticket list names Neil first, so we confirm the order of the ferries with your booking.')],
'7':[
 ('What does the Elephant Beach Week cost?',f'{rate("7")} per person, our lowest price for seven days. It covers six nights in Standard hotels, breakfast and dinner, a private A/C vehicle, entry permits, private cruise tickets between the islands and boat tickets to Ross Island and North Bay.'),
 ('How do we get to Elephant Beach?','By speedboat from the Havelock jetty in 20 to 30 minutes, or on foot through the forest in 45 to 60 minutes. The brochure does not say which way is included, so ask us before you book.'),
 ('How many nights are on the islands?','Two on Havelock and one on Neil. The other three are in Port Blair.'),
 ('Do we visit Ross Island and North Bay?','The boat tickets are on the list, but no day is planned for them. Ask us to set the day before you book.'),
 ('What do we do after the islands?','Day 5 brings you back to Port Blair and on to Chidiya Tapu on the south coast. Day 6 goes to the mangroves and limestone caves of Baratang.'),
 ('Which seven-day trips include lunch?',f'[Heritage & Mangroves](7-heritage) and [North Bay Explorer](7-bay). Both use Star category A/C hotels and start at {rate("7-heritage")} per person.')],
'7-heritage':[
 ('What does Heritage & Mangroves cost?',f'{rate("7-heritage")} per person for seven days and six nights in Star category A/C hotels. Breakfast, lunch and dinner, a private A/C vehicle, entry permits, private cruise tickets between the islands and the boat to Ross Island are included.'),
 ('Which museums do we visit?','The [Anthropological Museum](@31) and the [Samudrika museum](@30), both on day 1. They close on Mondays and public holidays, so tell us if you land on one.'),
 ('When do we see the Cellular Jail?','On day 6: Ross Island before lunch, the jail in the afternoon and the light and sound show in the evening.'),
 ('Where are the mangroves?','At Baratang, on day 5. The boat to the limestone caves follows a channel through them.'),
 ('Is North Bay included?','No, only Ross Island. [North Bay Explorer](7-bay) visits both on day 2 and also takes seven days.'),
 ('How many nights are on the islands?','One on Havelock and one on Neil. The other four are in Port Blair.')],
'7-bay':[
 ('Why does North Bay Explorer have two prices?','Two of our brochures quote different rates for this route: ₹28,500 and ₹31,000 per person. We confirm which one applies to your dates.'),
 ('What does the price cover?','Six nights in Star category A/C hotels, breakfast, lunch and dinner, a private A/C vehicle, entry permits, private cruise tickets between the islands and the boats to Ross Island and North Bay.'),
 ('What do we do at North Bay?','Day 2 is a speedboat trip to the ruins of Ross Island and the coral waters of North Bay. Scuba diving, sea walking and coral rides cost extra.'),
 ('How is it different from Heritage & Mangroves?','Both take seven days with the same class of hotel. This trip has a day for Ross Island and North Bay. [Heritage & Mangroves](7-heritage) has two museums and a day for Ross Island and the Cellular Jail.'),
 ('What is at Chidiya Tapu?','The southern end of South Andaman, about 28 kilometres from Port Blair, where the forest meets the sea. It is known for its sunsets. You go there on day 5, after the ferry from Neil.'),
 ('How many nights are on the islands?','One on Havelock and one on Neil. The other four are in Port Blair.')],
}
assert set(TRIPS)==set(KEY),'Every trip in packages.py needs its questions here'

# --- The Tours page
TOURS=[
 ('How much does an Andaman tour package cost?',f'From {money(LOW)} per person for six days in Standard A/C hotels to {money(HIGH)} for seven days in Star category hotels. One trip is priced on request. [Work out the cost for your group]({TRIP_COST}).'),
 ('What is included?','Hotels, meals, A/C transfers, ferries between the islands and entry permits. Breakfast and dinner are on every trip, lunch on five of the eight. Flights and taxes are not on the list, so confirm them before you book.'),
 ('Do all packages go to Havelock and Neil?','Yes, all eight. Seven stay a night on Neil, and [Reefs & Caves](6) visits it for the day. Six also go to the limestone caves of Baratang.'),
 ('Which package suits a honeymoon?','The [Andaman Island Escape](6-escape): two nights on Havelock, a dinner cruise, a candlelight dinner on the beach and a photoshoot. Its price is on request.'),
 ('Can we change a package?','Yes. Save the places you like, choose your dates in [My island trip](planner.html) and send them to us. We plan rooms, ferries and permits around them.'),
 ('When should we book?','Early for December to February, when ferries and hotels fill up. From June to September the monsoon can stop the boats. [Read the travel tips](travel-tips.html)')]

# --- The guide to six days
SIX=[
 ('Are 6 days enough for the Andamans?','Yes, for Port Blair, Havelock, Neil and one long day at Baratang. Keep Diglipur in the north and Little Andaman in the south for a longer trip.'),
 ('What does a 6-day Andaman trip cost?',f'Our six-day packages cost {rate("6")}, {rate("6-neil")} and {rate("6-flag")} per person. The fourth is priced on request. Flights come on top. [See all prices and what they include]({TRIP_COST}).'),
 ('Should we sleep on Neil or visit it for a day?','Sleep there if you want the sunset at [Laxmanpur](@62) or the sunrise at [Sitapur](@64). Take the day visit if you would rather give a full day to Ross Island and North Bay.'),
 ('Can we leave out Baratang?','Yes. It is a long day on the road. Use it for a second night on Havelock, as in the [Andaman Island Escape](6-escape).'),
 ('Which papers do we need?','Original photo ID for every traveller: names on ferry tickets must match it, and it is checked on the way to Baratang. Visitors from abroad also carry passport and visa. [More about permits](travel-tips.html#permits)'),
 ('What if we have 5 or 7 days?',f'With five days, leave out Baratang: [Three Island Escape](5), {rate("5")}. With seven, add Chidiya Tapu and a second night on Havelock: [Elephant Beach Week](7), {rate("7")}.')]

# --- The guide to the cost
COST=[
 ('What does an Andaman trip cost for a couple?',f'Twice the price per person: {money(2*catalog[KEY["6"]]["price"])} for six days in Standard A/C hotels, {money(2*catalog[KEY["5"]]["price"])} for five days in 3-star hotels. Add two flights to Port Blair.'),
 ('Are flights included?','No. The packages start and end in Port Blair. Price the flights for your dates first, then choose the trip.'),
 ('Do we pay extra for the ferries?','No. The cruises between the islands are in every package, and so are the entry permits.'),
 ('What do water sports cost?','They are not in the brochure price. Ask us or the operator for the current rate, and agree on the time in the water before you pay. Only the [Andaman Island Escape](6-escape) includes scuba diving.'),
 ('And for a family of four?',f'Four adults pay four times the price per person, so {money(4*catalog[KEY["6"]]["price"])} for Reefs & Caves. The brochure has no price for children: tell us how old they are and we confirm the rate.'),
 ('Is a package cheaper than booking it yourself?','It depends on the rooms and ferries you choose. The government ferry starts at ₹460 one way, a private cruise costs more. Add up rooms, ferries, car, meals and permits, and compare the sum with the price of a package.'),
 ('Is the brochure price the final price?','It is the starting point. Rates, hotels, taxes and ferry times are confirmed for your dates before you book.')]
