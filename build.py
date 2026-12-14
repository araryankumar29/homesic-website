from pathlib import Path
from html import escape
import re

ROOT = Path(__file__).resolve().parent
SITE = "https://homsic.com"
ESTIMATOR_URL = "https://araryankumar29.github.io/homesic-kitchen-estimator/"
WARDROBE_URL = "https://araryankumar29.github.io/homesic-wardrobe-estimator/"
PRESS = [
    dict(name="Fox Story India", logo="fox.png", date="27 October 2025",
         title="Homesic Interiors & Design Pvt. Ltd.: Turning Every Dream House into Reality",
         url="https://foxstoryindia.com/2025/10/27/homesic-interiors-design-pvt-ltd-turning-every-dream-house-into-reality/",
         excerpt="In the ever-evolving world of home interiors, where design meets emotion, Homesic Interiors & Design Pvt. Ltd. has emerged as one of India's most promising names in the interior design industry."),
    dict(name="Business Up 2 Date", logo="business.webp", date="7 October 2025",
         title="Homesic Interiors Design Pvt. Ltd. | Dream Homes",
         url="https://businessup2date.com/homesic-interiors-design/",
         excerpt="Built on passion, precision and purpose, the company stands as a trusted partner for homeowners who want personalised, luxurious and functional living spaces."),
    dict(name="The City Carnival", logo="carnival.png", date="11 October 2025",
         title="Homesic Interiors Design Pvt. Ltd.: Redefining Luxury Homes",
         url="https://thecitycarnival.com/homesic-interiors/",
         excerpt="Homesic Interiors Design Pvt. Ltd. has emerged as one of India's most promising names in the interior design industry."),
    dict(name="The Indian Publisher", logo="publisher.png", date="25 October 2025",
         title="Homesic Interiors: Redefining Modern Home Design in India",
         url="https://theindianpublisher.com/2025/10/25/homesic-interiors-design-pvt-ltd/",
         excerpt="The company stands as a trusted partner for homeowners who dream of creating personalised, luxurious and functional living spaces."),
]

MEDIA = [
    ("Featuring Daily", "featured-daily.webp"),
    ("Business Up 2 Date", "business.png"),
    ("India News 24×7", "india-news.png"),
    ("Fox Story India", "fox.png"),
    ("The Indian Publisher", "publisher.png"),
    ("Bharat Bulletin Live", "bharat-bulletin.png"),
    ("The Influencers of India", "influencers.png"),
    ("Carnival", "carnival.png"),
]

# ---------------------------------------------------------------- data
SERVICES = [
    dict(slug="modular-kitchen", title="Modular kitchens", short="Kitchens", image="kitchen-sage",
         lede="A kitchen planned around how you cook, not just how it looks.",
         intro="We start with the work triangle, the appliances and the way you store. The layout, tall units and counter heights follow that plan. The finish comes last.",
         scope=["L-shaped, U-shaped and parallel layouts","Tall units and appliance planning","Quartz, acrylic or laminate counters","Soft-close hardware and internal storage","Task lighting and under-cabinet light"],
         materials=["BWR plywood and HDF for wet zones","Laminate, acrylic or PU finish","Soft-close hinges and tandem drawers"],
         faq=[("How long does a kitchen take?","Design and drawing take two to three weeks. Factory production and installation follow the approved drawing."),
              ("Can you work with my appliances?","Yes. Share the models and dimensions before the drawing is locked."),
              ("Do you handle plumbing and electrical?","We plan the points and coordinate with your site team. The scope is written before work starts.")],
         related=["living-room","wardrobe","home-interior"]),
    dict(slug="living-room", title="Living rooms", short="Living rooms", image="living-white",
         lede="A room that works for a quiet evening and a full house.",
         intro="The television wall, seating distance, storage and light are planned together. We keep the room calm and make the everyday storage disappear.",
         scope=["TV units and media storage","Seating layouts and side tables","Foyer and display storage","Lighting layers and false ceiling","Wall finishes and wallpaper"],
         materials=["Veneer, laminate or PU panels","Quartz or stone-look surfaces","Warm white or dimmable lighting"],
         faq=[("Do you make loose furniture?","We make fixed joinery and can coordinate loose seating, tables and rugs."),
              ("Can you keep my existing sofa?","Yes. Share the dimensions and we will plan around it."),
              ("How much storage can a living room take?","It depends on the wall length. We show the storage in the drawing before approval.")],
         related=["home-interior","space-saving-interior","modular-kitchen"]),
    dict(slug="wardrobe", title="Wardrobes", short="Wardrobes", image="storage",
         lede="Storage planned around what you actually own.",
         intro="We count the hanging, folding and long items before we draw the internals. The wardrobe is built to the centimetre and finished to suit the room.",
         scope=["Sliding and hinged wardrobes","Internal drawers, shelves and hanging","Mirror and dresser integration","Loft storage","Internal lighting"],
         materials=["BWR plywood carcass","Laminate, acrylic or veneer shutters","Soft-close channels and hinges"],
         faq=[("Sliding or hinged?","Sliding saves floor space. Hinged gives full access. We recommend after measuring the room."),
              ("Can you fit a wardrobe into an awkward wall?","Yes. We measure the site and build to the available opening."),
              ("Do you provide internal lighting?","Yes, with a profile light or sensor option.")],
         related=["bedroom","storage","home-interior"]),
    dict(slug="bedroom", title="Bedrooms", short="Bedrooms", image="bedroom",
         lede="A calmer room with storage that stays out of the way.",
         intro="The bed wall sets the plan. Wardrobes, side storage and lighting follow. We keep the palette quiet and the storage generous.",
         scope=["Bed and headboard design","Wardrobes and side storage","Study or dresser units","Bedside lighting","Wall finishes"],
         materials=["Plywood and laminate joinery","Fabric or veneer headboards","Warm dimmable lighting"],
         faq=[("Can you fit a king-size bed?","Yes, if the room allows the clearances. We check the plan before drawing."),
              ("Do you make the mattress?","No. We plan the bed frame around your mattress size."),
              ("Can the wardrobe be built later?","Yes. The bedroom and wardrobe can be phased.")],
         related=["wardrobe","home-interior","space-saving-interior"]),
    dict(slug="bathroom", title="Bathrooms", short="Bathrooms", image="bathroom-luxury",
         lede="Dry, wet and storage zones that survive daily use.",
         intro="A bathroom is a plumbing and storage problem before it is a finish problem. We plan the dry and wet zones, the vanity storage and the ventilation.",
         scope=["Vanity and under-sink storage","Mirror and mirror lighting","Shower and glass partition","Tile and stone layout","Towel and niche storage"],
         materials=["Marble, quartz or tile","Water-resistant plywood for vanities","Brass or stainless fittings"],
         faq=[("Do you handle waterproofing?","We coordinate it with your site team and check the surface before installation."),
              ("Can you change the plumbing layout?","Only within the building's constraints. The site survey decides."),
              ("How do you keep the vanity dry?","We plan the storage, slope and ventilation together.")],
         related=["home-interior","wardrobe","space-saving-interior"]),
    dict(slug="home-office", title="Home offices", short="Home offices", image="study",
         lede="A desk, storage and cable plan for a room that works.",
         intro="The desk height, screen position, cable route and storage are planned before the furniture. The room should work for a call and for deep work.",
         scope=["Desk and keyboard height","Cable management","Storage and filing","Task and background lighting","Acoustic panels"],
         materials=["Laminate or veneer desk","Powder-coated metal legs","Cable grommets and trunking"],
         faq=[("Can the desk be built into a wall?","Yes. We measure the wall and build to it."),
              ("Do you handle network points?","We plan the route and coordinate with your electrician."),
              ("Can the room double as a guest room?","Yes, with a Murphy bed or a sofa bed planned into the storage.")],
         related=["space-saving-interior","bedroom","home-interior"]),
    dict(slug="home-interior", title="Full home interiors", short="Full homes", image="living-eclectic",
         lede="One team for the whole home, from drawing to handover.",
         intro="We plan the full home as one system: the kitchen, wardrobes, living room, bedrooms and the small details between them. One team owns the drawing and the date.",
         scope=["Full-home layout and 3D design","Kitchen, wardrobes and living room","False ceiling, lighting and painting","Factory production","Site installation and handover"],
         materials=["One material palette across the home","Factory-made joinery","Coordinated lighting and finishes"],
         faq=[("Can we do one room at a time?","Yes. The full-home plan can be phased."),
              ("Do you work with my architect?","Yes. Share the drawings and we will coordinate."),
              ("What is the first step?","A floor plan and a budget conversation.")],
         related=["modular-kitchen","living-room","wardrobe"]),
    dict(slug="space-saving-interior", title="Space-saving interiors", short="Space saving", image="tv-unit",
         lede="More room from the same square feet.",
         intro="We look for the storage that can move, fold or hide. The aim is not clever furniture for its own sake; it is a calmer room with less clutter.",
         scope=["Murphy beds and foldable desks","Multi-use storage","Sliding partitions","Loft and vertical storage","Compact kitchen planning"],
         materials=["Plywood and laminate","Foldable and sliding hardware","Durable wall finishes"],
         faq=[("Is foldable furniture durable?","It depends on the hardware. We specify rated mechanisms and show the warranty."),
              ("Can you fit storage under the bed?","Yes, with a lift-up or drawer base."),
              ("Will it look temporary?","No. The detail and finish match the rest of the room.")],
         related=["home-office","bedroom","wardrobe"]),
]

# extra aliases for related references
ALIAS = {s["slug"]: s for s in SERVICES}
ALIAS["storage"] = ALIAS["wardrobe"]

GUIDES = [
    dict(slug="modular-kitchen-design-ideas", title="Modular kitchen design ideas", short="Kitchen ideas", image="kitchen-marble",
         lede="Layout, storage and finishes, without the catalogue look.",
         intro="A good kitchen starts with the work triangle and your daily routine. These are the decisions that matter before the finish.",
         sections=[
            ("Start with the work triangle", "Place the sink, hob and refrigerator so the three points are close without blocking each other. In a small kitchen, a single run with a tall unit at one end often works better than an island."),
            ("Plan storage by zone", "Store plates near the dishwasher, pans near the hob and dry goods in a tall unit. Drawers below the counter are easier to use than deep cupboards."),
            ("Choose the counter for your cooking", "Quartz is hard and low-maintenance. Granite is forgiving with heat. Laminate is the budget option but needs care around water."),
            ("Light the worktop, not the ceiling", "Under-cabinet light makes the counter usable at night. Add a separate light for the dining or breakfast ledge.")],
         bullets=["Measure the tall units first","Keep the bin out of the cooking run","Use a corner carousel only if it is accessible","Plan appliance sockets before the drawing"]),
    dict(slug="bedroom-design-ideas", title="Bedroom design ideas", short="Bedroom ideas", image="bedroom",
         lede="A quieter room, with storage that does not crowd it.",
         intro="The bed wall sets the plan. Everything else is secondary.",
         sections=[
            ("Start with the bed wall", "Choose the bed size and the clearances first. A king-size bed needs at least 700 mm on the sides for comfortable access."),
            ("Storage before style", "A full-height wardrobe with internal drawers usually gives more usable storage than a dresser and a small cupboard."),
            ("Layer the light", "Use a warm ceiling light, bedside reading lights and a low night light. Keep the switches reachable from the bed."),
            ("Keep the palette quiet", "Two wall tones and one wood tone are enough. Let the fabric and art bring the variation.")],
         bullets=["Measure the wardrobe door swing","Plan a luggage store","Keep the bed away from the door swing","Use a dimmer for the bedside light"]),
    dict(slug="home-interior-design-ideas", title="Home interior design ideas", short="Home ideas", image="living-eclectic",
         lede="A whole-home plan that still feels lived in.",
         intro="A full home works when the rooms share a material palette but not a template.",
         sections=[
            ("Write the brief before the moodboard", "List how many people live there, what they do at home and what they want to stop doing. The brief should be a page, not a Pinterest board."),
            ("Plan the shell first", "Flooring, electrical points, plumbing and ceiling heights are harder to change later. Resolve them before the furniture."),
            ("Choose three materials", "One wood, one stone and one paint tone can carry the whole home. Add colour through fabric and art."),
            ("Stage the handover", "Plan the order: civil work, ceiling, painting, joinery, lighting, deep clean, furniture. The last 10% is what makes it feel finished.")],
         bullets=["Keep a single floor level","Plan the storage before the furniture","Use the same light temperature","Leave room for the client's own things"]),
    dict(slug="living-room-design-ideas", title="Living room design ideas", short="Living ideas", image="living-warm",
         lede="The room where the house actually meets.",
         intro="The living room has to hold a quiet evening and a full house. The plan has to work for both.",
         sections=[
            ("Design the TV wall first", "The screen size decides the viewing distance. The storage follows the wall, not the other way around."),
            ("Get the seating distances right", "A sofa 2.5 to 3.5 metres from the screen works for most rooms. Leave a clear route to the balcony and the dining area."),
            ("Make storage disappear", "Closed storage below the TV and a shallow console keep the room calm. Open shelves are for the things you want to see."),
            ("Light for the evening", "A floor lamp, a table lamp and a dimmable ceiling light are more useful than a single bright fixture.")],
         bullets=["Measure the sofa before the rug","Leave a charging point at the sofa","Keep the balcony route clear","Plan a place for the remote"]),
    dict(slug="wardrobe-design-ideas", title="Wardrobe design ideas", short="Wardrobe ideas", image="storage",
         lede="A wardrobe that fits the clothes, not just the wall.",
         intro="Count what you own before choosing the shutters.",
         sections=[
            ("Count the hanging and folding", "Long dresses, shirts, trousers and folded stacks need different heights. A mixed internal plan is usually better than all shelves."),
            ("Hanging versus shelves", "Use hanging for uniforms, shirts and dresses. Use drawers for folded clothes and shelves for bags and linen."),
            ("Sliding or hinged", "Sliding saves floor space but blocks one half at a time. Hinged gives full access but needs clearance."),
            ("Light the inside", "A profile light or sensor strip makes the wardrobe usable at night. It is a small cost with a daily benefit.")],
         bullets=["Measure the longest garment","Plan a luggage shelf","Keep a drawer for documents","Use soft-close hardware"]),
    dict(slug="bathroom-design-ideas", title="Bathroom design ideas", short="Bathroom ideas", image="bathroom-green",
         lede="Dry, wet and storage zones in a small room.",
         intro="The bathroom is a plumbing and storage problem before it is a tile problem.",
         sections=[
            ("Separate dry and wet", "A glass screen or a raised threshold keeps the vanity dry. The shower should not spray across the door."),
            ("Plan the vanity storage", "Under-sink storage, a mirror cabinet and a niche for shampoo are the three places that keep the room tidy."),
            ("Tile and light", "Large tiles reduce grout lines. A mirror light and a ceiling light are better than one bright wall light."),
            ("Ventilation is part of the design", "An exhaust fan and a window, if available, should be planned with the electrician.")],
         bullets=["Check the drain slope","Keep a towel hook within reach","Use anti-skid floor tiles","Plan a place for the bucket"]),
    dict(slug="home-decor-trends", title="Home decor trends", short="Decor trends", image="living-white",
         lede="The trends worth using, and the ones to leave.",
         intro="Trends are useful when they solve a problem. These are the directions we are using carefully.",
         sections=[
            ("Warm minimalism", "Fewer objects, warmer materials. The room stays quiet without becoming cold."),
            ("Fluted wood", "A fluted panel adds texture without pattern. Use it on a single wall or a wardrobe, not every surface."),
            ("Stone-look surfaces", "Quartz and large-format tiles give the calm of stone with less maintenance. Check the slab before approving."),
            ("Colour as a room", "A deep green, oxblood or ochre wall can carry a room. Keep the furniture and lighting simple around it.")],
         bullets=["Choose one trend per room","Test the colour in daylight","Keep the hardware simple","Do not copy a photograph literally"]),
]

CITIES = [
    dict(slug="gurugram", title="Gurugram", image="kitchen-sage",
         intro="HOMESIC is based in Gurugram. We work across the city and the wider NCR from our studio in New Palam Vihar.",
         areas="Golf Course Road, Sushant Lok, DLF Phase 1–4, New Palam Vihar, Sector 56, Sector 65"),
    dict(slug="noida", title="Noida", image="living-white",
         intro="We work across Noida and Greater Noida, from compact apartments to independent floors.",
         areas="Sectors 44, 50, 76, 78, 137, 150 and Greater Noida West"),
    dict(slug="delhi", title="Delhi", image="living-warm",
         intro="Delhi projects range from apartment kitchens to full-floor renovations. We plan around the building's services and the family's routine.",
         areas="Vasant Vihar, Greater Kailash, Saket, Punjabi Bagh, Defence Colony"),
    dict(slug="ncr", title="Delhi NCR", image="kitchen-marble",
         intro="The studio works across Delhi NCR, including Gurugram, Noida, Delhi, Faridabad and Ghaziabad.",
         areas="Gurugram, Noida, Delhi, Faridabad, Ghaziabad and the surrounding NCR"),
    dict(slug="faridabad", title="Faridabad", image="living-eclectic",
         intro="Faridabad projects are planned with the same studio team and factory production as our Gurugram work.",
         areas="Sector 15, 21, 46, 81 and Neharpar"),
    dict(slug="indore", title="Indore", image="bedroom",
         intro="We work with homeowners in Indore on kitchens, wardrobes and full-home interiors.",
         areas="Vijay Nagar, Scheme 54, AB Road and Rau"),
    dict(slug="kanpur", title="Kanpur", image="bathroom-luxury",
         intro="Kanpur projects are coordinated from the drawing stage through factory production and installation.",
         areas="Swaroop Nagar, Civil Lines, Kakadeo and Kalyanpur"),
    dict(slug="bokaro", title="Bokaro", image="kitchen-marble",
         intro="Bokaro is part of our Jharkhand work. The studio handles design, production and installation.",
         areas="Sector 4, 9, 12 and Chas"),
    dict(slug="ranchi", title="Ranchi", image="living-warm",
         intro="Ranchi projects include apartments and independent homes across the city.",
         areas="Kanke, Harmu, Lalpur and Ashok Nagar"),
    dict(slug="dhanbad", title="Dhanbad", image="bathroom-soft",
         intro="Dhanbad is served by the same HOMESIC studio team, with factory-made joinery and site installation.",
         areas="Hirapur, Saraidhela, Bank More and Jharia"),
    dict(slug="mumbai", title="Mumbai", image="kitchen-marble",
         intro="Mumbai projects are planned around compact city apartments, independent homes and the western suburbs.",
         areas="Andheri, Bandra, Powai, Thane and Navi Mumbai"),
    dict(slug="pune", title="Pune", image="living-white",
         intro="Pune projects cover apartments and independent homes, with the same studio planning and factory production.",
         areas="Kharadi, Baner, Wakad, Hinjawadi and Koregaon Park"),
    dict(slug="kolkata", title="Kolkata", image="bathroom-luxury",
         intro="Kolkata projects include apartment interiors and full-home work across the city.",
         areas="Salt Lake, New Town, Ballygunge, Alipore and Behala"),
    dict(slug="jharkhand", title="Jharkhand", image="living-warm",
         intro="The studio works across Jharkhand, from Bokaro and Ranchi to Dhanbad and the surrounding towns.",
         areas="Bokaro, Ranchi, Dhanbad and the rest of Jharkhand"),
]

TESTIMONIALS = [
    ("Myra Raj", "It was a great decision for my husband to choose Homsic for our home design. Especially I love my garden design I can't make you understand but in reality, that particular space is now a peace point of my home. Definitely a great decision."),
    ("Ritu Sharma", "Had a great experience with The Thekedaar. I got amazing work done for my home interiors. The Thekedaar team is very punctual and delivered to us on time. Thank you. All the best for your upcoming projects."),
    ("Mr. Sahil Jain", "Homsic does an outstanding job. Their staff members are professional and their attitude is unparalleled. Deepansha, my designer, was absolutely superb. If you want to renovate your house then Homsic is the best option available in India."),
]

PROJECTS = [
    dict(slug="sage-oak-kitchen", title="Sage & oak", type="Kitchen", location="Gurugram", year="2026", area="180 sq ft", duration="6 weeks",
         image="kitchen-sage",
         intro="A narrow kitchen with a long island, planned around a family that cooks every day.",
         brief="The family wanted more counter space, a place for two people to work and storage for appliances that usually end up on the counter.",
         approach="We moved the tall units to the far wall, kept the sink under the window and made the island the main prep surface. The sage shutters keep the room soft; the oak base warms it.",
         result="A single run for cooking, a tall wall for storage and an island that doubles as a breakfast counter.",
         gallery=["kitchen-sage","kitchen-marble","living-warm"],
         materials=["Sage laminate shutters","Oak-finish base units","Quartz counter with a waterfall edge","Soft-close hinges and tandem drawers"],
         quote=[("Base units","Sage laminate, 600 mm deep",8,14000),("Tall units","Oak finish, full height",4,18000),("Countertop","Quartz, 20 mm",24,4500),("Hardware","Soft-close hinges and channels",1,32000),("Installation","Site fitting and finish",1,28000)]),
    dict(slug="quiet-room", title="The quiet room", type="Living room", location="Delhi", year="2026", area="320 sq ft", duration="8 weeks",
         image="living-white",
         intro="A bright living room kept deliberately quiet, with storage hidden behind a flush wall.",
         brief="The room had good light and no storage. The client wanted a place for books, media and the everyday clutter without losing the calm.",
         approach="We built a shallow storage wall in the same tone as the plaster, kept the television low and used a pale rug to pull the seating together.",
         result="A room that reads as one surface, with everything put away.",
         gallery=["living-white","living-warm","living-eclectic"],
         materials=["PU-finished storage wall","Oak veneer shelves","Quartz ledge","Dimmable warm lighting"],
         quote=[("TV and storage wall","PU finish, 450 mm deep",10,16000),("Low console","Oak veneer",6,12000),("Ceiling and lighting","False ceiling with profile light",120,350),("Loose seating","Sofa and chairs, client scope",1,0),("Installation","Site fitting and finish",1,24000)]),
    dict(slug="warm-company", title="Warm company", type="Living room", location="Noida", year="2026", area="280 sq ft", duration="7 weeks",
         image="living-warm",
         intro="A warm living room for a family that hosts often, with a television wall that does not take over the room.",
         brief="The room needed seating for six, a television, a bar and storage for the children's things.",
         approach="We kept the television on a low unit, used a slim display shelf for the bar and built a bench under the window. The yellow sofa was the client's own.",
         result="A room that seats six without feeling like a showroom.",
         gallery=["living-warm","living-white","living-eclectic"],
         materials=["Walnut veneer","Warm white laminate","Quartz ledge","Brass handles"],
         quote=[("TV unit","Walnut veneer, 450 mm deep",8,15000),("Window bench","Storage bench with cushions",6,11000),("Bar shelf","Walnut and glass",1,28000),("Ceiling and lighting","False ceiling with spots",110,350),("Installation","Site fitting and finish",1,22000)]),
    dict(slug="marble-walnut", title="Marble & walnut", type="Kitchen", location="Gurugram", year="2026", area="210 sq ft", duration="7 weeks",
         image="kitchen-marble",
         intro="A darker kitchen with a marble island, walnut tall units and a clear line between cooking and hosting.",
         brief="The client wanted a kitchen that could take a dinner party but still work for a quick breakfast.",
         approach="We put the tall units on the back wall, kept the island clear and used a marble-look quartz for the worktop and splashback.",
         result="A kitchen with a strong material pair and a clear working triangle.",
         gallery=["kitchen-marble","kitchen-sage","living-warm"],
         materials=["Walnut veneer tall units","White laminate base units","Marble-look quartz","Brass hardware"],
         quote=[("Base units","White laminate, 600 mm deep",9,14500),("Tall units","Walnut veneer",5,19000),("Countertop and splash","Quartz, 20 mm",28,4800),("Hardware","Soft-close hinges and channels",1,34000),("Installation","Site fitting and finish",1,30000)]),
    dict(slug="green-room", title="The green room", type="Living room", location="Delhi", year="2026", area="300 sq ft", duration="8 weeks",
         image="living-eclectic",
         intro="A living room built around one deep green wall, with furniture chosen to sit quietly against it.",
         brief="The client had a collection of art and wanted a room that could hold it without becoming a gallery.",
         approach="We painted one wall, kept the joinery low and used a mix of warm wood, rust and cream. The lighting is layered and dimmable.",
         result="A room that changes with the evening light.",
         gallery=["living-eclectic","living-warm","living-white"],
         materials=["Deep green emulsion","Walnut and cane","Linen upholstery","Warm dimmable lighting"],
         quote=[("Low media unit","Walnut veneer",8,16000),("Display shelf","Walnut and cane",6,12000),("Ceiling and lighting","False ceiling with dimmers",110,380),("Paint","Green feature wall",1,18000),("Installation","Site fitting and finish",1,26000)]),
    dict(slug="warm-stone-bath", title="Warm stone bath", type="Bathroom", location="Gurugram", year="2026", area="60 sq ft", duration="4 weeks",
         image="bathroom-luxury",
         intro="A compact bathroom with a double vanity, warm stone and a glass shower that keeps the room dry.",
         brief="The bathroom had a single sink and no storage. The client wanted two basins and a place for towels.",
         approach="We moved the vanity to the long wall, built a mirror cabinet and used a fixed glass panel for the shower.",
         result="Two basins, a dry floor and storage that closes.",
         gallery=["bathroom-luxury","bathroom-soft","bathroom-green"],
         materials=["Warm stone-look tile","Water-resistant ply vanity","Quartz top","Brass fittings"],
         quote=[("Vanity","Water-resistant ply with quartz top",6,18000),("Mirror cabinet","Mirror and storage",1,32000),("Shower partition","Toughened glass",1,28000),("Tile and waterproofing","Wall and floor",1,48000),("Installation","Site fitting and finish",1,22000)]),
    dict(slug="low-bed", title="The low bed", type="Bedroom", location="Noida", year="2026", area="180 sq ft", duration="6 weeks",
         image="bedroom",
         intro="A bedroom with a low bed, a full-height wardrobe and a reading corner by the window.",
         brief="The room had to hold a king-size bed, a wardrobe and a small desk without feeling full.",
         approach="We kept the bed low, built the wardrobe into the side wall and used a slim desk under the window.",
         result="A calm room with storage for two people.",
         gallery=["bedroom","storage","living-warm"],
         materials=["Oak laminate wardrobe","Fabric headboard","Oak veneer desk","Warm bedside lighting"],
         quote=[("Bed and headboard","King-size, fabric headboard",1,42000),("Wardrobe","Full height, oak laminate",1,78000),("Study desk","Wall-mounted oak",1,18000),("Lighting","Bedside and ceiling",1,16000),("Installation","Site fitting and finish",1,18000)]),
    dict(slug="storage-wall", title="The storage wall", type="Wardrobe", location="Gurugram", year="2026", area="90 sq ft", duration="5 weeks",
         image="storage",
         intro="A full wall of storage that reads as architecture, not furniture.",
         brief="The client needed more storage in a small room and did not want a wardrobe that blocked the light.",
         approach="We built a shallow full-height unit, used a mirror on one shutter and kept the handles flush.",
         result="A wall of storage that makes the room feel larger.",
         gallery=["storage","bedroom","kitchen-marble"],
         materials=["BWR ply carcass","Laminate shutters","Mirror panel","Soft-close hinges"],
         quote=[("Wardrobe carcass","BWR ply, full height",1,62000),("Shutters","Laminate and mirror",1,38000),("Internals","Drawers and shelves",1,26000),("Installation","Site fitting and finish",1,16000)]),
]

OFFERINGS = [
    dict(slug="homesic", title="HOMESIC", kicker="The studio",
         lede="Full-home design and build, from the first drawing to the final handover.",
         intro="HOMESIC is the design-build studio. One team plans, manufactures and installs the work. This is the core offering for homeowners who want one point of contact.",
         points=["One team for design, factory and site","A written stage plan and a fixed date","A material palette approved before production"],
         range=[("Kitchens","Layout, storage and finishes.","kitchen-sage"),("Wardrobes","Built to the room and the clothes.","storage"),("Full homes","Everything from the ceiling to the furniture.","living-eclectic")],
         gallery=["living-white","living-warm"]),
    dict(slug="decko-by-homesic", title="Decko by HOMESIC", kicker="A second line",
         lede="A focused interiors line for smaller, quicker projects.",
         intro="Decko by HOMESIC is the studio's smaller-format offering. It is for single rooms, standalone kitchens or wardrobes where a full-home project is more than the brief needs.",
         points=["Single-room and single-unit work","The same factory and site team","A shorter, focused scope"],
         range=[("A room","One room, planned properly.","living-white"),("A kitchen","The kitchen, without the rest of the house.","kitchen-marble"),("A wardrobe","A built-in storage solution.","storage")],
         gallery=["living-warm","bedroom"]),
]

SCOPE_ITEMS = ["Crockery units","Kids bedroom","False ceiling","TV unit","Movable furniture","Foyer design","Modular kitchen","Puja unit","Storage & wardrobe","Wallpaper","Lights","Wall paint"]

GENERAL_FAQS = [
    ("How does HOMESIC personalize interior designs?", "We understand your lifestyle, preferences and space requirements, then create customised designs that blend style, function and comfort."),
    ("Does HOMESIC provide end-to-end interior solutions?", "Yes. We manage design, 3D visualisation, material selection, execution and final handover under one team."),
    ("How does HOMESIC ensure quality and on-time delivery?", "We follow structured workflows, use premium materials and apply modern technology to deliver quality interiors within committed timelines."),
]

STATS = [("275+","Completed projects"),("30+","Skilled professionals"),("100%","Quality and sustainability focus"),("10+","Years of expertise")]

TEAM = [
    ("Tej Pratap Singh","Founder","Sets the studio's direction and stays close to every project, from the first drawing to handover."),
    ("Nisha Singh","Co-Founder","Leads design, delivery and operations across the studio."),
    ("Ritu Singh","Design Head","Sixteen years across residential interiors, modern offices and renovations."),
]

OFFICES = [
    ("Gurugram","New Palam Vihar, Block N, Phase 1, Sector 110, Gurugram, Haryana 122017."),
    ("Bokaro","Chas Main Road, near Gurudwara, Bhawani Puri Site, Bokaro, Jharkhand 827013."),
    ("Kanpur","112/718, Industrial Estate, Shastri Nagar, Kanpur, Uttar Pradesh 208005."),
    ("Dhanbad","Mahadev Nagar, Bhelatand Road, Chanchani Colony, Dhanbad, Jharkhand 826010."),
    ("Mumbai","Plot no. 120, flat no. 202, Parvati Apartment, Shiv Ganga Nagar, near Balaji Mandir, Ambarnath East, Thane, Maharashtra 421503."),
]

CATALOGUE = [
    ("Modular interiors", ["Kitchens","Home offices","Wardrobes","TV units","Crockery units","Bathrooms"]),
    ("Furniture", ["Beds","Pooja units","Dining sets","Kids furniture","Display racks","Chairs","Sofas","Mattresses"]),
    ("Appliances", ["Dishwashers","Ovens","Chimneys","Water purifiers","Taps","Fans","Sinks","Hobs"]),
    ("Custom carpentry", ["Doors","Wall panelling","Custom ceilings","Bespoke storage"]),
]

DESIGN_GALLERIES = {
    "modular-kitchen": [("Coastal chic","design-modular-kitchen-1"),("Modern modular","design-modular-kitchen-2"),("Sleek serenity","design-modular-kitchen-3"),("Dark elegance","design-modular-kitchen-4")],
    "living-room": [("Modern minimalist","design-living-room-1"),("Contemporary luxury","design-living-room-2"),("Scandinavian","design-living-room-3"),("Classic elegant","design-living-room-4")],
    "wardrobe": [("Contemporary oasis","design-wardrobe-1"),("Luminous loft","design-wardrobe-2"),("Stately greige walk-in","design-wardrobe-3"),("Floral escape guest","design-wardrobe-4")],
    "bedroom": [("Candy clouds girls' room","design-bedroom-1"),("Fuzzy and fun unisex room","design-bedroom-2"),("Color-me-fun kids' room","design-bedroom-3"),("Boisterously beige master","design-bedroom-4")],
    "bathroom": [("Walnut vibes","design-bathroom-1"),("Forest speckle terrazzo","design-bathroom-2"),("Deco dream","design-bathroom-3"),("Everyday zen","design-bathroom-4")],
    "home-office": [("Star-dusty pink office","design-home-office-1"),("Duplex study table","design-home-office-2"),("Flux study table","design-home-office-3"),("Step-up compact study","design-home-office-4")],
    "home-interior": [("Modern minimal modular kitchen","design-home-interior-1"),("Luxury island kitchen","design-home-interior-2"),("Compact smart kitchen","design-home-interior-3"),("Walk-in wardrobe with glass","design-home-interior-4")],
    "space-saving-interior": [("Eclectic theme living room","design-space-saving-interior-1"),("Vanalen extendable dining","design-space-saving-interior-2"),("Sectional sofa cum bed","design-space-saving-interior-3"),("Sofa-cum-bed space saving","design-space-saving-interior-4")],
}

RENDERS = [
    ("Kitchen · in progress","design-modular-kitchen-1","Kitchen","In progress"),
    ("Kitchen · render","design-modular-kitchen-4","Kitchen","Render"),
    ("Living room · render","design-living-room-2","Living room","Render"),
    ("Bedroom · in progress","design-bedroom-1","Bedroom","In progress"),
    ("Bathroom · render","design-bathroom-2","Bathroom","Render"),
    ("Wardrobe · render","design-wardrobe-3","Wardrobe","Render"),
    ("Home office · render","design-home-office-2","Home office","Render"),
    ("Full home · in progress","design-space-saving-interior-1","Full home","In progress"),
]

# ---------------------------------------------------------------- helpers
def e(x):
    return escape(str(x), quote=False)

def asset(root, name):
    return f"{root}assets/images/{name}.webp"

def link(root, path):
    return f"{root}{path}"

def page_title(title):
    if title == "HOMESIC Interiors & Design":
        return title
    return f"{title} | HOMESIC Interiors & Design"

def header(active, root):
    services = "".join(f'<a href="{root}services/{s["slug"]}/">{e(s["title"])}</a>' for s in SERVICES)
    cities = "".join(f'<a href="{root}{c["slug"]}/">{e(c["title"])}</a>' for c in CITIES)
    def navcls(key):
        return "active" if active == key else ""
    return f'''
<header class="site-header" id="siteHeader">
  <div class="wrap header-inner">
    <a class="brand" href="{root}" aria-label="HOMESIC home">
      <img src="{root}assets/homesic-mark-velvet.png" alt="">
      <span><b>HOMESIC</b><small>Interiors &amp; Design</small></span>
    </a>
    <nav class="nav" aria-label="Main navigation">
      <a class="{navcls("work")}" href="{root}projects/">Work</a>
      <div class="nav-item">
        <a class="{navcls("services")}" href="{root}services/">Services</a>
        <div class="dropdown">{services}</div>
      </div>
      <div class="nav-item">
        <span class="nav-parent {navcls("estimators")}" tabindex="0">Estimators</span>
        <div class="dropdown estimator-drop">
          <a href="{ESTIMATOR_URL}" target="_blank" rel="noopener">Kitchen cost estimator</a>
          <a href="{WARDROBE_URL}" target="_blank" rel="noopener">Wardrobe cost estimator</a>
        </div>
      </div>
      <div class="nav-item">
        <a class="nav-parent {navcls("cities")}" href="{root}cities/">Cities</a>
        <div class="dropdown cities-drop">{cities}</div>
      </div>
      <a class="{navcls("about")}" href="{root}about/">About</a>
      <a class="{navcls("contact")}" href="{root}contact-us/">Contact</a>
    </nav>
    <button class="btn header-cta" data-open-booking>Book a call</button>
    <a class="header-wa" href="https://wa.me/918527025058" target="_blank" rel="noopener" aria-label="Chat on WhatsApp" title="WhatsApp"><svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>
    <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span></button>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu" hidden>
  <nav aria-label="Mobile navigation">
    <a href="{root}projects/">Work</a>
    <details><summary>Services</summary>{services}</details>
    <details><summary>Estimators</summary><div class="menu-estimators"><a class="menu-estimator" href="https://araryankumar29.github.io/homesic-kitchen-estimator/" target="_blank" rel="noopener"><span class="menu-est-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15h0"/></svg></span><span><b>Kitchen Estimator</b><small>Get a free price</small></span><em>Open</em></a><a class="menu-estimator" href="{WARDROBE_URL}" target="_blank" rel="noopener"><span class="menu-est-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v12H4zM8 7V5h8v2M8 12h8M8 15h5"/></svg></span><span><b>Wardrobe Estimator</b><small>Get a free price</small></span><em>Open</em></a></div></details>
    <details><summary>Cities</summary>{cities}</details>
    <a href="{root}about/">About</a>
    <a href="{root}press/">Press</a>
    <a href="{root}contact-us/">Contact</a>
  </nav>
  <div class="mobile-menu-actions"><button class="btn" data-open-booking>Book a call</button><a class="btn btn-outline" href="https://wa.me/918527025058" target="_blank" rel="noopener">WhatsApp</a></div>
  <p>Gurugram · Delhi NCR<br><a href="tel:+918527025058">+91 85270 25058</a></p>
</div>'''

def footer(root):
    service_links = "".join(f'<a href="{root}services/{s["slug"]}/">{e(s["title"])}</a>' for s in SERVICES[:5])
    guide_links = "".join(f'<a href="{root}guides/{g["slug"]}/">{e(g["short"])}</a>' for g in GUIDES[:4])
    city_links = "".join(f'<a href="{root}{c["slug"]}/">{e(c["title"])}</a>' for c in CITIES)
    return f'''
<footer class="footer">
  <div class="wrap footer-grid">
    <div class="footer-brand"><a class="brand brand-footer" href="{root}"><img src="{root}assets/homesic-mark-velvet.png" alt=""><span><b>HOMESIC</b><small>Interiors &amp; Design</small></span></a><p>Design-build interiors for homes across India.</p><p class="footer-offerings"><a href="{root}homesic/">HOMESIC</a> · <a href="{root}decko-by-homesic/">Decko by HOMESIC</a></p><p class="footer-offerings"><a href="{root}testimonials/">Testimonials</a> · <a href="{root}press/">Press</a> · <a href="{ESTIMATOR_URL}" target="_blank" rel="noopener">Kitchen estimator</a></p></div>
    <div class="footer-col"><h3>Services</h3>{service_links}</div>
    <div class="footer-col"><h3>Guides</h3>{guide_links}</div>
    <div class="footer-col footer-cities"><h3>Cities</h3>{city_links}</div>
    <div class="footer-col footer-contact"><h3>Contact</h3><p><a href="tel:+918527025058">+91 85270 25058</a><br><a href="tel:+918210454320">+91 82104 54320</a><br><a href="mailto:care@homsic.com">care@homsic.com</a></p><p>New Palam Vihar, Block N, Phase 1,<br>Sector 110, Gurugram, Haryana 122017</p><p class="footer-cin">CIN U31009JH2024PTC023706</p></div>
  </div>
  <div class="wrap footer-bottom"><span>© <span id="year">2026</span> HOMESIC Interiors &amp; Design Pvt. Ltd.</span><span>Gurugram · Delhi NCR · Jharkhand</span></div>
</footer>'''

def booking_dialog(root):
    times = ["10:00 AM", "11:00 AM", "12:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"]
    opts = "".join(f"<option>{t}</option>" for t in times)
    return f'''
<dialog class="booking-dialog" id="bookingDialog">
  <button class="dialog-close" id="bookingClose" aria-label="Close">×</button>
  <h3>Book a call.</h3>
  <p class="dialog-copy">Only your name and phone number are required. Date, time and city are optional. No payment, no commitment.</p>
  <form id="bookingForm" novalidate>
    <div class="booking-row"><label for="bookingName">Your name<input id="bookingName" name="name" autocomplete="name" placeholder="Arya Kumar" required></label><label for="bookingPhone">Phone<input id="bookingPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="+91 98..." required></label></div>
    <label for="bookingCity">City <span class="optional">(optional)</span><select id="bookingCity" name="city"><option value="">Select a city</option>{"".join(f"<option>{e(c['title'])}</option>" for c in CITIES)}<option>Other</option></select></label>
    <div class="booking-row"><label for="bookingDate">Preferred date <span class="optional">(optional)</span><input id="bookingDate" name="date" type="date"></label><label for="bookingTime">Preferred time <span class="optional">(optional)</span><select id="bookingTime" name="time"><option value="">Select a time</option>{opts}</select></label></div>
    <label for="bookingNote">What would you like to discuss?<textarea id="bookingNote" name="note" rows="3" placeholder="Kitchen, wardrobes, full home"></textarea></label>
    <p class="form-error" id="bookingError" role="alert"></p>
    <button class="btn" type="submit">Request this call</button>
    <p class="dialog-small">We confirm the slot on WhatsApp. Prefer to write? <a href="{root}contact-us/">Send an enquiry</a> or call <a href="tel:+918527025058">+91 85270 25058</a>.</p>
  </form>
  <div class="dialog-success" id="bookingSuccess" hidden><h4>Call requested.</h4><p>We will confirm your preferred date and time on WhatsApp within one working day.</p><div class="booking-estimator-prompt"><p class="dialog-kicker">While you wait</p><h4>Get a free kitchen price.</h4><p>The Kitchen Estimator uses your room measurements, layout and finishes to give you an indicative price in a few minutes. No payment and no commitment.</p><a class="btn" href="https://araryankumar29.github.io/homesic-kitchen-estimator/" target="_blank" rel="noopener">Open Kitchen Estimator</a></div></div>
</dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>'''

def page_shell(title, desc, path, root, body, active=""):
    canonical = SITE + ("/" + path if path else "/")
    return f'''<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(page_title(title))}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{e(page_title(title))}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="{root}assets/images/kitchen-sage.webp">
<link rel="icon" href="{root}assets/homesic-mark-velvet.png">
<link rel="preload" as="image" href="{root}assets/images/kitchen-sage.webp">
<link rel="stylesheet" href="{root}assets/fonts/cormorant.css">
<link rel="stylesheet" href="{root}styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{header(active, root)}
<main id="main">{body}</main>
{footer(root)}
<button class="mobile-cta" data-open-booking>Book a call</button>
{booking_dialog(root)}
<dialog class="lightbox" id="lightbox">
  <button class="lightbox-close" id="lightboxClose" aria-label="Close image">×</button>
  <div class="lightbox-stage"><img id="lightboxImage" alt=""></div>
  <div class="lightbox-bar"><p id="lightboxCaption"></p><a class="lightbox-link" id="lightboxLink" hidden>Open page</a><div class="lightbox-nav"><button id="lightboxPrev" aria-label="Previous image">←</button><button id="lightboxNext" aria-label="Next image">→</button></div></div>
</dialog>
<dialog class="info-dialog" id="paymentDialog">
  <button class="dialog-close" id="paymentClose" aria-label="Close">×</button>
  <p class="dialog-kicker" id="paymentKicker">Payment stage</p>
  <div class="payment-dialog-head"><b id="paymentShare">10%</b><h3 id="paymentTitle">Booking</h3></div>
  <p class="dialog-copy" id="paymentCopy"></p>
  <div class="payment-terms" id="paymentTerms"></div>
  <p class="dialog-small">Payment terms come from the HOMESIC pricing guide and the signed project schedule.</p>
</dialog>
<script src="{root}app.js"></script>
</body>
</html>'''

def hero(kicker, title, lede, image, alt, root, crumbs, ctas=True):
    crumb = " / ".join(f'<a href="{root}{p}">{e(t)}</a>' if p else f'<span>{e(t)}</span>' for t, p in crumbs)
    actions = f'<button class="btn" data-open-booking>Book a call</button><a class="text-link" href="{root}projects/">See the work</a>' if ctas else ""
    return f'''
<section class="page-hero">
  <div class="wrap">
    <nav class="breadcrumbs" aria-label="Breadcrumb">{crumb}</nav>
    <div class="page-hero-grid">
      <div class="page-hero-copy"><p class="kicker">{e(kicker)}</p><h1>{e(title)}</h1><p class="page-lede">{e(lede)}</p><div class="hero-actions">{actions}</div></div>
      <div class="page-hero-media"><img src="{asset(root,image)}" alt="{e(alt)}" width="1376" height="768"></div>
    </div>
  </div>
</section>'''

def cta_band(root, title="Start with a conversation.", text="Tell us the rooms, the city and a rough budget. We will tell you what is realistic."):
    return f'''
<section class="cta-band">
  <div class="wrap cta-grid"><div><h2>{e(title)}</h2><p>{e(text)}</p><p class="cta-proof">One team. Every trade. 10-year warranty.</p></div><div><button class="btn" data-open-booking>Book a call</button><p class="cta-phone">Or call <a href="tel:+918527025058">+91 85270 25058</a></p></div></div>
</section>'''

def service_cards(root, slugs):
    out = ""
    for slug in slugs:
        s = ALIAS[slug]
        out += f'<a class="listing-card" href="{root}services/{s["slug"]}/"><img src="{asset(root,s["image"])}" alt="{e(s["short"])}" loading="lazy"><div><span>Service</span><h3>{e(s["title"])}</h3><p>{e(s["lede"])}</p></div></a>'
    return out

def guide_cards(root, slugs):
    out = ""
    for slug in slugs:
        g = next(x for x in GUIDES if x["slug"] == slug)
        out += f'<a class="listing-card" href="{root}guides/{g["slug"]}/"><img src="{asset(root,g["image"])}" alt="{e(g["title"])}" loading="lazy"><div><span>Guide</span><h3>{e(g["title"])}</h3><p>{e(g["lede"])}</p></div></a>'
    return out

def project_cards(root, slugs):
    titles = ["Living room","Kitchen","Bathroom","Bedroom","Wardrobe","Home office","Living room","Kitchen"]
    out = ""
    for i, slug in enumerate(slugs):
        out += f'<figure class="project-card"><img src="{asset(root,slug)}" alt="{titles[i % len(titles)]}" loading="lazy"><figcaption><span>{titles[i % len(titles)]}</span><b>HOMESIC</b></figcaption></figure>'
    return out


def inr(n):
    return f"₹{n:,.0f}"

def project_index_cards(root):
    out = ""
    for p in PROJECTS:
        out += f'<a class="project-card" data-category="{e(p["type"])}" href="{p["slug"]}/"><img src="{asset(root,p["image"])}" alt="{e(p["title"])}" loading="lazy"><figcaption><span>{e(p["type"])} · {e(p["location"])}</span><b>{e(p["title"])}</b></figcaption></a>'
    return out

def project_page(p):
    sub = sum(qty * rate for _, _, qty, rate in p["quote"])
    gst = round(sub * 0.18)
    total = sub + gst
    quote_rows = "".join(f'<tr><td><b>{e(item)}</b><br><span>{e(spec)}</span></td><td>{qty}</td><td>{inr(rate)}</td><td>{inr(qty * rate)}</td></tr>' for item, spec, qty, rate in p["quote"])
    pay_rows = ""
    for label, share, when in [("Booking", .10, "On booking"), ("Production", .50, "Before production"), ("Shutters & hardware", .35, "Carcass installed"), ("Handover", .05, "On handover")]:
        pay_rows += f'<tr><td><b>{label}</b><br><span>{when}</span></td><td class="pay-share">{int(share*100)}%</td><td>{inr(round(total*share))}</td></tr>'
    gallery = "".join(f'<figure><img src="{asset("../../", img)}" alt="{e(p["title"])}" loading="lazy"></figure>' for img in p["gallery"])
    materials = "".join(f'<div class="material-card"><h3>{e(m.split(",",1)[0])}</h3><p>{e(m.split(",",1)[1] if "," in m else "Selected for this project.")}</p></div>' for m in p["materials"])
    body = hero(p["type"], p["title"], p["intro"], p["image"], p["title"], "../../", [("Home",""),("Work","projects/"),(p["title"],"")])
    body += f'''
<section class="page-section"><div class="wrap project-meta">
  <div><span>Location</span><b>{e(p["location"])}</b></div><div><span>Type</span><b>{e(p["type"])}</b></div><div><span>Year</span><b>{e(p["year"])}</b></div><div><span>Area</span><b>{e(p["area"])}</b></div><div><span>Duration</span><b>{e(p["duration"])}</b></div>
</div></section>
<section class="page-section alt"><div class="wrap project-story">
  <div><p class="kicker">The brief</p><h2>The brief.</h2><p class="lead">{e(p["brief"])}</p><p class="body-copy">{e(p["approach"])}</p><p class="body-copy">{e(p["result"])}</p></div>
  <div class="side-image"><img src="{asset("../../", p["gallery"][0])}" alt="{e(p["title"])}" loading="lazy"></div>
</div></section>
<section class="page-section"><div class="wrap"><div class="section-head"><div><p class="kicker">Inside</p><h2>Materials and details.</h2></div></div><div class="material-grid">{materials}</div><div class="gallery-grid project-gallery">{gallery}</div></div></section>
<section class="page-section alt"><div class="wrap quote-layout">
  <div><p class="kicker">Indicative quotation</p><h2>What a similar scope costs.</h2><p class="body-copy">A sample quote for the same scope. Final pricing follows site measurement, material selection and GST. This is not a bill.</p>
  <table class="quote-table"><thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>{quote_rows}</tbody></table>
  <div class="quote-summary"><div><span>Subtotal</span><b>{inr(sub)}</b></div><div><span>GST 18%</span><b>{inr(gst)}</b></div><div class="quote-total"><span>Indicative total</span><b>{inr(total)}</b></div></div></div>
  <aside class="pay-card"><h3>Payment schedule.</h3><p class="pay-intro">Four stages.</p><table><thead><tr><th>Stage</th><th>Share</th><th>Amount</th></tr></thead><tbody>{pay_rows}</tbody></table><p class="token-small">The 10% booking payment confirms the schedule. The sample is indicative, not a demand.</p><button class="btn" data-open-booking>Book a call</button></aside>
</div></section>
{cta_band("../../", "Want a scope like this?")}
'''
    return body

def testimonials_body():
    cards = "".join(f'<figure class="testimonial-page-card"><blockquote>{e(q)}</blockquote><figcaption><b>{e(n)}</b><span>HOMESIC client</span></figcaption></figure>' for n, q in TESTIMONIALS)
    body = hero("Testimonials", "What clients said.", "The exact testimonials published on the previous HOMESIC website. No new quotes have been added.", "living-white", "Light living room by HOMESIC", "../", [("Home",""),("Testimonials","")], False)
    body += f'''
<section class="page-section"><div class="wrap"><div class="testimonial-page-grid">{cards}</div></div></section>
{cta_band("../")}
'''
    return body

def press_body():
    cards = ""
    for item in PRESS:
        cards += f'''
<a class="press-item" href="{item['url']}" target="_blank" rel="noopener">
  <div class="press-logo"><img src="../assets/press/{item['logo']}" alt="{e(item['name'])}"></div>
  <div><span>{e(item['name'])} · {e(item['date'])}</span><h3>{e(item['title'])}</h3><p>{e(item['excerpt'])}</p><b>Read the article</b></div>
</a>'''
    media = "".join(f'<div class="press-media-item"><img src="../assets/press/{logo}" alt="{e(name)}" loading="lazy"><span>{e(name)}</span></div>' for name, logo in MEDIA)
    body = hero("Press", "HOMESIC in the press.", "The studio has been featured across eight media outlets. Four articles are linked below.", "living-white", "Light living room by HOMESIC", "../", [("Home",""),("Press","")], False)
    body += f'''
<section class="page-section"><div class="wrap"><div class="press-intro"><h2>Featured in eight outlets.</h2><p>These are the media outlets that have featured HOMESIC.</p></div><div class="press-media-grid">{media}</div></div></section>
<section class="page-section alt"><div class="wrap"><div class="press-intro"><h2>Coverage.</h2><p>Four articles as published. The words are theirs, not ours.</p></div><div class="press-list">{cards}</div></div></section>
{cta_band("../", "Talk to the studio.")}
'''
    return body

# ---------------------------------------------------------------- bodies
def home_body():
    src = (ROOT / "index.html").read_text(encoding="utf-8")
    start = src.index('<main id="main">') + len('<main id="main">')
    end = src.index('</main>')
    body = src[start:end]
    # home links
    body = body.replace('href="#work"', 'href="projects/"')
    # service cards -> links
    for s in SERVICES:
        body = re.sub(
            rf'<article class="service-card (card-\w+)"><h3>{re.escape(s["short"])}</h3>(.*?)</article>',
            rf'<a class="service-card \1" href="services/{s["slug"]}/"><h3>{s["short"]}</h3>\2</a>',
            body, flags=re.S)
    # work items -> project links
    body = re.sub(r'<article class="work-item([^"]*)">(.*?)</article>', r'<a class="work-item\1" href="projects/">\2</a>', body, flags=re.S)
    # map the home work cards to their project detail pages
    for p in PROJECTS:
        pattern = rf'(<a class="work-item[^"]*" href=")projects/(?:index\.html)?(">(?:(?!</a>).)*?<img src="assets/images/{p["image"]}\.webp")'
        body = re.sub(pattern, rf'\1projects/{p["slug"]}/\2', body, flags=re.S)
    return body

def service_body(s):
    related = service_cards("../../", s["related"])
    scope = "".join(f"<li>{e(x)}</li>" for x in s["scope"])
    materials = "".join(f'<div class="material-card"><h3>{e(m.split(",",1)[0])}</h3><p>{e(m.split(",",1)[1] if "," in m else "Selected for daily use.")}</p></div>' for m in s["materials"])
    faqs = "".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in s["faq"])
    design_items = DESIGN_GALLERIES[s["slug"]]
    gallery = "".join(f'<figure class="design-card"><img src="{asset("../../", img)}" alt="{e(name)}" loading="lazy"><figcaption>{e(name)}</figcaption></figure>' for name, img in design_items)
    body = hero("Service", s["title"], s["lede"], s["image"], f"{s['title']} by HOMESIC", "../../", [("Home",""),("Services","services/"),(s["title"],"")])
    body += f'''
<section class="page-section"><div class="wrap split">
  <div><p class="kicker">The scope</p><h2>What is included.</h2><p class="lead">{e(s["intro"])}</p><ul class="checklist">{scope}</ul></div>
  <div class="side-image"><img src="{asset("../../", s["image"])}" alt="{e(s["title"])}" loading="lazy"></div>
</div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">Materials</p><h2>Three decisions.</h2></div></div><div class="material-grid">{materials}</div></div></section>
<section class="page-section"><div class="wrap"><div class="section-head"><div><h2>Popular designs.</h2></div><a class="text-link" href="../../projects/">All projects</a></div><div class="design-grid">{gallery}</div></div></section>
<section class="process-band"><div class="wrap"><div class="section-head"><div><p class="kicker">Process</p><h2>From drawing<br>to handover.</h2></div></div><div class="process-row"><div><span>01</span><b>Design</b><p>Floor plan and 3D drawing.</p></div><div><span>02</span><b>Build</b><p>Factory production with a date.</p></div><div><span>03</span><b>Install</b><p>Site installation and handover.</p></div></div></div></section>
<section class="page-section"><div class="wrap faq-split"><div><p class="kicker">Questions</p><h2>Good to know.</h2></div><div class="faq">{faqs}</div></div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">Next</p><h2>Related services.</h2></div></div><div class="listing-grid">{related}</div></div></section>
{cta_band("../../")}
'''
    return body

def guide_body(g):
    toc = "".join(f"<a href=\"#s{i}\">{e(h)}</a>" for i, (h, p) in enumerate(g["sections"], 1))
    sections = ""
    for i, (h, p) in enumerate(g["sections"], 1):
        sections += f'<h2 id="s{i}">{e(h)}</h2><p>{e(p)}</p>'
        if i <= 3:
            img = [g["image"], "living-warm", "kitchen-marble"][i-1]
            sections += f'<figure class="article-image"><img src="{asset("../../", img)}" alt="{e(g["title"])}" loading="lazy"></figure>'
    bullets = "".join(f"<li>{e(x)}</li>" for x in g["bullets"])
    related = guide_cards("../../", [x["slug"] for x in GUIDES if x["slug"] != g["slug"]][:3])
    body = hero("Guide", g["title"], g["lede"], g["image"], g["title"], "../../", [("Home",""),("Guides",""),(g["title"],"")])
    body += f'''
<section class="page-section"><div class="wrap article-layout">
  <aside class="toc"><p class="kicker">In this guide</p>{toc}<a class="text-link" href="../../contact-us/">Ask the studio</a></aside>
  <article class="article-body"><p class="lead">{e(g["intro"])}</p>{sections}<h2>Before you start</h2><ul class="checklist">{bullets}</ul></article>
</div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">More guides</p><h2>Keep reading.</h2></div></div><div class="listing-grid">{related}</div></div></section>
{cta_band("../../")}
'''
    return body

def city_body(c):
    services = service_cards("../", ["modular-kitchen","living-room","wardrobe","home-interior"])
    projects = project_cards("../", ["kitchen-sage","living-white","bedroom"])
    faqs = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in [
        (f"Do you work in {c['title']}?", "Yes. The studio works across the city and the surrounding area. Share your location and we will confirm the site visit."),
        ("Can I visit a site?", "Ask for current references in your area. We share what is available at the time."),
        ("How do we start?", "Send a floor plan, the rooms and a rough budget. We will set up a call or a site visit."),
    ])
    body = hero("City", f"Interiors in {c['title']}.", c["intro"], c["image"], f"Interiors in {c['title']}", "../", [("Home",""),("Cities",""),(c["title"],"")])
    body += f'''
<section class="page-section"><div class="wrap split">
  <div><p class="kicker">The area</p><h2>Where we work.</h2><p class="lead">Our {c['title']} projects are planned by the same studio team and produced in the same factory as our Gurugram work.</p><p class="body-copy">Areas we regularly work in: {e(c['areas'])}.</p><a class="text-link" href="../contact-us/">Book a local visit</a></div>
  <div class="side-image"><img src="{asset("../", c["image"])}" alt="{e(c["title"])}" loading="lazy"></div>
</div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">Services</p><h2>What we can do here.</h2></div></div><div class="listing-grid">{services}</div></div></section>
<section class="page-section"><div class="wrap"><div class="section-head"><div><p class="kicker">Projects</p><h2>Recent work.</h2></div><a class="text-link" href="../projects/">All projects</a></div><div class="project-grid">{projects}</div></div></section>
<section class="page-section alt"><div class="wrap faq-split"><div><p class="kicker">Questions</p><h2>{e(c["title"])} FAQs.</h2></div><div class="faq">{faqs}</div></div></section>
{cta_band("../", f"Start a project in {c['title']}.")}
'''
    return body

def cities_body():
    cards = "".join(f'<a class="city-card" href="../{c["slug"]}/"><img src="{asset("../", c["image"])}" alt="{e(c["title"])}" loading="lazy"><div><span>City</span><h3>{e(c["title"])}</h3><p>{e(c["areas"])}</p></div></a>' for c in CITIES)
    body = hero("Cities", "Interiors across India.", "HOMESIC works from Gurugram and Jharkhand across Delhi NCR, Mumbai, Pune and Kolkata.", "kitchen-sage", "Modular kitchen by HOMESIC", "../", [("Home",""),("Cities","")], False)
    body += f'''
<section class="page-section"><div class="wrap"><div class="city-grid">{cards}</div></div></section>
{cta_band("../")}
'''
    return body

def offering_body(o):
    points = "".join(f"<li>{e(p)}</li>" for p in o["points"])
    range_cards = "".join(f'<div class="range-card"><img src="{asset("../", img)}" alt="{e(t)}" loading="lazy"><h3>{e(t)}</h3><p>{e(x)}</p></div>' for t,x,img in o["range"])
    gallery = "".join(f'<figure><img src="{asset("../", img)}" alt="{e(o["title"])}" loading="lazy"></figure>' for img in o["gallery"])
    catalogue_section = ""
    if o["slug"] == "homesic":
        catalogue_section = '<section class="page-section alt"><div class="wrap"><div class="section-head"><div><h2>The wider catalogue.</h2></div><p class="head-note">Modular interiors, furniture, appliances and custom carpentry.</p></div><div class="catalogue-grid">' + "".join(f'<div class="catalogue-group"><h3>{e(g)}</h3><ul>' + "".join(f"<li>{e(item)}</li>" for item in items) + '</ul></div>' for g,items in CATALOGUE) + '</div></div></section>'
    body = hero(o["kicker"], o["title"], o["lede"], o["image"] if "image" in o else o["range"][0][2], o["title"], "../", [("Home",""),(o["title"],"")])
    body += f'''
<section class="page-section"><div class="wrap split"><div><p class="kicker">The offer</p><h2>What it is.</h2><p class="lead">{e(o["intro"])}</p><ul class="checklist">{points}</ul></div><div class="side-image"><img src="{asset("../", o["gallery"][0])}" alt="{e(o["title"])}" loading="lazy"></div></div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">The range</p><h2>What we make.</h2></div></div><div class="range-grid">{range_cards}</div></div></section>
<section class="page-section"><div class="wrap"><div class="section-head"><div><p class="kicker">Details</p><h2>Inside the work.</h2></div></div><div class="gallery-grid two">{gallery}</div></div></section>
{catalogue_section}
{cta_band("../")}
'''
    return body

# ---------------------------------------------------------------- build
# read home before overwriting
home = home_body()

# Home
out = page_shell("HOMESIC Interiors & Design", "A portfolio of homes designed, built and installed by HOMESIC. Kitchens, wardrobes and full interiors across India.", "", "", home, "home")
(ROOT / "index.html").write_text(out, encoding="utf-8")

# About
about_body = hero("The studio", "One team, from drawing to handover.", "HOMESIC is a design-build studio in Gurugram. We plan, make and install the work, so one team owns the drawing, the finish and the date.", "living-warm", "Warm living room by HOMESIC", "../", [("Home",""),("Studio","")])
about_body += f'''
<section class="page-section"><div class="wrap split"><div><p class="kicker">Our story</p><h2>A studio built around the site.</h2><p class="lead">HOMESIC Interiors &amp; Design Pvt. Ltd. works with homeowners across India.</p><p class="body-copy">The studio started with a simple problem: the designer, the factory and the installation team rarely share the same drawing. We built one team around all three. That means fewer handoffs, a written stage plan and someone accountable for the last detail.</p><p class="body-copy">Our work is residential: kitchens, wardrobes, living rooms, bedrooms, bathrooms and full homes.</p></div><div class="side-image"><img src="../assets/images/living-eclectic.webp" alt="Eclectic living room by HOMESIC" loading="lazy"></div></div></section>
<section class="stats-band"><div class="wrap stat-grid">{"".join(f"<div><b>{v}</b><span>{l}</span></div>" for v,l in STATS)}</div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><p class="kicker">How we work</p><h2>Four working rules.</h2></div></div><div class="value-grid"><div><span>01</span><h3>One owner</h3><p>One team owns the drawing, the factory date and the site.</p></div><div><span>02</span><h3>Price before work</h3><p>The scope and the cost are written before production.</p></div><div><span>03</span><h3>Build for the room</h3><p>Every unit is made to the measured space, not a standard size.</p></div><div><span>04</span><h3>Finish the detail</h3><p>The last 10% is what makes a home feel finished.</p></div></div></div></section>
<section class="page-section alt"><div class="wrap split"><div><h2>Sustainability is a material decision.</h2><p class="lead">At HOMESIC, sustainability is part of the design approach: eco-friendly materials, energy-efficient solutions and planning that promotes healthier, longer-lasting homes.</p><p class="body-copy">We choose materials for how they age, how they are maintained and how they affect the people living with them.</p></div><div class="side-image"><img src="../assets/images/bathroom-green.webp" alt="Bathroom with green stone and plants" loading="lazy"></div></div><div class="wrap practice-grid"><div><h3>Sustainable designs</h3><p>Materials and layouts chosen for a longer life.</p></div><div><h3>On-time delivery</h3><p>A stage plan with a named owner and a date.</p></div><div><h3>Smart technology</h3><p>Lighting, storage and services planned together.</p></div><div><h3>Trend-forward interiors</h3><p>Current ideas used where they solve a real need.</p></div></div></section>
<section class="page-section"><div class="wrap"><div class="section-head"><div><h2>The people behind the work.</h2></div></div><div class="team-profile-grid">{"".join(f"<div class=team-profile><span>{''.join(x[0] for x in t.split()[:2])}</span><h3>{e(t)}</h3><small>{e(role)}</small><p>{e(bio)}</p></div>" for t,role,bio in TEAM)}</div></div></section>
{cta_band("../")}
'''
out = page_shell("About", "HOMESIC is a design-build interiors studio in Gurugram. Meet the team and the working rules behind the homes.", "about/", "../", about_body, "about")
(ROOT / "about").mkdir(exist_ok=True)
(ROOT / "about/index.html").write_text(out, encoding="utf-8")

# Services index
service_cards_html = "".join(f'<a class="listing-card" href="{s["slug"]}/"><img src="../assets/images/{s["image"]}.webp" alt="{e(s["title"])}" loading="lazy"><div><span>Service</span><h3>{e(s["title"])}</h3><p>{e(s["lede"])}</p></div></a>' for s in SERVICES)
service_index_body = hero("Services", "Every room, one team.", "Kitchens, wardrobes, living rooms and full homes. Choose the scope; the studio handles design, production and installation.", "kitchen-sage", "Modular kitchen by HOMESIC", "../", [("Home",""),("Services","")])
service_index_body += f'''
<section class="page-section"><div class="wrap"><div class="section-head"><div><p class="kicker">What we make</p><h2>Eight services.<br>One standard.</h2></div></div><div class="listing-grid">{service_cards_html}</div></div></section>
<section class="process-band"><div class="wrap"><div class="section-head"><div><p class="kicker">Process</p><h2>From drawing<br>to handover.</h2></div></div><div class="process-row"><div><span>01</span><b>Design</b><p>Floor plan and 3D drawing.</p></div><div><span>02</span><b>Build</b><p>Factory production with a date.</p></div><div><span>03</span><b>Install</b><p>Site installation and handover.</p></div></div></div></section>
{cta_band("../")}
'''
out = page_shell("Services", "Interiors services from HOMESIC: kitchens, wardrobes, living rooms, bedrooms, bathrooms, home offices and full homes.", "services/", "../", service_index_body, "services")
(ROOT / "services").mkdir(exist_ok=True)
(ROOT / "services/index.html").write_text(out, encoding="utf-8")

# Service pages
for s in SERVICES:
    d = ROOT / "services" / s["slug"]
    d.mkdir(parents=True, exist_ok=True)
    body = service_body(s)
    out = page_shell(s["title"], s["lede"], f"services/{s['slug']}/", "../../", body, "services")
    (d / "index.html").write_text(out, encoding="utf-8")

# Projects
project_cards_html = project_index_cards("../")
projects_body = hero("Selected work", "Homes, recently finished.", "A selection of kitchens, wardrobes and living rooms. Every project starts with a floor plan and a real budget.", "living-white", "Living room by HOMESIC", "../", [("Home",""),("Work","")])
projects_body += f'''
<section class="page-section"><div class="wrap"><div class="section-head"><div><h2>Eight rooms.</h2></div><p class="head-note">Images are from current HOMESIC projects and renders. Ask for local references before you start.</p></div><div class="project-filters" role="group" aria-label="Filter projects"><button class="active" data-filter="all">All</button><button data-filter="Kitchen">Kitchens</button><button data-filter="Living room">Living rooms</button><button data-filter="Bathroom">Bathrooms</button><button data-filter="Bedroom">Bedrooms</button><button data-filter="Wardrobe">Wardrobes</button></div><div class="project-grid">{project_cards_html}</div><div class="render-head"><h3>Renders and work in progress.</h3><button class="text-link" data-open-renders>View all renders</button></div><div class="render-grid" id="renders">{"".join(f'<figure class=render-card><img src="{asset("../", img)}" alt="{e(name)}" loading="lazy"><figcaption><span>{e(status)}</span><b>{e(name)}</b></figcaption></figure>' for name,img,cat,status in RENDERS)}</div></div></section>
{cta_band("../")}
'''
out = page_shell("Projects", "HOMESIC interiors portfolio: kitchens, wardrobes, living rooms and full homes.", "projects/", "../", projects_body, "work")
(ROOT / "projects").mkdir(exist_ok=True)

(ROOT / "projects/index.html").write_text(out, encoding="utf-8")

# Project detail pages
for project in PROJECTS:
    d = ROOT / "projects" / project["slug"]
    d.mkdir(parents=True, exist_ok=True)
    body = project_page(project)
    out = page_shell(project["title"], project["intro"], f"projects/{project['slug']}/", "../../", body, "work")
    (d / "index.html").write_text(out, encoding="utf-8")


# Guides
for g in GUIDES:
    d = ROOT / "guides" / g["slug"]
    d.mkdir(parents=True, exist_ok=True)
    body = guide_body(g)
    out = page_shell(g["title"], g["lede"], f"guides/{g['slug']}/", "../../", body, "guides")
    (d / "index.html").write_text(out, encoding="utf-8")

# Cities index
cities_page = page_shell("Cities", "HOMESIC interiors across Gurugram, Delhi NCR, Jharkhand, Mumbai, Pune and Kolkata.", "cities/", "../", cities_body(), "cities")
(ROOT / "cities").mkdir(exist_ok=True)
(ROOT / "cities/index.html").write_text(cities_page, encoding="utf-8")

# Locations
for c in CITIES:
    d = ROOT / c["slug"]
    d.mkdir(exist_ok=True)
    body = city_body(c)
    out = page_shell(f"Interiors in {c['title']}", c["intro"], f"{c['slug']}/", "../", body, "cities")
    (d / "index.html").write_text(out, encoding="utf-8")

# Offerings at original paths
for o in OFFERINGS:
    d = ROOT / o["slug"]
    d.mkdir(exist_ok=True)
    body = offering_body(o)
    out = page_shell(o["title"], o["lede"], f"{o['slug']}/", "../", body, "")
    (d / "index.html").write_text(out, encoding="utf-8")

# Testimonials
testimonials_page = page_shell("Testimonials", "Client testimonials from the previous HOMESIC website.", "testimonials/", "../", testimonials_body(), "testimonials")
(ROOT / "testimonials").mkdir(exist_ok=True)
(ROOT / "testimonials/index.html").write_text(testimonials_page, encoding="utf-8")

# Press
press_page = page_shell("Press", "HOMESIC press coverage across eight media outlets.", "press/", "../", press_body(), "press")
(ROOT / "press").mkdir(exist_ok=True)
(ROOT / "press/index.html").write_text(press_page, encoding="utf-8")

# Contact
contact_body = hero("Contact", "Let's make your home.", "Tell us the rooms, the city and a rough budget. We will reply within one working day.", "living-white", "Living room by HOMESIC", "../", [("Home",""),("Contact","")], False)
contact_body += f'''
<section class="page-section"><div class="wrap contact-layout">
  <div><p class="kicker">Enquiry</p><h2>Tell us about the space.</h2><p class="lead">A floor plan helps, but it is not required. Start with the rooms and the budget.</p>
    <form class="contact-form" id="contactForm" novalidate>
      <div class="form-row"><label for="cName">Your name<input id="cName" name="name" autocomplete="name" placeholder="Arya Kumar" required></label><label for="cPhone">Phone<input id="cPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="+91 98..." required></label></div>
      <div class="form-row"><label for="cEmail">Email<input id="cEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com"></label><label for="cCity">City<select id="cCity" name="city" required><option value="">Select a city</option>{"".join(f"<option>{e(c['title'])}</option>" for c in CITIES)}<option>Other</option></select></label></div>
      <label for="cService">What do you need?<select id="cService" name="service"><option>Full home interiors</option><option>Modular kitchen</option><option>Wardrobes</option><option>Living room</option><option>Bedroom</option><option>Bathroom</option><option>Home office</option></select></label>
      <label for="cMessage">Anything else?<textarea id="cMessage" name="message" rows="4" placeholder="Floor plan, handover date, rooms to start with"></textarea></label>
      <button class="btn" type="submit">Send enquiry</button>
      
      <p class="form-error" id="contactError" role="alert"></p>
    </form>
    <div class="dialog-success" id="contactSuccess" hidden><h4>Enquiry received.</h4><p>We will reply within one working day. If it is urgent, call +91 85270 25058.</p></div>
  </div>
  <aside class="contact-aside"><p class="kicker">The studio</p><h3>Gurugram</h3><p>New Palam Vihar, Block N, Phase 1,<br>Sector 110, Gurugram, Haryana 122017</p><p><a href="tel:+918527025058">+91 85270 25058</a><br><a href="tel:+918210454320">+91 82104 54320</a><br><a href="mailto:care@homsic.com">care@homsic.com</a></p><a class="text-link" href="https://wa.me/message/IZBV3SNGKBMQB1" target="_blank" rel="noopener">Message on WhatsApp</a></aside>
</div></section>
<section class="page-section alt"><div class="wrap"><div class="section-head"><div><h2>Offices.</h2></div><p class="head-note">Gurugram and Jharkhand, with teams working across Delhi NCR and Mumbai.</p></div><div class="office-grid">{"".join(f"<div class=office><h3>{e(city)}</h3><p>{e(addr)}</p></div>" for city,addr in OFFICES)}<div class="office"><h3>Project enquiries</h3><p><a href="tel:+918527025058">+91 85270 25058</a><br><a href="tel:+918210454320">+91 82104 54320</a><br><a href="mailto:care@homsic.com">care@homsic.com</a></p></div></div><p class="office-note">Also serving Mumbai, Pune and Kolkata.</p></div></section>
'''
out = page_shell("Contact", "Contact HOMESIC Interiors & Design in Gurugram. Call, WhatsApp or send an enquiry.", "contact-us/", "../", contact_body, "contact")
(ROOT / "contact-us").mkdir(exist_ok=True)
(ROOT / "contact-us/index.html").write_text(out, encoding="utf-8")

# 404
notfound_body = hero("404", "That page is not here.", "The link may be old, or the page may have moved. Start with the work, the services or the studio.", "living-warm", "Warm living room", "", [("Home",""),("404","")], False)
notfound_body += f'''
<section class="page-section"><div class="wrap notfound-links"><a href="./">Home</a><a href="projects/">Work</a><a href="services/">Services</a><a href="contact-us/">Contact</a></div></section>
'''
out = page_shell("Page not found", "The page you are looking for is not here.", "404.html", "", notfound_body, "")
(ROOT / "404.html").write_text(out, encoding="utf-8")

paths = [""]
paths += ["about/", "services/", "projects/", "contact-us/"]
paths += [f"services/{x['slug']}/" for x in SERVICES]
paths += [f"guides/{x['slug']}/" for x in GUIDES]
paths += [f"{x['slug']}/" for x in CITIES]
paths += [f"projects/{x['slug']}/" for x in PROJECTS]
paths += ["cities/", "testimonials/", "press/", "homesic/", "decko-by-homesic/"]
urls = "".join(f"<url><loc>{SITE}/{path}</loc></url>" for path in paths)
(ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>', encoding="utf-8")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")


# Make every internal page link explicit so the site works from file:// as well as a server.
import re as _re
def _fix_internal_links():
    for file in ROOT.rglob("*.html"):
        html = file.read_text(encoding="utf-8")
        def repl(m):
            h = m.group(1)
            if h.startswith(("http://", "https://", "//", "mailto:", "tel:", "#", "data:")):
                return m.group(0)
            if h == "":
                return m.group(0)
            if h.endswith("/"):
                h = h + "index.html"
            return f'href="{h}"'
        html = _re.sub(r'href="([^"]*)"', repl, html)
        html = _re.sub(r'<p class="kicker">.*?</p>\s*', '', html)
        file.write_text(html, encoding="utf-8")
_fix_internal_links()

print("built pages")
for p in sorted(ROOT.glob("**/index.html")):
    print(p.relative_to(ROOT))
