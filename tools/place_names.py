"""The places of the lectures and letters. The sources write one place in many ways ("Vrndavana", "Vrindaban", "7, Bury Place, London, W.C.1"); here each has one city and one country.

PLACES: country, city, the words that name it in the sources (plain letters, small), other names people may search for.
The first line that fits wins, so an exact address stands before a town. An unknown place is reported by link_lectures.py: add it here.
"""
import re, unicodedata

UK, US, IN = 'United Kingdom', 'United States', 'India'
PLACES = [
    (UK, 'Bhaktivedanta Manor', 'bhaktivedanta manor|letchmore|^herts', 'England Hertfordshire Watford'),
    (UK, 'Tittenhurst', 'tittenhurst|^ascott?,', 'England Ascot Berkshire'),
    (UK, 'London', 'london|bury place', 'England'),
    (UK, 'Glasgow', 'glasgow', 'Scotland'),
    (US, 'New Vrindavan', 'new v[ri]+n?daban|new vrn?davana|new vrindavan|moundsville', 'West Virginia New Vrindaban'),
    (US, 'Los Angeles', r'los angeles|la cienega|watseka', 'California LA'),
    (US, 'New York', r'new york|macmillan', 'NY'),
    (US, 'Brooklyn', 'brooklyn', 'New York NY'),
    (US, 'San Francisco', 'san francisco', 'California'),
    (US, 'Berkeley', 'berkeley', 'California'), (US, 'San Diego', 'san diego', 'California'), (US, 'Laguna Beach', 'laguna', 'California'), (US, 'Stinson Beach', 'stinson', 'California'),
    (US, 'Honolulu', 'honolulu', 'Hawaii'), (US, 'Hawaii', 'hawaii', ''),
    (US, 'Boston', 'allston|boston', 'Massachusetts Allston'),
    (US, 'Seattle', 'seattle', 'Washington'), (US, 'Dallas', 'dallas', 'Texas'), (US, 'Detroit', 'detroit', 'Michigan'), (US, 'Denver', 'denver', 'Colorado'),
    (US, 'Chicago', 'chicago', 'Illinois'), (US, 'Evanston', 'evanston', 'Illinois Chicago'), (US, 'Columbus', 'columbus|colombus', 'Ohio'), (US, 'Washington, D.C.', r'^washington,? d', 'Washington DC'),
    (US, 'Philadelphia', 'philadelphia', 'Pennsylvania'), (US, 'Pittsburgh', 'pittsburgh', 'Pennsylvania'), (US, 'Port Royal', 'port royal', 'Pennsylvania Gita-nagari'),
    (US, 'Atlanta', 'atlanta', 'Georgia'), (US, 'Buffalo', 'buffalo', 'New York'), (US, 'Miami', 'miami', 'Florida'), (US, 'Gainesville', 'gainesville', 'Florida'),
    (US, 'New Orleans', 'new orleans', 'Louisiana'), (US, 'Baltimore', 'baltimore', 'Maryland'), (US, 'Long Branch', 'long branch', 'New Jersey'), (US, 'Santa Fe', 'santa fe', 'New Mexico'),
    (US, 'Arlington', 'arlington', ''), (US, 'Wheeling', 'wheeling', 'West Virginia'), (US, 'West Virginia', '^west virginia', ''),
    ('France', 'New Mayapur', 'new mayapur|indre|valencay', 'Indre Valencay'), ('France', 'Paris', 'paris', ''), ('France', '', '^france$', ''),
    (IN, 'Mumbai (Bombay)', 'bombay|juhu|akash.ganga', 'Juhu Maharashtra'),
    (IN, 'Vrindavan', r'vrndavana|vrindavan|vrindaban|krishna balaram mandir', 'Vrindavana Vrndavana Vrindaban Uttar Pradesh'),
    (IN, 'Mayapur', 'mayapur', 'Sridhama Mayapura West Bengal Nadia'), (IN, 'Navadvipa', 'navadvipa', 'Nabadwip West Bengal'), (IN, 'Nadia', '^nadia', 'West Bengal'), (IN, 'Birnagar', 'birnagar', 'West Bengal'),
    (IN, 'Haridaspur', 'haridaspur', 'West Bengal'), (IN, 'Kolkata (Calcutta)', 'calcutta', 'West Bengal'), (IN, 'West Bengal', '^west bengal', ''),
    (IN, 'Delhi', 'delhi', 'New Delhi'), (IN, 'Hyderabad', 'hyderabad', 'Andhra Pradesh Telangana'), (IN, 'Prayagraj (Allahabad)', 'allahabad|prayaga', 'Prayag Kumbha Mela Uttar Pradesh'),
    (IN, 'Ahmedabad', 'ahmedabad', 'Gujarat'), (IN, 'Surat', 'surat', 'Gujarat'), (IN, 'Sanand', 'sanand', 'Gujarat'),
    (IN, 'Bhubaneswar', r'bhubaneswar|bhuvanesvara|bhavanesvara', 'Orissa Odisha'), (IN, 'Puri', r'\bpuri\b', 'Jagannatha Puri Orissa Odisha'), (IN, 'Cuttack', 'cuttack', 'Orissa Odisha'), (IN, 'Orissa', '^orissa', 'Odisha'),
    (IN, 'Gorakhpur', 'gorakhpur|gorakphur', 'Uttar Pradesh'), (IN, 'Kanpur', 'kanpur|cawnpore', 'Cawnpore Uttar Pradesh'), (IN, 'Aligarh', 'aligarh', 'Uttar Pradesh'), (IN, 'Mathura', 'mathura', 'Uttar Pradesh'),
    (IN, 'Rishikesh', 'rishikesh|hrsikesa', 'Hrishikesh'), (IN, 'Nellore', 'nellore', 'Andhra Pradesh'), (IN, 'Tirupati', 'tirupati', 'Andhra Pradesh'), (IN, 'Visakhapatnam', 'visakhapatnam', 'Vizag Andhra Pradesh'),
    (IN, 'Chennai (Madras)', 'madras', 'Tamil Nadu'), (IN, 'Chandigarh', 'chandigarh', 'Punjab'), (IN, 'Amritsar', 'amritsar', 'Punjab'), (IN, 'Jaipur', 'jaipur', 'Rajasthan'), (IN, 'Indore', 'indore', 'Madhya Pradesh'),
    (IN, 'Wardha', 'wardha', 'Maharashtra'), (IN, 'Pune (Poona)', 'poona', 'Maharashtra'), (IN, 'Nashik (Nasik)', 'nasik', 'Maharashtra'), (IN, '', r'^india\.?$', ''),
    ('Kenya', 'Nairobi', 'nairobi', 'East Africa'), ('Kenya', 'Mombasa', 'mombass?a', 'East Africa'), ('Kenya', '', '^kenya$', 'East Africa'),
    ('South Africa', 'Johannesburg', 'johannesburg', ''), ('South Africa', 'Durban', 'durban', ''), ('Mauritius', '', 'mauritius', ''),
    ('Canada', 'Montreal', 'montreal', 'Quebec'), ('Canada', 'Toronto', 'toronto', 'Ontario'),
    ('Japan', 'Tokyo', 'tokyo', ''), ('Japan', 'Kyoto', 'kyoto', ''), ('Japan', '', '^japan$', ''),
    ('Australia', 'Melbourne', 'melbourne', ''), ('Australia', 'Sydney', 'sydney', ''), ('Australia', 'Perth', 'perth', ''), ('Australia', '', '^australia$', ''),
    ('New Zealand', 'Auckland', 'auckland', ''), ('Fiji', 'Lautoka', 'lautoka', ''), ('Fiji', '', '^fiji$', ''),
    ('Iran', 'Tehran', 'tehran', 'Teheran Persia'), ('Germany', 'Hamburg', 'hamburg', ''), ('Germany', 'Bad Homburg', 'homburg', ''), ('Germany', 'Frankfurt', 'frankfurt', ''), ('Germany', '', '^germany$', 'West Germany'),
    ('Mexico', 'Mexico City', 'mexico', ''), ('Switzerland', 'Geneva', 'geneva', ''), ('Switzerland', 'Zurich', 'zurich', ''), ('Italy', 'Rome', 'rome', ''),
    ('Indonesia', 'Jakarta', 'jakarta', 'Djakarta'), ('Sweden', 'Uppsala', 'uppsala', 'Stockholm'), ('Sweden', 'Stockholm', 'stockholm', ''), ('Hong Kong', '', 'hong kong', ''),
    ('Venezuela', 'Caracas', 'caracas', ''), ('Netherlands', 'Amsterdam', 'amsterdam', 'Holland'), ('Malaysia', 'Kuala Lumpur', 'kuala lumpur', ''), ('Malaysia', '', '^malaysia$', ''),
    ('Russia', 'Moscow', 'moscow', 'Soviet Union USSR'), ('Philippines', 'Manila', 'manila', ''),
    (UK, '', r'^(england|u\.k)$', 'England'),
]
NONE = re.compile(r'^(unknown place|newsletter|)$')
ALSO = {UK: 'UK Britain', US: 'USA America', 'Russia': 'Soviet Union'}


def plain(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s or '') if not unicodedata.combining(c))
    return re.sub(r'\s+', ' ', s.replace('ß', 'ss')).strip(' .,')


def place_of(text):
    """The number of the place in PLACES, -1 when the source gives none, None when it is not in the table yet."""
    t = plain(text).lower()
    if NONE.match(t): return -1
    # "new mayapur" is in France, "new vrindavan" in America: they come before Mayapur and Vrindavan in the table
    order = [i for i, p in enumerate(PLACES) if p[1].startswith('New M')] + [i for i, p in enumerate(PLACES) if not p[1].startswith('New M')]
    for i in order:
        if re.search(PLACES[i][2], t): return i
    return None
