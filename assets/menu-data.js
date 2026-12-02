/* Menu de La Bonora — unica fonte per il sito. Trascritto dal menu cartaceo definitivo (novembre 2026).
   prezzo: numero in euro, oppure testo ("1,50 al pezzo", "5 / 7").
   all: codici allergeni come sul menu ("1·3·7"); vuoto se il menu non li indica. */
window.BONORA_MENU = {
  aggiornato: "novembre 2026",
  allergeni: {1:"Cereali con glutine",2:"Crostacei",3:"Uova",4:"Pesce",5:"Arachidi",6:"Soia",7:"Latte e derivati",8:"Frutta a guscio",9:"Sedano",10:"Senape",11:"Semi di sesamo",12:"Anidride solforosa e solfiti",13:"Lupini",14:"Molluschi"},
  sezioni: [
    {id:"apericombo", carta:"cucina", sale:["conviviale"], titolo:"Apericombo", sottotitolo:"Le formule dell'aperitivo", nota:"Incluso: una birra piccola, un calice di vino o un cocktail classico. Con i nostri cocktail +5 €.", voci:[
      {nome:"Double mini burger", desc:"", prezzo:10, all:"1·3·7·8·10·11"},
      {nome:"Veggy time", desc:"Bruschette, formaggio e melanzana alla parmigiana.", prezzo:12, all:"1·7·12"},
      {nome:"Abruzzese", desc:"5 arrosticini e chips.", prezzo:12, all:"1·8"},
      {nome:"Tagliere apelab", desc:"Toast, stick di pollo, bruschette, prosciutto, verdure pastellate, montanarine e involtino di verza.", prezzo:28, all:"1·3·5·7·8·10·11"}
    ]},
    {id:"fritti", carta:"cucina", sale:["conviviale"], titolo:"I Fritti", sottotitolo:"Da prendere con le mani", voci:[
      {nome:"Cartoccio dell'Ortolano", desc:"Verdure in cartoccio, fritte e croccanti.", prezzo:7, all:"1·3·8·11"},
      {nome:"Supplì", desc:"Il classico romano.", prezzo:3, all:"1·3·7·12"},
      {nome:"Montanarine al pomodoro", desc:"Bocconi di pasta fritta al pomodoro.", prezzo:6, all:"1·3·7·11"},
      {nome:"Stick di pollo", desc:"Pollo dorato e croccante.", prezzo:6, all:"1·3·6·7·8·10·11"},
      {nome:"Gamberi fritti", desc:"Croccanti, da gustare appena fatti.", prezzo:7, all:"1·2·3·5·6·7·8·9·10·11"},
      {nome:"Camembert bites", desc:"Fritte e dorate, con il Camembert dal cuore morbido.", prezzo:6, all:"1·3·5·7·8·11·12"},
      {nome:"Sfera romana di bollito", desc:"Il bollito della tradizione, in una sfera croccante.", prezzo:8, all:"1·3·7·9·12"}
    ]},
    {id:"chips", carta:"cucina", sale:["conviviale","giungla"], titolo:"Chips & Nachos", sottotitolo:"Per accompagnare il bicchiere", voci:[
      {nome:"Chips classica", desc:"", prezzo:6, all:"1"},
      {nome:"Chips alla paprika", desc:"", prezzo:6, all:"1"},
      {nome:"Chips cacio e pepe", desc:"", prezzo:6, all:"1·7"},
      {nome:"Chips guanciale e cheddar", desc:"", prezzo:7, all:"1·7"},
      {nome:"Nachos Guacamole", desc:"", prezzo:7, all:""}
    ]},
    {id:"antipasti", carta:"cucina", sale:["conviviale","salotto"], titolo:"Antipasti", sottotitolo:"Per cominciare bene", voci:[
      {nome:"Arrosticini", desc:"", prezzo:"1,50 al pz", all:""},
      {nome:"Crema di ceci", desc:"", prezzo:9, all:""},
      {nome:"Wrap di pollo", desc:"", prezzo:10, all:"3·7·8·11"},
      {nome:"Tagliere di salumi e formaggi", desc:"", prezzo:18, all:"1·7·8"},
      {nome:"Tartare di manzo, pere e nocciole", desc:"Manzo danese battuto al coltello, pere, nocciole tostate e fonduta di Grana.", prezzo:11, all:"1·7·8", firma:true},
      {nome:"Involtini di verza", desc:"Salsiccia e patate avvolte nella verza, su crema di pecorino.", prezzo:8, all:"1·3·7"}
    ]},
    {id:"pinse", carta:"cucina", sale:["conviviale"], titolo:"Pinse", sottotitolo:"Due modi di fare serata, il primo", voci:[
      {nome:"Margherita", desc:"", prezzo:8, all:"1·6·7·10"},
      {nome:"Diavola", desc:"", prezzo:9, all:"1·6·7·10"},
      {nome:"Marinara della Bonora", desc:"Alici e olio all'aglio e prezzemolo fatto in casa.", prezzo:7, all:"1·4·6·10"},
      {nome:"Ortolona", desc:"Zucchine, melanzane, peperoni, patate e cipolla alla julienne, cotti al forno.", prezzo:10, all:"1·6·7"},
      {nome:"Broccoli e salsiccia", desc:"Crema e cime di broccoli ripassate, salsiccia, crema di pecorino.", prezzo:12, all:"1·4·6·7·10·12"},
      {nome:"Scamorza e patate", desc:"Mozzarella, scamorza e patate.", prezzo:10, all:"1·6·7·10"},
      {nome:"Mortadella, burrata e pistacchio", desc:"Mortadella La Favola, burrata campana e pistacchio siciliano.", prezzo:12, all:"1·3·7·9·12", firma:true},
      {nome:"Scarola e speck", desc:"Mozzarella, scarola con uvetta, pinoli, speck trentino e olive taggiasche.", prezzo:12, all:"1·3·7·9·12"}
    ]},
    {id:"burger", carta:"cucina", sale:["salotto"], titolo:"Burger", sottotitolo:"Tutti con patatine fritte", voci:[
      {nome:"Classico", desc:"Hamburger di manzo, cheddar, guanciale croccante, lattuga, pomodoro, cetriolo, maionese e ketchup.", prezzo:11, all:"1·3·7·11"},
      {nome:"Datte foco", desc:"Hamburger di salsiccia fatto in casa, 'nduja, peperoni agropiccanti, lattuga, cicoria ripassata e salsa piccante.", prezzo:13, all:"1·3·6·7·8·10·11·12", firma:true},
      {nome:"Pollaio ubriaco", desc:"Pollo alla birra, pomodoro grigliato, olive taggiasche, pecorino, lattuga e salsa segreta.", prezzo:12, all:"1·3·6·7·8·10·11·12"},
      {nome:"Double Cheese", desc:"Doppio hamburger di manzo, cheddar, guanciale croccante, lattuga, pomodoro e maionese.", prezzo:15, all:"1·3·7·8·11"},
      {nome:"Ortolano", desc:"Hamburger di cavolo nero e patate fatto in casa, scamorza, pomodori secchi, lattuga e maionese.", prezzo:12, all:"1·3·7·8·11"},
      {nome:"Carbonaro", desc:"Hamburger di manzo, uovo alla Bismarck, fonduta di pecorino, guanciale croccante e maionese.", prezzo:14, all:"1·3·7·8·11", firma:true},
      {nome:"Veggie Burger", desc:"Hamburger di soia, scamorza, melanzane a funghetto, pomodoro, maionese al basilico.", prezzo:13, all:"1·3·7·8·11"},
      {nome:"Bonora", desc:"Hamburger di manzo, scarola, pomodori secchi, stracciatella e mandorle tostate.", prezzo:13, all:"1·3·7·8·11", firma:true}
    ]},
    {id:"primi", carta:"cucina", sale:["salotto"], titolo:"Primi", sottotitolo:"Tradizione e nuove idee", voci:[
      {nome:"Amatriciana in cornucopia", desc:"La nostra Amatriciana, servita in cornucopia di formaggio.", prezzo:11, all:"1·7", firma:true},
      {nome:"Fettuccine al ragù di cinghiale", desc:"Con ragù di cinghiale.", prezzo:15, all:"1·3·7·9"},
      {nome:"Tagliolino al cavolo nero", desc:"Cavolo nero, fonduta di Grana e mandorle.", prezzo:12, all:"1·3·7·8·9"},
      {nome:"Ravioli di manzo", desc:"Su uno specchio di pomodoro, scaglie di pecorino e cacao amaro.", prezzo:13, all:"1·3·7·8"}
    ]},
    {id:"secondi", carta:"cucina", sale:["salotto"], titolo:"Secondi", sottotitolo:"I piatti forti", voci:[
      {nome:"Pancetta di maiale laccata", desc:"Laccata alla soia su purea di patate.", prezzo:14, all:"6·7"},
      {nome:"Galletto al mattone", desc:"Cottura al mattone, circa 30 minuti di attesa.", prezzo:12, all:""},
      {nome:"Tagliata di funghi e Grana", desc:"Funghi e scaglie di Grana.", prezzo:20, all:"7"},
      {nome:"Tagliata di pollo", desc:"Su cuore di lattuga romana e pomodorini.", prezzo:16, all:""}
    ]},
    {id:"contorni", carta:"cucina", sale:["salotto"], titolo:"Contorni", sottotitolo:"A completare il piatto", voci:[
      {nome:"Misticanza di campo con battuto", desc:"", prezzo:7, all:"4·12"},
      {nome:"Patate ripassate", desc:"", prezzo:6, all:""},
      {nome:"Verdure ripassate", desc:"", prezzo:6, all:""},
      {nome:"Verdure grigliate", desc:"", prezzo:6, all:""}
    ]},
    {id:"dolci", carta:"cucina", sale:["salotto"], titolo:"I Dolci", sottotitolo:"C'è sempre posto", voci:[
      {nome:"Tortino al cioccolato", desc:"", prezzo:8, all:"1·3·7·8"},
      {nome:"Tiramisù", desc:"", prezzo:6, all:"1·3·7·8"},
      {nome:"Tarte Tatin", desc:"", prezzo:8, all:"1·3·7·8"},
      {nome:"Crema Maria Luisa", desc:"", prezzo:6, all:"1·3·7·8"},
      {nome:"Scomposta di ricotta e visciole", desc:"", prezzo:7, all:"1·3·7·8"}
    ]},

    {id:"cocktail", carta:"dopocena", sale:["giungla"], titolo:"I Cocktail", sottotitolo:"Della casa", voci:[
      {nome:"Valium", desc:"Vodka al passion fruit, succo di ananas, Passoa, limone.", prezzo:12, all:""},
      {nome:"STG Pepper", desc:"Gin infuso al pepe rosa, succo di limone, purea di fragola, vegetal foamer.", prezzo:12, all:""},
      {nome:"Dark Side", desc:"Mezcal, succo di lime, falernum, cannella, sciroppo d'agave, demerara.", prezzo:12, all:""},
      {nome:"Riders on the Storm", desc:"Bourbon, sciroppo d'acero, succo di limone, ginger beer.", prezzo:12, all:""},
      {nome:"Sedatavo", desc:"Vodka al caramello, Frangelico, sciroppo al caramello salato, succo di mela verde, vegetal foamer, succo di limone.", prezzo:12, all:""},
      {nome:"D'Oh", desc:"Gin, mix di frutti rossi, basilico, succo di limone, vegetal foamer.", prezzo:12, all:""},
      {nome:"Il Tiki", desc:"Rhum bianco, Italicus (liquore al bergamotto), sciroppo di popcorn, falernum, succo fresco di lime, vegetal foamer.", prezzo:12, all:""},
      {nome:"Sordatino, King, D'Artagnan", desc:"Vodka alla fragola, mix di fragola, purea di banana, succo di limone.", prezzo:12, all:""},
      {nome:"Old Man", desc:"Jack Daniel's al miele, liquore alla camomilla, Vanilla Red Tea, Auchentoshan single malt Scotch.", prezzo:12, all:""},
      {nome:"Exotica", desc:"Gin, cordiale lime, passion fruit, ginger beer.", prezzo:12, all:""},
      {nome:"Latte macchiato", desc:"Frangelico, banana, popcorn, caffè, crème fraîche, cannella.", prezzo:12, all:""},
      {nome:"Robin Hood e Little John", desc:"Acero, calvados, mela, angostura.", prezzo:12, all:""}
    ]},
    {id:"zero", carta:"dopocena", sale:["giungla","conviviale"], titolo:"Zero alcol", sottotitolo:"Tutto il gusto, niente gradi", voci:[
      {nome:"Castello Ululi", desc:"Mela verde, passion fruit, ginger beer, succo di lime.", prezzo:12, all:""},
      {nome:"Lupo Ulula", desc:"Crema di cocco, mix di frutti rossi, succo di lime, soda.", prezzo:12, all:""}
    ]},
    {id:"classic", carta:"dopocena", sale:["giungla","conviviale"], titolo:"Cocktail classic", sottotitolo:"Classici, iconici e senza tempo", voci:[
      {nome:"Spritz", desc:"", prezzo:6, all:""},
      {nome:"Hugo", desc:"", prezzo:7, all:""},
      {nome:"Pink Spritz", desc:"", prezzo:7, all:""},
      {nome:"Negroni", desc:"", prezzo:8, all:""},
      {nome:"Americano", desc:"", prezzo:8, all:""},
      {nome:"Milano Torino", desc:"", prezzo:8, all:""},
      {nome:"Boulevardier", desc:"", prezzo:8, all:""},
      {nome:"Negrosky", desc:"", prezzo:8, all:""},
      {nome:"Old Fashioned", desc:"", prezzo:8, all:""},
      {nome:"Long Island", desc:"", prezzo:8, all:""},
      {nome:"Margarita", desc:"", prezzo:8, all:""},
      {nome:"Moscow Mule", desc:"", prezzo:8, all:""},
      {nome:"London Mule", desc:"", prezzo:8, all:""},
      {nome:"Cosmopolitan", desc:"", prezzo:8, all:""},
      {nome:"Paloma", desc:"", prezzo:8, all:""},
      {nome:"Tommy's Spicy Margarita", desc:"", prezzo:10, all:""},
      {nome:"Caipiroska fragola", desc:"", prezzo:10, all:""},
      {nome:"Espresso Martini", desc:"", prezzo:10, all:""},
      {nome:"Pornstar Martini", desc:"", prezzo:10, all:""},
      {nome:"Mojito", desc:"", prezzo:10, all:""}
    ]},
    {id:"bollicine", carta:"dopocena", sale:["conviviale","salotto"], titolo:"Enoteca", sottotitolo:"Bollicine, al calice", voci:[
      {nome:"Prosecco", desc:"", prezzo:6, all:""},
      {nome:"Franciacorta", desc:"", prezzo:9, all:""}
    ]},
    {id:"rossi", carta:"dopocena", sale:["conviviale","salotto"], titolo:"Rossi", sottotitolo:"Al calice", voci:[
      {nome:"Merlot", desc:"", prezzo:6, all:""},
      {nome:"Nero d'Avola", desc:"", prezzo:6, all:""},
      {nome:"Primitivo", desc:"", prezzo:6, all:""},
      {nome:"Montepulciano", desc:"", prezzo:6, all:""},
      {nome:"Cesanese", desc:"", prezzo:6, all:""}
    ]},
    {id:"bianchi", carta:"dopocena", sale:["conviviale","salotto"], titolo:"Vini bianchi", sottotitolo:"Al calice", voci:[
      {nome:"Sauvignon", desc:"", prezzo:6, all:""},
      {nome:"Ribolla Gialla", desc:"", prezzo:6, all:""},
      {nome:"Traminer", desc:"", prezzo:6, all:""},
      {nome:"Pecorino", desc:"", prezzo:6, all:""},
      {nome:"Passerina", desc:"", prezzo:6, all:""}
    ]},
    {id:"birre", carta:"dopocena", sale:["conviviale","giungla"], titolo:"Birre alla spina", sottotitolo:"0,3 L · 0,5 L", voci:[
      {nome:"Pils Amarcord", desc:"0,3 L € 5 · 0,5 L € 7", prezzo:"5 / 7", all:""},
      {nome:"Red Ale Amarcord", desc:"0,3 L € 6 · 0,5 L € 8", prezzo:"6 / 8", all:""}
    ]},
    {id:"ipa", carta:"dopocena", sale:["conviviale","giungla"], titolo:"Le IPA", sottotitolo:"0,4 L", voci:[
      {nome:"IPA BrewDog", desc:"", prezzo:8, all:""},
      {nome:"Session IPA Level Head", desc:"", prezzo:8, all:""}
    ]}
  ]
};
