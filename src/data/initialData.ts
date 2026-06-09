import { BlogPost, WebStory, Project, Service, User, Comment } from "../types";

export const initialUsers: User[] = [
  {
    id: "user-1",
    username: "Flora Fauna",
    email: "flora.fauna@example.com",
    role: "author",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
    password: "author123",
    authenticatorCode: "123456",
  },
  {
    id: "user-2",
    username: "Admin Shrawan",
    email: "shrawaneffects@gmail.com",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
    password: "admin123",
    authenticatorCode: "123456",
  },
  {
    id: "user-3",
    username: "Audrey Reader",
    email: "audrey@example.com",
    role: "reader",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
    password: "reader123",
    authenticatorCode: "123456",
  }
];

export const initialProjects: Project[] = [
  {
    id: "p-1",
    title: "Vervet Monkey Corridor Restoration",
    description: "Re-establishing natural links of high-canopy trees to secure safe monkey movement.",
    category: "Habitat Corridors",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p-2",
    title: "Marine Sanctuary Guarding Systems",
    description: "Autonomous marine tracking buoys and sensors protecting spawning reefs from trawlers.",
    category: "Ocean Guarding",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p-3",
    title: "Siberian Tiger Remote Bio-Sensors",
    description: "Anti-poaching mesh tracking nodes with thermal cameras and real-time alerts.",
    category: "Species Tracking",
    image: "https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=600&q=80"
  }
];

export const initialServices: Service[] = [
  {
    id: "s-1",
    title: "Biodiversity Modeling",
    description: "Custom AI predictive model tracking which wild habitats will dry out or undergo deforestation first.",
    iconName: "ShieldAlert"
  },
  {
    id: "s-2",
    title: "Rainforest Audits & Soundscape Monitoring",
    description: "Strategic placement of microphones within forest leaves to listen for illegal chainsaws and gunshots.",
    iconName: "Trees"
  },
  {
    id: "s-3",
    title: "Reef Restructuring & Coralline Planting",
    description: "Physically building low-voltage grid matrices to speed coral calcium growth six times over normal rates.",
    iconName: "HeartPulse"
  }
];

export const initialWebStories: WebStory[] = [
  {
    id: "ws-1",
    title: "Silent Night Flyers: A Closer Look at the Mystical World of Owls",
    coverImage: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=600&h=900&q=80",
    description: "Fauna & Flora has been using collective bio-systems monitoring to secure nesting zones for rare owls globally.",
    publisher: "Shrawan Effects Flora Unit",
    publisherLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=100&h=100&q=80",
    publishedDate: "2026-06-01",
    views: 1240,
    likes: 312,
    slug: "silent-night-flyers-mystical-owls",
    pages: [
      {
        id: "ws-1-p1",
        image: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=600&q=80",
        heading: "Apex Predators of the Dark",
        text: "Owls are highly specialized stealth birds. Their velvet-fringed feathers dampen the sound of rushing air, allowing them to glide silently over prey.",
        duration: 5
      },
      {
        id: "ws-1-p2",
        image: "https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=600&q=80",
        heading: "Binaural Hearing Systems",
        text: "Asymmetrical ear placements on their facial discs capture minute sonic differences. This enables pinpoint striking with zero visual visibility.",
        duration: 5
      },
      {
        id: "ws-1-p3",
        image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
        heading: "Protecting Ancient Woodlands",
        text: "Old hollow trunks are critical nests. We install micro-camera boxes to ensure logger detection and protect families in active reserves.",
        duration: 6
      }
    ]
  },
  {
    id: "ws-2",
    title: "Conserving Africa's Cape Floral Kingdom",
    coverImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&h=900&q=80",
    description: "A gorgeous array of endemic fynbos plants facing human encroachment pressures and agricultural space developments.",
    publisher: "Shrawan Effects Conservation Team",
    publisherLogo: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=100&h=100&q=80",
    publishedDate: "2026-06-03",
    views: 890,
    likes: 215,
    slug: "conserving-africa-cape-floral-kingdom",
    pages: [
      {
        id: "ws-2-p1",
        image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80",
        heading: "The Floral Crown of Africa",
        text: "Fynbos vegetation forms the bulk of the Cape Floral Kingdom, packing more plant diversity per square meter than rainforests.",
        duration: 5
      },
      {
        id: "ws-2-p2",
        image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
        heading: "The Threat of Fire & Growth",
        text: "Frequent synthetic fires and rapid urban expansion destroy unique Proteas. Restorations require delicate botanical sanctuary mappings.",
        duration: 5
      },
      {
        id: "ws-2-p3",
        image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
        heading: "Seeds of Rebirth",
        text: "Acoustic sensor sweeps protect wild meadows, helping floral trusts buy and annex lands to preserve wild diversity forever.",
        duration: 5
      }
    ]
  },
  {
    id: "ws-3",
    title: "Exploring the Majestic World of White Tigers",
    coverImage: "https://images.unsplash.com/photo-1602491453977-63a53f510cc1?auto=format&fit=crop&w=600&h=900&q=80",
    description: "Understanding genetic variations, natural adaptations, forest environments, and breeding truths of these majestic apex hunters.",
    publisher: "Tiger Sentinel Group",
    publisherLogo: "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=100&h=100&q=80",
    publishedDate: "2026-06-05",
    views: 1940,
    likes: 540,
    slug: "majestic-world-of-white-tigers",
    pages: [
      {
        id: "ws-3-p1",
        image: "https://images.unsplash.com/photo-1602491453977-63a53f510cc1?auto=format&fit=crop&w=600&q=80",
        heading: "Recessive Gene Wonders",
        text: "A white tiger is not a separate species, but a Bengal tiger homozygous for the rare chinchilla albinistic recessive allele.",
        duration: 5
      },
      {
        id: "ws-3-p2",
        image: "https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=600&q=80",
        heading: "Jungle Stealth Realities",
        text: "Despite the striking white and dark stripes, their unique coloring hampers wild survival, leaving them reliant on special sanctuaries.",
        duration: 6
      }
    ]
  }
];

export const initialPosts: BlogPost[] = [
  {
    id: "post-featured",
    title: "Guardians of the Pride: The Urgency of Lion Conservation Efforts",
    slug: "guardians-of-the-pride-lion-conservation",
    excerpt: "Lions are iconic symbols of wild majesty, but their survival hangs in a critical balance as habitat fragmentation and human-wildlife conflicts accelerate across African plains.",
    category: "Species",
    coverImage: "https://images.unsplash.com/photo-1614027164847-1b2809eb7b9b?auto=format&fit=crop&w=1200&h=700&q=80",
    author: {
      name: "Flora Fauna",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Wildlife Biologist"
    },
    createdAt: "September 12, 2023",
    views: 4250,
    likes: 832,
    readingTime: "6 min read",
    published: true,
    content: `<h3>The Thinning Circle of the Savannah</h3>
<p>Lions represent the top tier of apex predators that govern the food chains of continental Africa. Over the past fifty years, however, the wild lion population has plummeted by nearly 50%, forcing them into isolated, highly vulnerable pockets of protected sanctuaries.</p>

<p>Our team of experts works tirelessly to bring your vision to life, ensuring every project we undertake not only meets but exceeds expectations. We are dedicated to transforming your ideas into impactful digital experiences that resonate with your audience and drive success.</p>

<blockquote>"An ecosystem with its top predators removed is like a house without beams. It collapses slowly at first, then all at once."</blockquote>

<p>By protecting wild prides, we don’t just shield a single iconic cat. We preserve the vast dry grasslands, the countless ungulates below them in the feeding cycle, and the delicate river basins in which wild beasts drink.</p>

<h3>Integrating Scientific Field Work With Local Governance</h3>
<p>Success lies where science and communities intersect. By working closely with pastoralists, building predator-proof corrals, and employing high-tech tracking telemetry, we decrease critical human-wildlife encounters so livestock and pride lines can co-exist harmoniously.</p>`
  },
  {
    id: "post-pandas",
    title: "Unveiling the Enigmatic World of Giant Pandas",
    slug: "enigmatic-world-of-giant-pandas",
    excerpt: "Unveiling the enigmatic world of giant pandas, their unique bamboo diet dependencies, and modern high-elevation breeding success stories.",
    category: "Species",
    coverImage: "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Dr. Chen Wei",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Panda Research Director"
    },
    createdAt: "October 02, 2023",
    views: 1840,
    likes: 310,
    readingTime: "4 min read",
    published: true,
    content: `<p>For decades, the giant panda has stood as the ultimate symbol of global wildlife preservation struggles. Occupying the dense, high-elevation bamboo ecosystems of southwest China, these high-end specialists rely almost exclusively on select bamboo leaves for sustenance.</p>
<h4>A Victory of Restructured Habitats</h4>
<p>Thanks to strict Chinese state forestry mandates and massive reforestation programs, panda populations in the wild have slowly climbed back above 1,800 individuals, taking them off the endangered list back to "vulnerable". The focus must now remain on preserving continuous bamboo corridors to combat genetic isolation.</p>`
  },
  {
    id: "post-seas",
    title: "Protecting the unique and threatened seas",
    slug: "protecting-threatened-seas",
    excerpt: "Fauna & Flora has been using the collective knowledge and experience to protect marine systems, coral barrier structures, and crucial deep sea vents.",
    category: "Species",
    coverImage: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Marcus Aurel",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Marine Ecology Advocate"
    },
    createdAt: "September 28, 2023",
    views: 2150,
    likes: 498,
    readingTime: "5 min read",
    published: true,
    content: `<p>Our oceans govern the thermal balance of the entire planet. But plastic pollution, seabed strip mining, and rising temperature trends are breaking down the intricate symbiosis of cold and warm water pathways.</p>
<h4>Saving the Coral Incubators</h4>
<p>Our organization has mobilized teams of marine biological divers across 30 maritime nations to seed reef clusters, declare safe marine regions, and monitor fish breeding numbers, helping artisanal fishing communities preserve food stability.</p>`
  },
  {
    id: "post-birds",
    title: "Exploring the Fascinating Realm of Birds",
    slug: "exploring-fascinating-realm-of-birds",
    excerpt: "Exploring the fascinating avian highways, migration triggers, and how modern acoustic sensing reveals pristine bio-diversity health.",
    category: "Species",
    coverImage: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Flora Fauna",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Wildlife Biologist"
    },
    createdAt: "October 14, 2023",
    views: 1205,
    likes: 215,
    readingTime: "3 min read",
    published: true,
    content: `<p>Birds perform paramount planetary actions like microseed distribution, forest pollination, and agricultural pest suppression. Yet they are disappearing quietly, with billions of songbirds lost over the last generation.</p>
<h4>Acoustic Sentinels of the Forrest</h4>
<p>By capturing forest audio signatures and applying machine-learning spectrum models, we can auto-categorize bird calls to determine precisely which high-canopy species are nesting and how they respond to changing environment layouts.</p>`
  },
  {
    id: "post-amazon",
    title: "Fascinating facts about the yellow-naped amazon",
    slug: "facts-about-yellow-naped-amazon",
    excerpt: "A look into the high intelligence and extreme structural mimicry of this endangered Central American parrot, plus the high-tech conservation systems tracking its nesting sites.",
    category: "TECHNOLOGY",
    coverImage: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Sophia Martinez",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Avian Specialist"
    },
    createdAt: "November 02, 2023",
    views: 940,
    likes: 180,
    readingTime: "4 min read",
    published: true,
    content: `<p>The Yellow-naped Amazon (Amazona auropalliata) is one of the most vocally talented birds in the Americas. They are highly social, long-lived animals capable of learning entire contextual vocabularies.</p>
<h4>Anti-Poaching Tech Monitors Nesting Logs</h4>
<p>Using forest canopy tree cameras and custom vibration sensors, we can detect if poachers are climbing high hardwood trunks to steal nestlings. Combined with community awareness schemes, these high-tech systems have raised parrot survival in the wild dramatically.</p>`
  },
  {
    id: "post-renosterveld",
    title: "Supporting the Overberg Renosterveld Conservation Trust",
    slug: "overberg-renosterveld-conservation-trust",
    excerpt: "How local land managers are using drone surveillance networks and machine learning classifications to protect the critically endangered vegetation of the Overberg.",
    category: "AI(ARTIFICIAL INTELIGENCE)",
    coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Ethan Thorne",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Conservation Drone Pilot"
    },
    createdAt: "November 18, 2023",
    views: 1120,
    likes: 312,
    readingTime: "5 min read",
    published: true,
    content: `<p>The Renosterveld is one of South Africa’s most endangered mountain vegetation biomes, with less than 5% of its historical surface area remaining in pristine pockets of rural farmlands.</p>
<h4>High Flying AI Scanning</h4>
<p>By patrolling valleys with multi-spectral drones, we feed custom aerial neural grids that isolate and discover delicate endemic plant populations among agricultural fields, allowing our team of experts to notify farmers of precise margins to leave untouched during plowing cycles.</p>`
  },
  {
    id: "post-butterflies",
    title: "Fluttering Elegance: Unraveling the Beauty and Importance of Butterflies in Nature",
    slug: "fluttering-elegance-butterfly-nature",
    excerpt: "Butterflies are stunning bio-indicator organisms whose biological health reveals the soil and plant prosperity of our surrounding environments.",
    category: "MARKETING",
    coverImage: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Jane Goodridge",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Entomologist"
    },
    createdAt: "December 05, 2023",
    views: 850,
    likes: 195,
    readingTime: "3 min read",
    published: true,
    content: `<p>The metamorphic lifecycle of beautiful lepidoptera is one of the ultimate wonders of biological architecture. From a crawling leaf-eater to a master flyer, their survival relies on microhabitat stability.</p>
<h4>The Bio-Indicator Phenomenon</h4>
<p>When butterfly populations drop, it signals structural degradation in the native moss, soil moisture, or native weed flora well before it manifests on larger mammal species. We map butterfly pathways to highlight critical wilderness corridors for protection.</p>`
  },
  {
    id: "post-reef-business",
    title: "Protecting the unique and threatened seas and forests of São Tomé and Príncipe",
    slug: "sao-tome-principe-conservation",
    excerpt: "A deep dive into building sustainable blue carbon business initiatives to fund rainforest patrols and marine sanctuaries on the equator.",
    category: "BUSINESS",
    coverImage: "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Flora Fauna",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Wildlife Biologist"
    },
    createdAt: "December 14, 2023",
    views: 1420,
    likes: 410,
    readingTime: "5 min read",
    published: true,
    content: `<p>São Tomé and Príncipe hosts some of the richest oceanic flora on the Central African coast alongside pristine tropical cloud forests. Saving this biological vault requires decoupling funding from charity grants.</p>
<h4>Local Micro-Enterprises and Eco-credits</h4>
<p>We are helping establish sustainable seaweed agriculture and community forest preservation carbon trusts. By selling verified carbon offsets to organizations, coastal villagers receive steady salaries to patrol against illegal gold panning and sea turtle poaching.</p>`
  },
  {
    id: "post-squirrels",
    title: "Scurrying Charm: Discovering the Enchanting World of Squirrels",
    slug: "enchanting-world-of-squirrels",
    excerpt: "An informational census of deciduous canopy rodents, their seed-dispersal patterns, and how wildlife teams map nesting density with acoustic sensor grids.",
    category: "DATA",
    coverImage: "https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "David Atten",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Forestry Ecologist"
    },
    createdAt: "December 22, 2023",
    views: 730,
    likes: 120,
    readingTime: "3 min read",
    published: true,
    content: `<p>Squirrels act as natural arborists. By burying nuts in countless hidden caches (and forgetting details of up to 40% of their locations), they drive tree seedling generation during spring cycles across boreal hemispheres.</p>
<h4>Mapping Active Seed Scatter Plots</h4>
<p>Through community database entries and forest floor thermal logs, our scientists have constructed scatter plots mapping how squirrel food collection patterns affect which tree varieties dominate localized tree lines over 20-year scopes.</p>`
  },
  {
    id: "post-flowers",
    title: "Blossoms of Beauty: A Journey into the Colorful Realm of Flowers",
    slug: "colorful-realm-of-flowers",
    excerpt: "Exploring the evolutionary mechanics of colored petals, chemical communication networks, and preserving mountain meadow environments.",
    category: "EDUCATION",
    coverImage: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&h=400&q=80",
    author: {
      name: "Flora Fauna",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Wildlife Biologist"
    },
    createdAt: "January 05, 2024",
    views: 954,
    likes: 247,
    readingTime: "4 min read",
    published: true,
    content: `<p>A flower is an exquisite evolutionary device engineered to recruit pollinators. Their pigments are tailored to emit visual hues (and ultraviolet ranges visible only to bees) while producing unique pheromone mixtures.</p>
<h4>Meadow Rehabilitation Initiatives</h4>
<p>Through botanical education classes, school wildflower programs, and targeted seed drops, our organization has restored over 200 alpine meadows, providing crucial food lines for dwindling local bee grids.</p>`
  },
  {
    id: "post-surfers",
    title: "Good Day To Take A Photo With The Fellow Surfers",
    slug: "photo-with-fellow-surfers",
    excerpt: "This trip of self-discovery takes place both literally and figuratively on the ocean, which is big and always changing. As you paddle out, each move helps you get away from the noise of everyday life.",
    category: "Species",
    coverImage: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&h=500&q=80",
    author: {
      name: "Flora Fauna",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
      role: "Wildlife Biologist"
    },
    createdAt: "September 12, 2023",
    views: 3100,
    likes: 671,
    readingTime: "5 min read",
    published: true,
    content: `<p>Our team of experts works tirelessly to bring your vision to life, ensuring every project we undertake not only meets but exceeds expectations. We are dedicated to transforming your ideas into impactful digital experiences that resonate with your audience and drive success.</p>
<p>As you glide through the swelling waves, you find yourself in the territory of wild marine creatures. Surfing teaches respect for ocean rhythms—understanding the structural force of breaking waters, tide dynamics, and observing seabirds and cetacean pods moving near the breaking lines.</p>
<p>Each wave is an dynamic lesson in patience. You spend hours observing the horizon, waiting for the perfect crest, aligned with ocean winds, far beneath the high sun. It's a gorgeous escape into clean air and blue horizons.</p>`
  }
];

export const initialComments: Comment[] = [
  {
    id: "comment-1",
    postId: "post-featured",
    authorName: "Audrey Reader",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
    content: "This is a beautifully framed article on lion preservation! The connection between community fencing and pride co-existence is so vital. Keep up the amazing work!",
    createdAt: "2026-06-01T10:00:00Z",
    approved: true
  },
  {
    id: "comment-2",
    postId: "post-pandas",
    authorName: "Marcus Aurel",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
    content: "So thrilled to see pandas climbing back to vulnerable status. Let's make sure the bamboo corridors don't get bisected by highways!",
    createdAt: "2026-06-03T14:30:00Z",
    approved: true
  }
];
