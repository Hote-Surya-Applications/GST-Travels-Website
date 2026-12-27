sources=[
('Andaman & Nicobar Administration · Indigenous communities','https://andamannicobar.gov.in/about'),
('Directorate of Art and Culture · Island history','https://artculture.andamannicobar.gov.in/aboutart'),
('Directorate of Art and Culture · Heritage sites','https://artculture.andamannicobar.gov.in/heritagestructure'),
('Press Information Bureau · Cellular Jail','https://www.pib.gov.in/newsite/printrelease.aspx?lang=2&reg=48&relid=169421'),
('Ministry of Home Affairs · Annual report, 1954–55','https://www.mha.gov.in/sites/default/files/REPORT_1954_55_12022021.pdf#page=27'),
('NASA Earth Observatory · Changes to the coast','https://science.nasa.gov/earth/earth-observatory/rise-and-fall-satellites-reveal-full-length-of-tsunami-generating-earthquake/'),
('Press Information Bureau · Renaming the capital','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2054647&lang=2&reg=3')]
chapters=[
('Origins','Living homelands','Before the first colony',31,0,
'Long before European ships surveyed these coasts, people knew the islands by their forests, creeks and reefs. The Great Andamanese, Onge, Jarawa and Sentinelese are distinct peoples with their own languages and histories.',
'The name Great Andamanese brings several communities under one label. Colonial records tell us much more about the officials who wrote them than about how islanders understood their own past. Start at the Anthropological Museum and ask whose voices you hear in the displays. Respect protected territories and never seek contact.'),
('1796','Late 18th century','A foothold on Chatham',28,1,
'At Chatham Island, Lieutenant Archibald Blair established an early British penal settlement. The work of making a colony began with ordinary things. People cleared forest, built cottages and planted fruit trees and kitchen gardens.',
'Britain abandoned this first attempt in 1796. More than six decades passed before another penal settlement took root in the harbour. The sawmill visitors encounter on Chatham today belongs to a later chapter in the island’s relationship with timber.'),
('1858','10 March 1858','Across the black waters',37,3,
'After the uprising of 1857, British authorities chose the Andamans as a place of exile. A first group of 200 prisoners landed at Chatham in March 1858. For families on the mainland, the sea made visiting or even keeping in touch extraordinarily difficult.',
'The phrase Kala Pani, or black waters, came to stand for this sentence of transportation. The whole harbour formed part of the penal system. Officials worked from Ross Island while prisoners later faced chains and the gallows on Viper Island. Cellular Jail was still decades away.'),
('1859','17 May 1859','The Battle of Aberdeen',35,1,
'Officials forced prisoners to clear forests for the growing settlement. For Great Andamanese people, those same forests were home and a source of food. Each new clearing pushed the colonial settlement deeper into their territory.',
'On 17 May 1859, Great Andamanese fighters attacked the British settlement at Aberdeen. Today a memorial near the water sports complex honours those who died. Read its inscription alongside the nearby memorial to the prisoners of 1857. The two tell different stories of resistance on the same shoreline.'),
('1906','Completed in 1906','A prison built for silence',24,3,
'Seven long wings spread from a central watchtower. Each cell confined a single prisoner. The design kept neighbours from seeing one another across the wings and made it difficult for political prisoners to organise.',
'Prisoners did the work of building the jail. Inside, exhausting labour included pressing oil and processing coconut fibre. Walk a corridor and look out through the bars. The distance between one door and the next was just a few steps, yet even a conversation could bring punishment.'),
('1937','24 July 1937','A demand to go home',34,3,
'In July 1937, 183 political prisoners began a hunger strike. They wanted the authorities to transfer them back to prisons on the mainland. The strike lasted 37 days and drew attention to their demands across India.',
'The prisoners found a way to act together in a building designed to keep them apart. On 11 February 1979, India dedicated Cellular Jail as a national memorial. The surviving wings now hold the names and stories of people once confined there.'),
('1943','1942–1945','Under Japanese occupation',38,2,
'Japanese forces occupied the islands during the Second World War. On 30 December 1943, Subhas Chandra Bose raised the Indian tricolour in Port Blair. The 30th December Memorial marks that moment in the independence movement.',
'Barely a month later, on 30 January 1944, Japanese forces executed 44 islanders accused of spying at Homfraygunj. The Balidan Vedi memorial stands at their burial site. A visit to both memorials brings the political hopes and the civilian losses of those years into the same account.'),
('1949','1949–1952','Families start again',27,4,
'After independence and Partition, families displaced from East Bengal crossed the Bay of Bengal to rebuild their lives. In March 1949, the administration began a programme to resettle refugee families in the islands.',
'By the end of 1952, the Home Ministry recorded about 350 displaced families from East Bengal living in South Andaman, along with twelve families evacuated from Burma. Government schemes allotted land for rice and fruit crops. A landscape that officials called available land already had a history of Indigenous use.'),
('2004','26 December 2004','When the coast moved',0,5,
'The earthquake off Sumatra triggered a devastating tsunami across the Indian Ocean. It also changed the height of the islands themselves. Some shores sank while others rose, changing where the tide reached even after the waves receded.',
'At North Reef Island, satellite images show a reef that had been underwater suddenly exposed to air. Scientists compared images taken before and after the earthquake to trace the rupture. Open the NASA study to see how a change in the colour of the water helped them read the seafloor.'),
('2024','September 2024','Two names on the map',25,6,
'In September 2024, India announced that Port Blair would be renamed Sri Vijaya Puram. Both names still appear in travel plans, older maps and family accounts. They refer to the same capital.',
'The harbour offers another example. The island that once housed the British administration is now Netaji Subhas Chandra Bose Island. Visitors often know it as Ross Island. On the walk past the ruins, look for where tree roots have grown through the brickwork.')]
def history(urls,places):
 links=''.join(f'<a href="#era{i}">{c[0]}</a>' for i,c in enumerate(chapters))
 body=''
 for i,(tag,date,title,p,src,a,b) in enumerate(chapters):
  body+=f"""<section class="era" id="era{i}"><figure><img src="{p}.webp" alt="{places[p][0]}" loading="lazy"><figcaption>{places[p][0]}</figcaption></figure><div><span class="label">{i+1:02} / 10 &nbsp; · &nbsp; {date}</span><h2>{title}</h2><p>{a}</p><p>{b}</p><a href="{urls[p]}">{places[p][0]}</a> &nbsp; · &nbsp; <a href="{sources[src][1]}">Source</a></div></section>"""
 return f'<div class="eras" aria-label="Timeline"><div>{links}</div><i></i></div><div class="chronicle">{body}</div><section class="reading"><h2>Further reading</h2>'+''.join(f'<p><a href="{u}">{t}</a></p>' for t,u in sources)+'</section>'
