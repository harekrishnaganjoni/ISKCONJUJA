// ============================================================
// ISKCON JUJA: the Vaishnava calendar for ANY place in the world, worked out on the phone (also without internet).
// A JavaScript copy of the calculation of "gaurabda" (GCAL for Python, by gopa810, MIT licence:
// iskcon-juja-project/tools/gaurabda_engine), the engine that also made the Nairobi files in /calendar-data/.
// Checked day by day against that engine for many cities: iskcon-juja-project/tools/check_places.py.
// The only difference: daylight saving time comes from the phone's own time zone rules, which are kept up to date.
// Use: ISKCON_GCAL_ENGINE(2027, { la: 51.5, lo: -0.13, tz: "Europe/London" }) gives the same thing as calendar-data/y2027.json,
// with the event texts themselves instead of numbers. Loaded by gcal.js only when a place other than Nairobi is chosen.
// ============================================================
(function () {
  "use strict";
  // Tables of the engine: SL sun, AL AB SR SG SB moon; EV the festivals [month, tithi, class, fast, text, who the fast is for]; EK names of the Ekadasis; ST MH FN texts
  var X = {
    "EV":[[0,6,3,0,"Sri Abhirama Thakura -- Disappearance",""],[0,9,3,0,"Srila Vrndavana Dasa Thakura -- Disappearance",""],[0,14,3,0,"Sri Gadadhara Pandita -- Appearance",""],[0,17,1,0,"Aksaya Trtiya. Candana Yatra starts. (Continues for 21 days)",""],[0,21,5,0,"Jahnu Saptami",""],[0,23,1,0,"Srimati Sita Devi (consort of Lord Sri Rama) -- Appearance",""],[0,23,3,0,"Sri Madhu Pandita -- Disappearance",""],[0,23,3,0,"Srimati Jahnava Devi -- Appearance",""],[0,26,1,0,"Rukmini Dvadasi",""],[0,27,4,0,"Sri Jayananda Prabhu -- Disappearance",""],[0,28,0,4,"Nrsimha Caturdasi: Appearance of Lord Nrsimhadeva","Lord Nrsimhadeva"],[0,29,1,0,"Krsna Phula Dola, Salila Vihara",""],[0,29,3,0,"Sri Paramesvari Dasa Thakura -- Disappearance",""],[0,29,1,0,"Sri Sri Radha-Ramana Devaji -- Appearance",""],[0,29,3,0,"Sri Madhavendra Puri -- Appearance",""],[0,29,3,0,"Sri Srinivasa Acarya -- Appearance",""],[1,4,3,0,"Sri Ramananda Raya -- Disappearance",""],[1,11,3,0,"Srila Vrndavana Dasa Thakura -- Appearance",""],[1,24,3,0,"Sri Baladeva Vidyabhusana -- Disappearance",""],[1,24,1,0,"Ganga Puja",""],[1,24,3,0,"Srimati Gangamata Gosvamini -- Appearance",""],[1,27,1,0,"Panihati Cida Dahi Utsava",""],[1,29,1,0,"Snana Yatra",""],[1,29,3,0,"Sri Mukunda Datta -- Disappearance",""],[1,29,3,0,"Sri Sridhara Pandita -- Disappearance",""],[2,0,3,0,"Sri Syamananda Prabhu -- Disappearance",""],[2,4,3,0,"Sri Vakresvara Pandita -- Appearance",""],[2,9,3,0,"Sri Srivasa Pandita -- Disappearance",""],[2,14,3,0,"Sri Gadadhara Pandita -- Disappearance",""],[2,14,2,1,"Srila Bhaktivinoda Thakura -- Disappearance","Bhaktivinoda Thakura"],[2,16,3,0,"Sri Svarupa Damodara Gosvami -- Disappearance",""],[2,16,3,0,"Sri Sivananda Sena -- Disappearance",""],[2,20,3,0,"Sri Vakresvara Pandita -- Disappearance",""],[2,29,1,0,"Guru (Vyasa) Purnima",""],[2,29,3,0,"Srila Sanatana Gosvami -- Disappearance",""],[3,4,3,0,"Srila Gopala Bhatta Gosvami -- Disappearance",""],[3,7,3,0,"Srila Lokanatha Gosvami -- Disappearance",""],[3,8,4,0,"The incorporation of ISKCON in New York",""],[3,18,3,0,"Sri Raghunandana Thakura -- Disappearance",""],[3,18,2,0,"Sri Vamsidasa Babaji -- Disappearance",""],[3,25,1,0,"Radha Govinda Jhulana Yatra begins",""],[3,26,3,0,"Srila Rupa Gosvami -- Disappearance",""],[3,26,3,0,"Sri Gauridasa Pandita -- Disappearance",""],[3,29,1,0,"Jhulana Yatra ends",""],[3,29,0,1,"Lord Balarama -- Appearance","Lord Balarama"],[4,0,4,0,"Srila Prabhupada's departure for the USA",""],[4,19,3,0,"Srimati Sita Thakurani (Sri Advaita's consort) -- Appearance",""],[4,22,0,1,"Radhastami: Appearance of Srimati Radharani","Srimati Radharani"],[4,26,0,1,"Sri Vamana Dvadasi: Appearance of Lord Vamanadeva","Vamanadeva"],[4,26,3,0,"Srila Jiva Gosvami -- Appearance",""],[4,27,2,1,"Srila Bhaktivinoda Thakura -- Appearance","Bhaktivinoda Thakura"],[4,28,1,0,"Ananta Caturdasi Vrata",""],[4,28,3,0,"Srila Haridasa Thakura -- Disappearance",""],[4,29,1,0,"Sri Visvarupa Mahotsava",""],[4,29,4,0,"Acceptance of sannyasa by Srila Prabhupada",""],[4,29,1,0,"Bhadra Purnima",""],[5,6,4,0,"Srila Prabhupada's arrival in the USA",""],[5,21,5,0,"Durga Puja",""],[5,24,1,0,"Ramacandra Vijayotsava",""],[5,24,2,0,"Sri Madhvacarya -- Appearance",""],[5,26,3,0,"Srila Raghunatha Dasa Gosvami -- Disappearance",""],[5,26,3,0,"Srila Raghunatha Bhatta Gosvami -- Disappearance",""],[5,26,3,0,"Srila Krsnadasa Kaviraja Gosvami -- Disappearance",""],[5,29,1,0,"Sri Krsna Saradiya Rasayatra",""],[5,29,3,0,"Sri Murari Gupta -- Disappearance",""],[5,29,5,0,"Laksmi Puja",""],[6,4,3,0,"Srila Narottama Dasa Thakura -- Disappearance",""],[6,7,1,0,"Bahulastami",""],[6,8,3,0,"Sri Virabhadra -- Appearance",""],[6,14,1,0,"Dipa dana, Dipavali, (Kali Puja)",""],[6,15,1,0,"Bali Daityaraja Puja",""],[6,15,3,0,"Sri Rasikananda -- Appearance",""],[6,16,3,0,"Sri Vasudeva Ghosh -- Disappearance",""],[6,18,2,1,"Srila Prabhupada -- Disappearance","Srila Prabhupada"],[6,22,1,0,"Gopastami, Gosthastami",""],[6,22,3,0,"Sri Gadadhara Dasa Gosvami -- Disappearance",""],[6,22,3,0,"Sri Dhananjaya Pandita -- Disappearance",""],[6,22,3,0,"Sri Srinivasa Acarya -- Disappearance",""],[6,23,5,0,"Jagaddhatri Puja",""],[6,25,2,1,"Srila Gaura Kisora Dasa Babaji -- Disappearance","Gaura Kisora Dasa Babaji"],[6,28,3,0,"Sri Bhugarbha Gosvami -- Disappearance",""],[6,28,3,0,"Sri Kasisvara Pandita -- Disappearance",""],[6,29,1,0,"Sri Krsna Rasayatra",""],[6,29,1,0,"Tulasi-Saligrama Vivaha (marriage)",""],[6,29,3,0,"Sri Nimbarkacarya -- Appearance",""],[7,0,1,0,"Katyayani vrata begins",""],[7,10,3,0,"Sri Narahari Sarakara Thakura -- Disappearance",""],[7,11,3,0,"Sri Kaliya Krsnadasa -- Disappearance",""],[7,12,3,0,"Sri Saranga Thakura -- Disappearance",""],[7,20,1,0,"Odana sasthi",""],[7,25,1,0,"Advent of Srimad Bhagavad-gita",""],[7,29,1,0,"Katyayani vrata ends",""],[8,3,2,1,"Srila Bhaktisiddhanta Sarasvati Thakura -- Disappearance","Bhaktisiddhanta Sarasvati"],[8,10,3,0,"Sri Devananda Pandita -- Disappearance",""],[8,12,3,0,"Sri Mahesa Pandita -- Disappearance",""],[8,12,3,0,"Sri Uddharana Datta Thakura -- Disappearance",""],[8,15,3,0,"Sri Locana Dasa Thakura -- Appearance",""],[8,17,3,0,"Srila Jiva Gosvami -- Disappearance",""],[8,17,3,0,"Sri Jagadisa Pandita -- Disappearance",""],[8,26,3,0,"Sri Jagadisa Pandita -- Appearance",""],[8,29,1,0,"Sri Krsna Pusya Abhiseka",""],[9,4,3,0,"Sri Ramacandra Kaviraja -- Disappearance",""],[9,4,3,0,"Srila Gopala Bhatta Gosvami -- Appearance",""],[9,5,3,0,"Sri Jayadeva Gosvami -- Disappearance",""],[9,6,3,0,"Sri Locana Dasa Thakura -- Disappearance",""],[9,19,1,0,"Vasanta Pancami",""],[9,19,3,0,"Srimati Visnupriya Devi -- Appearance",""],[9,19,5,0,"Sarasvati Puja",""],[9,19,3,0,"Srila Visvanatha Cakravarti Thakura -- Disappearance",""],[9,19,3,0,"Sri Pundarika Vidyanidhi -- Appearance",""],[9,19,3,0,"Sri Raghunandana Thakura -- Appearance",""],[9,19,3,0,"Srila Raghunatha Dasa Gosvami -- Appearance",""],[9,21,0,1,"Sri Advaita Acarya -- Appearance","Advaita Acarya"],[9,22,1,0,"Bhismastami",""],[9,23,3,0,"Sri Madhvacarya -- Disappearance",""],[9,24,3,0,"Sri Ramanujacarya -- Disappearance",""],[9,26,0,1,"Varaha Dvadasi: Appearance of Lord Varahadeva","Varahadeva"],[9,27,0,1,"Nityananda Trayodasi: Appearance of Sri Nityananda Prabhu","Sri Nityananda"],[9,29,1,0,"Sri Krsna Madhura Utsava",""],[9,29,3,0,"Srila Narottama Dasa Thakura -- Appearance",""],[10,4,3,0,"Sri Purusottama Das Thakura -- Disappearance",""],[10,4,2,1,"Srila Bhaktisiddhanta Sarasvati Thakura -- Appearance","Bhaktisiddhanta Sarasvati"],[10,11,3,0,"Sri Isvara Puri -- Disappearance",""],[10,13,1,0,"Siva Ratri",""],[10,15,2,0,"Srila Jagannatha Dasa Babaji -- Disappearance",""],[10,15,3,0,"Sri Rasikananda -- Disappearance",""],[10,18,3,0,"Sri Purusottama Dasa Thakura -- Appearance",""],[10,26,3,0,"Sri Madhavendra Puri -- Disappearance",""],[11,7,3,0,"Sri Srivasa Pandita -- Appearance",""],[11,11,3,0,"Sri Govinda Ghosh -- Disappearance",""],[11,19,3,0,"Sri Ramanujacarya -- Appearance",""],[11,26,1,0,"Damanakaropana Dvadasi",""],[11,29,1,0,"Sri Balarama Rasayatra",""],[11,29,1,0,"Sri Krsna Vasanta Rasa",""],[11,29,3,0,"Sri Vamsivadana Thakura -- Appearance",""],[11,29,3,0,"Sri Syamananda Prabhu -- Appearance",""],[11,29,1,0,"Appearance of Radha Kunda, snana dana",""]],
    "SL":[339.226,9.781,39.351,69.906,99.475,130.03,160.585,190.155,220.71,250.279,280.834,311.39,340.212,10.767,40.337,70.892,100.461,131.016,161.571,191.141,221.696,251.265,281.82,312.375,341.198,11.753,41.322,71.877,101.447,132.002,162.557,192.126,222.681,252.251,282.806,313.361,342.183,12.738,42.308,72.863,102.432,132.987,163.542,193.112,223.667,253.236,283.791,314.346,343.169,13.724,43.293,73.849,103.418,133.973,164.528,194.098,224.653,254.222,284.777,315.332,344.155,14.71,44.279,74.834,104.404,134.959,165.514,195.083,225.638,255.208,285.763,316.318,345.14,15.695,45.265,75.82,105.389,135.944,166.499,196.069,226.624,256.193,286.748,317.303,346.126,16.681,46.25,76.805,106.375,136.93,167.485,197.054,227.61,257.179,287.734,318.289,347.112,17.667,47.236,77.791,107.361,137.916,168.471,198.04,228.595,258.165,288.72,319.275,348.097,18.652,48.222,78.777,108.346,138.901,169.456,199.026,229.581,259.15,289.705,320.26,349.083,19.638,49.207,79.762,109.332,139.887,170.442,200.011,230.566,260.136,290.691,321.246,350.068,20.624,50.193,80.748,110.317,140.873,171.428,200.997,231.552,261.122,291.677,322.232,351.054,21.609,51.179,81.734,111.303,141.858,172.413,201.983,232.538,262.107,292.662,323.217,352.04,22.595,52.164,82.719,112.289,142.844,173.399,202.968,233.523,263.093,293.648,324.203,353.025,23.581,53.15,83.705,113.274,143.829,174.385,203.954,234.509,264.078,294.634,325.189,354.011,24.566,54.136,84.691,114.26,144.815,175.37,204.94,235.495,265.064,295.619,326.174,354.997,25.552,55.121,85.676,115.246,145.801,176.356,205.925,236.48,266.05,296.605,327.16,355.982,26.537,56.107,86.662,116.231,146.786,177.341,206.911,237.466,267.035,297.59,328.146,356.968,27.523,57.093,87.648,117.217,147.772,178.327,207.897,238.452,268.021,298.576,329.131,357.954,28.509,58.078,88.633,118.203,148.758,179.313,208.882,239.437,269.007,299.562,330.117,358.939,29.494,59.064,89.619,119.188,149.743,180.298,209.868,240.423,269.992,300.547,331.102,359.925,30.48,60.049,90.605,120.174,150.729,181.284,210.854,241.409,270.978,301.533,332.088,0.911,31.466,61.035,91.59,121.16,151.715,182.27,211.839,242.394,271.964,302.519,333.074,1.896,32.451,62.021,92.576,122.145,152.7,183.255,212.825,243.38,272.949,303.504,334.059,2.882,33.437,63.006,93.561,123.131,153.686,184.241,213.81,244.366,273.935,304.49,335.045,3.868,34.423,63.992,94.547,124.117,154.672,185.227,214.796,245.351,274.921,305.476,336.031,4.853,35.408,64.978,95.533,125.102,155.657,186.212,215.782,246.337,275.906,306.461,337.016,5.839,36.394,65.963,96.518,126.088,156.643,187.198,216.767,247.322,276.892,307.447,338.002,6.824,37.38,66.949,97.504,127.073,157.629,188.184,217.753,248.308,277.878,308.433,338.988,7.81,38.365,67.935,98.49,128.059,158.614,189.169,218.739,249.294,278.863,309.418,339.1,8.796,38.365,68.92,98.49,129.045,159.6,189.169,219.724,249.294,279.849,310.404,339.226],
    "AL":[0,0,1,0,2,0,-1,0,2,0,0,0,0,0,2,0,0,1,0,0,0,0,0,2,2,0,-2,0,2,-1,-1,0,2,0,1,0,2,-1,0,0,0,1,-1,0,1,0,0,0,0,1,1,0,2,0,0,-2,0,0,1,2,0,0,1,-2,4,0,-1,0,0,0,3,0,4,0,-2,0,2,1,-1,0,2,1,0,0,1,0,-1,0,1,1,0,0,2,-1,1,0,2,0,2,0,4,0,0,0,2,0,-3,0,0,1,-2,0,2,0,-1,2,2,-1,-2,0,1,0,1,0,2,-2,0,0,0,1,2,0,0,2,0,0,2,-2,-1,0,2,0,1,-2,2,0,0,2,4,-1,-1,0,0,0,2,2,3,0,-1,0,2,1,1,0,4,-1,-2,0,0,2,-1,0,2,2,-1,0,2,1,-2,0,2,-1,0,-2,4,0,1,0,0,0,4,0,4,-1,0,0,1,0,-2,0,2,1,0,-2,0,0,2,-2,1,1,1,0,3,0,-2,0,4,0,-3,0,2,-1,2,0,0,2,1,0,1,1,-1,0,2,0,3,0,2,0,-1,-2],"AB":[0,0,0,1,0,0,1,1,0,0,1,-1,2,0,0,-1,2,0,-1,1,2,0,-1,-1,2,0,0,1,0,0,2,1,2,0,1,-1,0,0,2,-1,2,-1,0,-1,2,0,-2,-1,2,0,1,1,2,1,0,-1,2,-1,-1,1,2,-1,0,1,2,-1,-1,-1,0,1,-1,-1,4,0,-1,-1,0,1,0,1,0,0,0,3,0,1,-1,1,1,0,0,1,0,1,1,1,0,1,1,-1,0,1,0,-1,1,0,0,-1,0,0,3,1,4,0,0,-1,4,0,-1,1,0,0,1,-3,4,0,-2,1,2,0,0,-3,2,0,2,-1,2,-1,1,-1,2,0,-2,1,0,0,3,-1,2,0,2,1,2,0,-3,-1,2,1,-1,1,2,1,0,1,4,0,0,1,2,-1,1,1,2,-2,0,-1,0,0,1,3,2,1,1,-1,1,1,0,-1,1,1,0,1,0,1,-2,-1,2,1,-1,-1,1,0,1,1,2,-1,-2,-1,0,1,2,1,4,0,-2,-1,4,-1,-1,-1,1,0,1,-1,4,0,1,-1,1,0,-1,-1,4,-1,0,-1,2,-2,0,1],
    "SR":[-20905355,-3699111,-2955968,-569925,48888,-3149,246158,-152138,-170733,-204586,-129620,108743,104755,10321,0,79661,-34782,-23210,-21636,24208,30824,-8379,-16675,-12831,-10445,-11650,14403,-7003,0,10056,6322,-9884,5751,0,-4950,4130,0,-3958,0,3258,2616,-1897,-2117,2354,0,0,-1423,-1117,-1571,-1739,0,-4421,0,0,0,0,1165,0,0,8752],"SG":[6288774,1274027,658314,213618,-185116,-114332,58793,57066,53322,45758,-40923,-34720,-30383,15327,-12528,10980,10675,10034,8548,-7888,-6766,-5163,4987,4036,3994,3861,3665,-2689,-2602,2390,-2348,2236,-2120,-2069,2048,-1773,-1595,1215,-1110,-892,-810,759,-713,-700,691,596,549,537,520,-487,-399,-381,351,-340,330,327,-323,299,294,0],"SB":[5128122,280602,277693,173237,55413,46271,32573,17198,9266,8822,8216,4324,4200,-3359,2463,2211,2065,-1870,1828,-1794,-1749,-1565,-1491,-1475,-1410,-1344,-1335,1107,1021,833,777,671,607,596,491,-451,439,422,421,-366,-351,331,315,302,-283,-229,223,223,-220,-220,-185,181,-177,176,166,-164,132,-119,115,107],
    "ST":{"81":"First day of Bhisma Pancaka","82":"Last day of Bhisma Pancaka","60":"Break fast","61":"Break fast after","62":"Break fast not calculated","87":"Fasting for","112":"First month of Caturmasya begins","113":"Last day of the first Caturmasya month","114":"(green leafy vegetable fast for one month)","115":"First month of Caturmasya continues","116":"Second month of Caturmasya begins","117":"Last day of the second Caturmasya month","118":"(yogurt fast for one month)","119":"Second month of Caturmasya continues","120":"Third month of Caturmasya begins","121":"Last day of the third Caturmasya month","122":"(milk fast for one month)","123":"Third month of Caturmasya continues","124":"Fourth month of Caturmasya begins","125":"Last day of the fourth Caturmasya month","126":"(urad dal fast for one month)","127":"Fourth month of Caturmasya continues","741":"Sri Krsna Janmastami: Appearance of Lord Sri Krsna","742":"Gaura Purnima: Appearance of Sri Caitanya Mahaprabhu","743":"Return Ratha (8 days after Ratha Yatra)","744":"Hera Pancami (4 days after Ratha Yatra)","745":"Gundica Marjana","746":"Go Puja. Go Krda. Govardhana Puja.","747":"Rama Navami: Appearance of Lord Sri Ramacandra","748":"Ratha Yatra","749":"Nandotsava","750":"Festival of Jagannatha Misra","759":"Srila Prabhupada -- Appearance","756":"(Fast today)","860":"(Fasting is done yesterday)","78":"Ganga Sagara Mela","79":"Tulasi Jala Dan begins.","80":"Tulasi Jala Dan ends.","861":"(Fasting is done yesterday, today is feast)","862":"(Fasting till noon, with feast tomorrow)"},"MH":{"256":null,"257":null,"258":"Unmilani Mahadvadasi","259":"Vyanjuli Mahadvadasi","260":"Trisprsa Mahadvadasi","261":"Trisprsa Mahadvadasi","262":"Paksa vardhini Mahadvadasi","263":"Jaya Mahadvadasi","264":"Jayanti Mahadvadasi","265":"Papa Nasini Mahadvadasi","272":"Vijaya Mahadvadasi"},"FN":{"0":null,"1":"(Fast till noon)","2":"(Fast till sunset)","3":"(Fast till moonrise)","4":"(Fast till dusk)","5":"(Fast till midnight)","6":null,"7":"(Fast today)"},
    "EK":[["Varuthini Ekadasi","Mohini Ekadasi"],["Apara Ekadasi","Pandava Nirjala Ekadasi"],["Yogini Ekadasi","Sayana Ekadasi"],["Kamika Ekadasi","Pavitraropana Ekadasi"],["Annada Ekadasi","Parsva Ekadasi"],["Indira Ekadasi","Pasankusa Ekadasi"],["Rama Ekadasi","Utthana Ekadasi"],["Utpanna Ekadasi","Moksada Ekadasi"],["Saphala Ekadasi","Putrada Ekadasi"],["Sat-tila Ekadasi","Bhaimi Ekadasi"],["Vijaya Ekadasi","Amalaki vrata Ekadasi"],["Papamocani Ekadasi","Kamada Ekadasi"],["Parama Ekadasi","Padmini Ekadasi"]]};
  var RAD = 0.0174532925199432958, floor = Math.floor, abs = Math.abs, DAY = 86400000;
  function cosD(x) { return Math.cos(x * RAD); }
  function sinD(x) { return Math.sin(x * RAD); }
  function tanD(x) { return Math.tan(x * RAD); }
  function in360(d) { while (d >= 360) d -= 360; while (d < 0) d += 360; return d; }
  function in180(d) { while (d < -180) d += 360; while (d > 180) d -= 360; return d; }

  // ---------- dates: j = Julian day number of the calendar date, h = part of the day (0 to 1), tz = hours from UTC ----------
  function julian(y, m, d) { return Date.UTC(y, m - 1, d) / DAY + 2440588; }
  var ymdJ = null, ymdV = null;
  function ymd(j) { if (j !== ymdJ) { var t = new Date((j - 2440588) * DAY); ymdJ = j; ymdV = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; } return ymdV; }
  function dt(j, h, tz) { return { j: j, h: h, tz: tz }; }
  function set(a, b) { a.j = b.j; a.h = b.h; a.tz = b.tz; }
  function hours(d) { while (d.h < 0) { d.h += 1; d.j--; } while (d.h > 1) { d.h -= 1; d.j++; } }
  function utc(d) { return d.j - 0.5 + d.h - d.tz / 24; }
  function weekday(j) { return (j + 1) % 7; }

  // ---------- the sun ----------
  var R1 = [-1.070, 2.015, 5.101, 8.186, 11.271, 14.356, 17.441, 20.526, 23.611, 26.697], C1 = [-1.157, -0.386, 0.386, 1.157],
    R2 = [-0.577, -0.449, -0.320, -0.192, -0.064, 0.064, 0.192, 0.320, 0.449, 0.577], C2 = [0.322, 0.107, -0.107, -0.322],
    R3 = [-0.370, -0.339, -0.309, -0.278, -0.247, -0.216, -0.185, -0.154, -0.123, -0.093, -0.062, -0.031, 0, 0.031, 0.062, 0.093, 0.123, 0.154, 0.185, 0.216, 0.247, 0.278, 0.309, 0.339, 0.370], C3 = [0.358, 0.119, -0.119, -0.358],
    R4 = [251.97, 258.85, 265.73, 272.61, 279.49, 286.37, 293.25, 300.14, 307.02, 313.90], C4 = [-2.58, -0.86, 0.86, 2.58],
    R5 = [-0.83, -0.76, -0.69, -0.62, -0.55, -0.48, -0.41, -0.34, -0.28, -0.21, -0.14, -0.07, 0, 0.07, 0.14, 0.21, 0.28, 0.34, 0.41, 0.48, 0.55, 0.62, 0.69, 0.76, 0.83], C5 = [-0.03, -0.01, 0.01, 0.03];
  function meanLong(v) {
    var m = X.SL[(v[2] - 1) * 12 + (v[1] + 9) % 12], y = v[1] < 3 ? v[0] - 1 : v[0], c = floor(y / 100), yy = y % 100;
    if (c <= 15) m += C1[c % 4] + R1[floor(c / 4)]; else if (c < 40) m += C2[c % 4] + R2[floor(c / 4)];
    return m + (C3[yy % 4] + R3[floor(yy / 4)]);
  }
  function perigee(v) { var y = v[1] < 3 ? v[0] - 1 : v[0], c = floor(y / 100), yy = y % 100; return R4[floor(c / 4)] + C4[c % 4] + (R5[floor(yy / 4)] + C5[yy % 4]); }
  function sunLong(d) {
    var v = ymd(d.j), mel = meanLong(v) + (360 / 365.25) * (d.h - 0.5 - d.tz / 24), mas = mel - perigee(v);
    return mel + 1.915 * sinD(mas) + 0.02 * sinD(2 * mas);
  }
  function sunPos(v, E, dayHours) {
    var mel = meanLong(v) + (360 / 365.25) * dayHours / 360, mas = mel - perigee(v), els = mel + 1.915 * sinD(mas) + 0.02 * sinD(2 * mas),
      dec = Math.asin(0.39777 * sinD(els)) / RAD, ra = els - Math.atan2(sinD(2 * els), 23.2377 + cosD(2 * els)) / RAD, eqt = ra - mel,
      x = tanD(E.la) * tanD(dec) + 0.01454 / cosD(E.la) / cosD(dec), r = -360, s = -360;
    if (x >= -1 && x <= 1) { r = 90 - E.lo - Math.asin(x) / RAD + eqt; s = 270 - E.lo + Math.asin(x) / RAD + eqt; }
    return { long: els, rise: r, set: s };
  }
  function sunCalc(j, E) {
    var v = ymd(j), a = { rise: 180 }, b = { set: 0 };
    for (var i = 0; i < 3; i++) { a = sunPos(v, E, a.rise - 180); b = sunPos(v, E, b.set - 180); }
    return { longArun: a.long - 24 / 365.25, long: a.long, longSet: b.long, arun: a.rise - 24, rise: a.rise, set: b.set, len: b.set - a.rise };
  }
  function clock(deg) {   // degrees to minutes of the day, cut off (not rounded) like GCAL prints them
    var t = in360(deg) / 360 * 24, h = floor(t); return h * 60 + floor((t - h) * 60);
  }

  // ---------- the moon ----------
  function terms(t) {
    return {
      d: 297.8502042 + (445267.1115168 + (-0.0016300 + (1 / 545868 - 1 / 113065000 * t) * t) * t) * t,
      m: 357.5291092 + (35999.0502909 + (-0.0001536 + 1 / 24490000 * t) * t) * t,
      ms: 134.9634114 + (477198.8676313 + (0.0089970 + (1 / 69699 - 1 / 1471200 * t) * t) * t) * t,
      f: 93.2720993 + (483202.0175273 + (-0.0034029 + (-1 / 3526000 + 1 / 863310000 * t) * t) * t) * t,
      e: 1 + (-0.002516 - 0.0000074 * t) * t,
      ls: 218.3164591 + (481267.88134236 + (-0.0013268 + (1 / 538841 - 1 / 65194000 * t) * t) * t) * t
    };
  }
  function sum(k, A, S, fn) {
    var s = 0, i, n, a, t;
    for (i = 0; i < 60; i++) {
      n = i * 4; if (!S[i]) continue;
      a = A[n + 1]; t = S[i] * fn(A[n] * k.d + a * k.m + A[n + 2] * k.ms + A[n + 3] * k.f);
      if (a === 1 || a === -1) t *= k.e; else if (a === 2 || a === -2) t = t * k.e * k.e;
      s += t;
    }
    return s;
  }
  function nutation(jd) {
    var t = (jd - 2451545) / 36525, om = in360(125.04452 + (-1934.136261 + (0.0020708 + 1 / 450000 * t) * t) * t), l = 280.4665 + 36000.7698 * t, ls = 218.3165 + 481267.8813 * t;
    var de = 9.20 * cosD(om) + 0.57 * cosD(2 * l) + 0.10 * cosD(2 * ls) - 0.09 * cosD(2 * om);
    return [(-17.20 * sinD(om) - 1.32 * sinD(2 * l) - 0.23 * sinD(2 * ls) + 0.21 * sinD(2 * om)) / 3600, (84381.448 + (-46.8150 + (-0.00059 + 0.001813 * t) * t) * t + de) / 3600];
  }
  function moonLong(jd) {
    var t = (jd - 2451545) / 36525, k = terms(t), sl = sum(k, X.AL, X.SG, sinD);
    sl += 3958 * sinD(119.75 + 131.849 * t) + 1962 * sinD(k.ls - k.f) + 318 * sinD(53.09 + 479264.290 * t);
    return in360(k.ls + sl / 1000000 + nutation(jd)[0]);
  }
  function starTime(jd) { var t = (jd - 2451545) / 36525, n = nutation(jd); return in360(280.46061837 + 360.98564736629 * (jd - 2451545) + t * t * (0.000387933 - t / 38710000) + n[0] * cosD(n[1])); }
  function moonHeight(E, d) {   // how high the moon stands; needed only for Govardhana Puja
    var jd = utc(d), t = (jd - 2451545) / 36525, k = terms(t), a1 = 119.75 + 131.849 * t, lon = moonLong(jd), eps = nutation(jd)[1];
    var lat = (sum(k, X.AB, X.SB, sinD) - 2235 * sinD(k.ls) + 382 * sinD(313.45 + 481266.484 * t) + 175 * sinD(a1 - k.f) + 175 * sinD(a1 + k.f) + 127 * sinD(k.ls - k.ms) - 115 * sinD(k.ls + k.ms)) / 1000000;
    var ra = Math.atan2(sinD(lon) * cosD(eps) - tanD(lat) * sinD(eps), cosD(lon)) / RAD, dec = Math.asin(sinD(lat) * cosD(eps) + cosD(lat) * sinD(eps) * sinD(lon)) / RAD;
    var ba = 0.99664719, u = Math.atan(ba * ba * tanD(E.la)) / RAD, rs = ba * sinD(u), rc = cosD(u), dist = 385000.56 + sum(k, X.AL, X.SR, cosD) / 1000;
    var par = Math.asin(sinD(8.794 / 3600) / (dist / 149597869)) / RAD, st = starTime(jd), h = st - E.lo - ra;
    var da = Math.atan((-rc * sinD(par) * sinD(h)) / (cosD(dec) - rc * sinD(par) * cosD(h))) / RAD;
    ra += da; dec = Math.atan(((sinD(dec) - rs * sinD(par)) * cosD(da)) / (cosD(dec) - rc * sinD(par) * cosD(h))) / RAD;
    h = in360(st - ra + E.lo);
    return Math.asin(sinD(E.la) * sinD(dec) + cosD(E.la) * cosD(dec) * cosD(h)) / RAD;
  }
  function moonrise(E, j, dst) {   // minutes, or -1
    var d = dt(j, (-dst - 1) / 24, E.tz), prev = moonHeight(E, d), ut = -0.1 - dst, el, rise = -1, found = 0, type, a, b, c, ae, ce, i;
    while (ut <= 24.1 - dst) {
      d.h = ut / 24; el = moonHeight(E, d);
      if (prev * el <= 0) {
        type = prev <= 0 ? 1 : 2; a = ut - 1; ae = prev; b = ut;
        for (i = 0; i < 20; i++) { c = (a + b) / 2; d.h = c / 24; ce = moonHeight(E, d); if (ae * ce <= 0) b = c; else { ae = ce; a = c; } }
        if (type === 1) rise = (c + dst) * 60;
        found |= type; if (found === 3) break;
      }
      prev = el; ut += 1;
    }
    return rise;
  }

  // ---------- tithi, naksatra, yoga, month ----------
  function ayan(jd) { var t = (jd - 2451545) / 36525; return 23.85305555555 + (5028.796195 - 1.1054348 * t) * t / 3600; }
  function rasi(l, a) { return floor(in360(l - a) / 30); }
  function dayCalc(D, E) {
    var j = D.date.j, s = D.sun = sunCalc(j, E), jd = j - 0.5 + s.rise / 360, m = moonLong(jd), a = ayan(jd);
    D.tithi = floor(in360(m - s.long - 180) / 12);
    D.nak = floor(in360(m - a) * 3 / 40);
    D.yoga = floor(in360(m + s.long - 2 * a) * 3 / 40);
    D.tSet = floor(in360(moonLong(j - 0.5 + s.set / 360) - s.longSet - 180) / 12);
    D.tArun = floor(in360(moonLong(j - 0.5 + s.arun / 360) - s.longArun - 180) / 12);
    D.paksa = D.tithi >= 15 ? 1 : 0;
  }
  function conjunction(from, found, same, fwd) {   // the new moon before or after a moment; gives the sun's place at that time
    var dir = fwd ? 1 : -1, step = 1, d, x = dt(0, 0, 0), jd, xj, sl, n = 0, prev, now;
    if (same) { from.h += 0.2 * dir; hours(from); }
    d = dt(from.j, from.h, from.tz); jd = utc(d); sl = sunLong(d); prev = floor(in180(moonLong(jd) - sl) / 12);
    while (n < 20) {
      xj = jd; set(x, d); jd += step * dir; d.h += step * dir; hours(d);
      sl = sunLong(d); now = floor(in180(moonLong(jd) - sl) / 12);
      if (fwd ? prev < 0 && now >= 0 : prev >= 0 && now < 0) { jd = xj; set(d, x); step *= 0.5; n++; } else prev = now;
    }
    set(found, d); return sl;
  }
  function masaCalc(D, E) {
    var L = [], C = [], R = [], n, from = -1, to = -1, cur, masa, r, v = ymd(D.date.j);
    for (n = 0; n < 8; n++) C.push(dt(2451545, 0.5, 0));
    D.date.h = D.sun.rise / 360 + E.tz / 24;
    L[1] = conjunction(D.date, C[1], false, true); L[0] = conjunction(C[1], C[0], true, true); L[2] = conjunction(D.date, C[2], false, false);
    for (n = 3; n < 6; n++) L[n] = conjunction(C[n - 1], C[n], true, false);
    for (n = 0; n < 6; n++) R[n] = rasi(L[n], ayan(C[n].j));
    for (n = 4; n > 0; n--) if ((R[n + 1] + 2) % 12 === R[n]) { from = n; break; }
    if (from >= 0) {
      for (n = from; n > 0; n--) if (R[n] === R[n - 1]) { to = n; break; }
      if (to < 0) to = 0;
      cur = R[from + 1] + 1;
      for (n = from; n >= to; n--) { R[n] = cur; cur = (cur + 1) % 12; }
    }
    if (R[1] === R[2]) { masa = 12; r = R[1]; } else r = masa = D.paksa ? R[2] : R[1];
    D.gy = v[0] - 1486; if (r > 7 && r < 11 && v[1] < 6) D.gy--;
    D.masa = masa;
  }
  function edge(from, phi, at, dir) {   // the moment the present tithi or naksatra ends (dir 1) or began (dir -1)
    var d = dt(from.j, from.h, from.tz), x = dt(0, 0, 0), jd = utc(d), xj, step = 0.5 * dir, n = 0, prev = floor(at(d, jd) / phi);
    while (n < 20) {
      xj = jd; set(x, d); jd += step; d.h += step; hours(d);
      if (floor(at(d, jd) / phi) !== prev) { jd = xj; set(d, x); step *= 0.5; n++; }
    }
    return d;
  }
  function tithiAt(d, jd) { return in360(moonLong(jd) - sunLong(d) - 180); }
  function nakEnd(yest, today, E) {
    var s = dt(yest.j, 0.5, yest.tz), a = ayan(utc(s)), e = edge(s, 40 / 3, function (d, jd) { return in360(moonLong(jd) - a); }, 1);
    return e.j - today.j + e.h;
  }
  function midnightNak(j) { var jd = j + 0.5; return floor(in360(moonLong(jd) - ayan(jd)) * 3 / 40); }

  // ---------- fasts and festivals ----------
  var NULL = 0x100, SUDDHA = 0x101, UNMILANI = 0x102, VYANJULI = 0x103, TRISPRSA = 0x104, UNM_TRI = 0x105, PAKSAV = 0x106, JAYA = 0x107, JAYANTI = 0x108, PAPA = 0x109, VIJAYA = 0x110, EKFAST = 0x206;
  function eka(t) { return t === 10 || t === 25; }
  function dva(t) { return t === 11 || t === 26; }
  function trayo(t) { return t === 12 || t === 27; }
  function lessEka(t) { return t === 9 || t === 24 || t === 8 || t === 23; }
  function lessThan(a, b) { return a === (b + 29) % 30 || a === (b + 28) % 30; }
  function moreThan(a, b) { return a === (b + 1) % 30 || a === (b + 2) % 30; }
  function transit(t, u, a, b) { return (t === a && u === b) || (t === a && u === (b + 1) % 30) || (t === (a + 29) % 30 && u === b); }
  function isDay(y, t, n) { return lessThan(y.tithi, n) && (t.tithi === n || moreThan(t.tithi, n)); }
  function add(D, prio, text) { var e = { p: prio, t: text }; D.ev.push(e); return e; }
  // number: [class, kind of fast, who it is for]
  var SPEC = { 741: [0, 5, "Sri Krsna"], 742: [0, 3, "Sri Caitanya Mahaprabhu"], 743: [1], 744: [1], 745: [1], 746: [1], 747: [0, 2, "Sri Ramacandra"], 748: [1], 749: [1], 759: [2, 1, "Srila Prabhupada"], 750: [1] };
  function spec(D, n) { var s = SPEC[n], e = add(D, 100 + s[0] * 100, X.ST[n]); if (s[1]) { e.f = s[1]; e.s = s[2]; } }
  function ekName(D) { return X.EK[D.masa][D.paksa]; }

  function mahadvadasi(A, i) {
    var s = A[i - 1], t = A[i], u = A[i + 1], day = -1, type = NULL, k, prev, x;
    if (dva(s.tithi)) return;
    if (t.nak === u.nak && t.paksa === 1) {
      if (t.tithi === t.tSet) type = { 6: JAYA, 3: JAYANTI, 7: PAPA, 21: VIJAYA }[t.nak] || NULL; else if (t.nak === 21) type = VIJAYA;
    }
    if (type !== NULL && t.tithi === 26 && t.tSet === 26) { t.mhd = type; day = i; }
    else if (dva(t.tithi)) {
      if (dva(u.tithi) && eka(s.tithi) && eka(s.tArun)) { t.mhd = VYANJULI; day = i; }
      else {
        x = false; prev = 100;
        for (k = i; k < i + 8 && k < A.length; k++) { if (A[k].tithi === prev && (prev === 14 || prev === 29)) { x = true; break; } prev = A[k].tithi; }
        if (x) { t.mhd = PAKSAV; day = i; } else if (lessEka(s.tArun)) { t.mhd = SUDDHA; day = i; }
      }
    }
    if (day >= 0) { t.fast = EKFAST; t.ek = ekName(t); t.par = false; t.p1 = t.p2 = 0; u.fast = 0; u.par = true; u.p1 = u.p2 = 0; }
  }
  function ekadasi(A, i, E) {
    var s = A[i - 1], t = A[i], u = A[i + 1], m;
    if (eka(t.tithi)) {
      if (lessEka(t.tArun)) m = NULL;
      else if (eka(s.tithi) && eka(s.tArun)) m = trayo(u.tithi) ? UNM_TRI : UNMILANI;
      else if (trayo(u.tithi)) m = TRISPRSA;
      else if (eka(u.tithi) || u.mhd >= SUDDHA) m = NULL;
      else if (u.mhd === NULL) m = SUDDHA;
      if (m != null) { t.mhd = m; t.ek = m === NULL ? "" : ekName(t); t.fast = m === NULL ? 0 : EKFAST; }
    }
    if (s.fast === EKFAST) parana(s, t, E);
  }
  function parana(s, t, E) {
    var rise = t.sun.rise / 360 + E.tz / 24, third = rise + t.sun.len / 1080, a, b, beg, end, tb, te, nk;
    t.mhd = NULL; t.par = true; t.fast = 0; t.date.h = rise;
    a = edge(t.date, 12, tithiAt, -1); b = edge(t.date, 12, tithiAt, 1);
    tb = a.h + a.j - t.date.j; te = b.h + b.j - t.date.j;
    if (s.mhd === UNMILANI || s.mhd === VYANJULI) { beg = rise; end = Math.min(te, third); }
    else if (s.mhd === TRISPRSA) { beg = rise; end = third; }
    else if (s.mhd === JAYANTI || s.mhd === VIJAYA || s.mhd === JAYA || s.mhd === PAPA) {
      nk = nakEnd(s.date, t.date, E);
      if (dva(t.tithi)) { if (nk < te) { beg = nk; end = nk < third ? Math.min(te, third) : te; } else { beg = rise; end = Math.min(te, third); } }
      else if (s.mhd === JAYANTI || s.mhd === VIJAYA) { beg = rise; end = Math.min(nk, third); }
      else { beg = nk; end = nk < third ? third : -1; }
    } else {
      end = Math.min(te, third); beg = dva(s.tithi) ? rise : Math.max(rise, (te - tb) / 4 + tb);
      if (beg > end) end = -1;
    }
    t.p1 = beg > 0 ? beg * 24 : beg; t.p2 = end > 0 ? end * 24 : end;
  }
  function janmastami(A, i) {
    var t = A[i], u = A[i + 1], v = A[i + 2], next = false, a, b, wd;
    if (u.tithi === 7) {      // two days with Astami: the star Rohini decides, then Monday or Wednesday
      wd = weekday(u.date.j); wd = wd === 1 || wd === 3;
      if (t.nak === 3 && u.nak === 3) { a = midnightNak(t.date.j) === 3; b = midnightNak(u.date.j) === 3; next = a === b ? wd : b; }
      else if (t.nak === 3) next = false; else if (u.nak === 3) next = true; else next = wd;
    }
    spec(next ? u : t, 741); spec(next ? v : u, 749); spec(next ? v : u, 759);
  }
  function festivals(A, i, E) {
    var s = A[i - 1], t = A[i], u = A[i + 1], r, from = -1, to = -1, top = 0, P = " [PURNIMA SYSTEM]", T = X.ST;
    if (t.masa === 6) {
      if (t.tithi === 15) {
        r = moonrise(E, t.date.j, t.dst); t.mr = r;
        if (s.tithi === 15) { /* counted yesterday */ }
        else if (u.tithi === 15 && r >= 0) spec(floor(r * 60) > floor(in360(t.sun.rise + E.tz * 15) * 240) ? t : u, 746);
        else spec(t, 746);
      } else if (t.tithi === 16 && s.tithi === 14) spec(t, 746);
    }
    if (t.masa === 4 && isDay(s, t, 7)) janmastami(A, i);
    if (t.masa === 2) {
      if (isDay(s, t, 16)) spec(t, 748);
      if (isDay(A[i - 5], A[i - 4], 16)) spec(t, 744);
      if (i > 8 && isDay(A[i - 9], A[i - 8], 16)) spec(t, 743);
      if (isDay(t, u, 16)) spec(t, 745);
    }
    if (s.masa === 10 && isDay(s, t, 29)) spec(t, 742);
    if (A[i - 2].masa === 10 && isDay(A[i - 2], s, 29)) spec(t, 750);
    if (t.masa <= 11) {
      if (s.tithi !== t.tithi) { to = t.masa * 30 + t.tithi; if (t.tithi !== (s.tithi + 1) % 30) from = (to + 359) % 360; }
      X.EV.forEach(function (e) {
        var k = e[0] * 30 + e[1], x; if (k !== from && k !== to) return;
        x = add(t, 100 + e[2] * 100 + top, e[4]); top += 5; if (e[3]) { x.f = e[3]; x.s = e[5]; }
      });
    }
    if (t.masa === 6 && t.paksa === 1 && t.fast === EKFAST) add(t, 973, T[81]);
    if (s.masa === 12 && t.masa >= 3 && t.masa <= 6) add(t, 973, T[{ 3: 115, 4: 119, 5: 123, 6: 127 }[t.masa]]);
    if (transit(t.tithi, u.tithi, 28, 29) && t.masa >= 2 && t.masa <= 6) {
      r = 112 + (t.masa - 2) * 4;      // Caturmasya, counted from Purnima
      if (t.masa < 6) { add(u, 972, T[r] + P); add(u, 973, T[r + 2]); }
      if (t.masa > 2) add(t, 972, T[r - 3] + P);
    }
    if (t.masa === 6 && transit(t.tithi, u.tithi, 29, 0)) add(t, 973, T[82]);
  }
  function hm2(h) { var a = Math.trunc(h), m = Math.trunc((h - a) * 60); return (a < 10 ? "0" : "") + a + ":" + (m < 10 ? "0" : "") + m; }
  function fasting(A, i) {
    var s = A[i - 1], t = A[i], u = A[i + 1], most = 0, k, e, f, sig = t.dst ? "DST" : "LT";
    if (t.mhd !== NULL) add(t, 20, X.ST[87] + " " + t.ek);
    if (X.MH[t.mhd]) add(t, 10, X.MH[t.mhd]);
    if (t.par) add(t, 90, t.p2 >= 0 ? X.ST[60] + " " + hm2(t.p1) + " - " + hm2(t.p2) + " (" + sig + ")" : t.p1 >= 0 ? X.ST[61] + " " + hm2(t.p1) + " (" + sig + ")" : X.ST[62]);
    for (k = 0; k < t.ev.length; k++) {
      e = t.ev[k]; f = e.f || 0; if (!f) continue;
      if (s.fast === EKFAST) { add(s, 900, "(Fast till noon for " + e.s + ", with feast tomorrow)"); add(t, e.p + 1, X.ST[861]); }
      else if (t.fast === EKFAST) add(t, e.p + 1, X.ST[862]);
      else add(t, e.p + 1, X.FN[f]);
      if (most < f) most = f;
    }
    if (most) {
      if (s.fast === EKFAST) { t.feast = 1; s.feast = 2; } else if (t.fast === EKFAST) { u.feast = 1; t.feast = 2; } else t.fast = 0x200 + most;
    }
  }

  // ---------- time zone: hours from UTC on a date (at local noon) ----------
  function zone(tz) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
    function off(ms) { var o = {}; f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; }); return (Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute) - ms) / 3600000; }
    return function (j) { var noon = (j - 2440588) * DAY + DAY / 2; return off(noon - off(noon) * 3600000); };
  }

  function year(y, place) {
    var B = 8, first = julian(y, 1, 1), n = julian(y + 1, 1, 1) - first, off = zone(place.tz), A = [], i, D, prev = -1, masa, gy, out = [], gys = [], r, k;
    var E = { la: Math.max(-65, Math.min(65, place.la)), lo: place.lo, tz: Math.min(off(julian(y, 1, 15)), off(julian(y, 7, 15))) };     // nearer the poles the sun does not rise every day
    for (i = 0; i < n + 2 * B; i++) {
      D = { date: dt(first - B + i, 0, E.tz), dst: Math.max(0, off(first - B + i) - E.tz), ev: [], mhd: NULL, fast: 0, ek: "", par: false, p1: 0, p2: 0, feast: 0, mr: -1 };
      dayCalc(D, E); if (i === 0 || D.paksa !== prev) { masaCalc(D, E); masa = D.masa; gy = D.gy; }
      prev = D.paksa; D.masa = masa; D.gy = gy; A.push(D);
    }
    for (i = 2; i < n + B + 3; i++) { D = A[i]; D.mhd = NULL; D.fast = 0; D.ek = ""; D.par = false; D.p1 = D.p2 = 0; mahadvadasi(A, i); }
    for (i = 3; i < n + B + 3; i++) ekadasi(A, i, E);
    for (i = B; i < n + B + 3; i++) festivals(A, i, E);
    for (i = B; i < n + B; i++) if (A[i].masa === 11 && A[i].paksa === 1 && isDay(A[i - 1], A[i], 23)) spec(A[i + 1].fast >= EKFAST ? A[i - 1] : A[i], 747);
    r = [];      // the sun enters a sign: the day is counted from noon to noon
    for (i = B - 1; i <= n + B; i++) { D = A[i]; k = (D.sun.rise + D.sun.set) / 720; r[i] = rasi(sunLong(dt(D.date.j, k + E.tz / 24, E.tz)), ayan(D.date.j - 0.5 + k)); }
    for (i = B; i < n + B; i++) {
      if (r[i] === 9 && r[i - 1] === 8) add(A[i], 600, X.ST[78]);
      if (r[i] === 0 && r[i - 1] === 11) add(A[i], 600, X.ST[79]);
      if (r[i + 1] === 1 && r[i] === 0) add(A[i], 600, X.ST[80]);
    }
    for (i = B; i < n + B; i++) { D = A[i]; if (D.p1 > 0) D.p1 += D.dst; if (D.p2 > 0) D.p2 += D.dst; fasting(A, i); }
    function cut(h) { return Math.trunc(h) * 60 + Math.trunc((h - Math.trunc(h)) * 60); }
    for (i = B; i < n + B; i++) {
      D = A[i]; masa = Math.round(D.dst * 60);
      if (!gys.length || gys[gys.length - 1][1] !== D.gy) gys.push([i - B, D.gy]);
      out.push([D.tithi, D.masa, D.nak, D.yoga, clock(D.sun.rise + E.tz * 15) + masa, clock(D.sun.set + E.tz * 15) + masa, clock(D.sun.arun + E.tz * 15) + masa, D.mr < 0 ? -1 : floor(D.mr), -1,
        !D.fast ? 0 : D.fast === EKFAST ? 1 : 2, D.ek || -1, D.par ? [cut(D.p1), D.p2 >= 0 ? cut(D.p2) : -1] : 0, D.feast,
        D.ev.map(function (e, k) { e.k = k; return e; }).sort(function (a, b) { return a.p - b.p || a.k - b.k; }).map(function (e) { return e.t; })]);
    }
    return { year: y, gy: gys, days: out };
  }
  year.offset = function (tz, iso) { var p = iso.split("-"); return zone(tz)(julian(+p[0], +p[1], +p[2])); };
  window.ISKCON_GCAL_ENGINE = year;
})();
