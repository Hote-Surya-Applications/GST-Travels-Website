# Each stop contains a destination guide id, title, activities and overnight base.
P,H,N='Port Blair','Havelock','Neil Island'
arrival=(24,'Port Blair after dark','Check in, visit Cellular Jail and Corbyn’s Cove, then return to the jail for the light and sound show.',P)
bay=(26,'Ross Island & North Bay','Take a speedboat to the ruins of Ross Island and the coral waters of North Bay. Return to Port Blair by evening.',P)
beach=(55,'The beaches of Havelock','Take the morning ferry to Havelock. Check in and spend the afternoon at Radhanagar and Kalapathar beaches.',H)
neil=(61,'A night on Neil','Sail to Neil Island after breakfast. Visit Laxmanpur and Bharatpur beaches.',N)
def back(photo,title,stop):
 return (photo,title,'Visit Natural Bridge before the crossing to Port Blair. After check-in, head to '+stop+'.',P)
ross=back(25,'Across to Ross Island','Ross Island')
chidiya=back(42,'Chidiya Tapu','Chidiya Tapu Beach')
cave=(20,'Baratang by creek','Leave early for Baratang. Follow the mangrove channel by boat to the limestone caves and return to Port Blair in the evening.',P)
end=(31,'A last morning in town','If flight times allow, visit a museum and stop for souvenirs before the airport transfer.','')
full='Breakfast, lunch and dinner'
half='Breakfast and dinner'
star='Star category · A/C'
both='Ross Island and North Bay boat tickets.'
check='Confirm the North Bay stop separately. It appears on the ticket list only.'
sports='Water sports such as scuba diving, sea walking and coral rides cost extra.'
catalog=[]
def add(name,key,pic,route,price,hotel,meals,days,boat,note='',extra=sports,high=0):
 rate=f'₹{price:,}'+(f' – ₹{high:,}' if high else '') if price else 'Price on request'
 includes=('A/C transfers, sightseeing, entry tickets, permits and inter-island cruises. ' if not price else 'Private A/C vehicle, entry permits and private inter-island cruise tickets. ')+boat
 catalog.append(dict(name=name,key=key,pic=pic,route=route,price=price,high=high,rate=rate,hotel=hotel,meals=meals,days=days,includes=includes,note=note,extra=extra))
add('Reefs & Caves','6',26,'Ross Island, North Bay, Havelock, Neil and Baratang',17500,'Standard · A/C',full,[arrival,bay,beach,(63,'A day on Neil','Cross to Neil for Bharatpur Beach and Natural Bridge, then catch the evening ferry to Port Blair.',P),cave,end],both)
add('Three Island Escape','5',63,'Port Blair, Havelock, Neil and Ross Island',28500,'3-star',half,[arrival,beach,neil,ross,end],both,check)
add('Elephant Beach Week','7',56,'Two nights on Havelock, Neil, Chidiya Tapu and Baratang',19500,'Standard',half,[arrival,beach,(56,'Elephant Beach','After breakfast, spend a second day on Havelock exploring Elephant Beach.',H),neil,chidiya,cave,end],both,'Confirm the Elephant Beach transfer. Ross Island and North Bay tickets are listed without a scheduled visit.')
add('Neil & Baratang','6-neil',61,'Havelock, a night on Neil, Ross Island and Baratang',18500,'Standard',half,[arrival,beach,neil,ross,cave,end],both,check+' The brochure lists two meals despite its AP label. Confirm lunch separately.')
add('Flag Point Circuit','6-flag',39,'Havelock, Neil, Flag Point, Corbyn’s Cove and Baratang',27000,star,full,[(24,'An evening at Cellular Jail','Check in and visit Cellular Jail for the light and sound show.',P),beach,neil,back(39,'Flag Point & Corbyn’s Cove','Flag Point and Corbyn’s Cove'),cave,end],both,'One version adds Ross Island on arrival. Confirm this stop and any North Bay visit before booking.')
add('Andaman Island Escape','6-escape',57,'Two nights on Havelock, Neil, Ross Island and a beach dinner',0,'4-star',full,[(24,'Dinner on the water','Visit Cellular Jail and its light and sound show, then board a dinner cruise.',P),(56,'Candlelight on Havelock','Cruise to Havelock, explore Elephant Beach and enjoy a candlelight beach dinner.',H),(57,'Sunset tea','Visit Kalapathar and Radhanagar beaches and finish at the sunset tea spot.',H),(62,'Sunset on Neil','Cross to Neil for Bharatpur Beach and sunset at Laxmanpur.',N),ross,(24,'Departure','After breakfast, check out and transfer to the airport. Revisit Cellular Jail if time allows.','')],'Airport transfers, professional photoshoot and scuba diving.','Confirm ferry order because the ticket list reverses Havelock and Neil.','Diving depends on operator clearance and sea conditions.')
add('Heritage & Mangroves','7-heritage',25,'Port Blair museums, Havelock, Neil, Baratang and Ross Island',28500,star,full,[(30,'Museums by the sea','After check-in and lunch, visit the Anthropological and Samudrika museums, Flag Point and Corbyn’s Cove.',P),beach,neil,chidiya,cave,(25,'Ross Island & Cellular Jail','Visit Ross Island before lunch. Tour Cellular Jail in the afternoon and stay for the light and sound show.',P),end],'Ross Island boat tickets.')
add('North Bay Explorer','7-bay',42,'Ross Island, North Bay, Havelock, Neil, Chidiya Tapu and Baratang',28500,star,full,[arrival,bay,beach,neil,chidiya,cave,end],both,'Two brochures quote different rates for this route. Confirm which applies to your dates.',high=31000)
tours=[(x['name'],x['pic'],x['route'],[d[2]+(' Overnight in '+d[3]+'.' if d[3] else '') for d in x['days']]) for x in catalog]
def facts(x):
 return f"""<div class="fare"><strong>{x['rate']}</strong> {'per person · Brochure rate' if x['price'] else ''} · {x['hotel']}<br>{x['meals']}</div>
 <details class="terms"><summary>Inclusions &amp; booking notes</summary><p>{x['includes']} {x['extra']}</p><p>{x['note']}</p><p>GST Tour & Travels brochure terms. Confirm the current rate, hotel, flights, taxes and ferry schedule before booking.</p></details>"""
