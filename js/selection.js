/* ==========================================================
   COIN DE BOUFFE - selection.js
   Sélection des plats à commander (Accueil, Menu, Contact).
   La sélection est gardée dans le navigateur (localStorage) :
   elle suit le visiteur d'une page à l'autre jusqu'au formulaire.
   ========================================================== */

const CLE_SELECTION = 'cdb-selection';

// ----- La sélection : lire, enregistrer, ajouter, retirer -----
const Selection = {
  lire: function () {
    try {
      const valeur = JSON.parse(localStorage.getItem(CLE_SELECTION));
      return Array.isArray(valeur) ? valeur.filter(function (nom) { return typeof nom === 'string'; }) : [];
    } catch (erreur) {
      return [];
    }
  },

  enregistrer: function (liste) {
    try {
      localStorage.setItem(CLE_SELECTION, JSON.stringify(liste));
    } catch (erreur) {
      // Navigation privée ou stockage bloqué : la sélection vit seulement sur cette page
      Selection.memoire = liste;
    }
    document.dispatchEvent(new CustomEvent('selection:change'));
  },

  liste: function () {
    return Selection.memoire || Selection.lire();
  },

  contient: function (nom) {
    return Selection.liste().indexOf(nom) !== -1;
  },

  ajouter: function (nom) {
    const liste = Selection.liste();
    if (liste.indexOf(nom) === -1) {
      liste.push(nom);
      Selection.enregistrer(liste);
    }
  },

  retirer: function (nom) {
    Selection.enregistrer(Selection.liste().filter(function (autre) { return autre !== nom; }));
  },

  basculer: function (nom) {
    if (Selection.contient(nom)) {
      Selection.retirer(nom);
    } else {
      Selection.ajouter(nom);
    }
  },

  vider: function () {
    Selection.enregistrer([]);
  },

  memoire: null
};

// Le formulaire de la page Contact utilise aussi cette sélection
window.CDBSelection = Selection;

// Petites icônes réutilisées dans les boutons
const ICONE_PLUS = '<svg class="icone-plus" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICONE_COCHE = '<svg class="icone-coche" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ----- Créer les boutons de sélection sur la page -----
const boutonsChoix = [];

// Accueil : un bouton sous chaque spécialité
document.querySelectorAll('.carte-plat[data-plat]').forEach(function (carte) {
  const nom = carte.dataset.plat;
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'bouton-choix';
  bouton.dataset.plat = nom;
  bouton.innerHTML = ICONE_PLUS + ICONE_COCHE + '<span class="bouton-choix__texte"></span><span class="visuellement-cache"> : ' + nom + '</span>';
  carte.appendChild(bouton);
  boutonsChoix.push(bouton);
});

// Menu : un bouton rond à côté du prix de chaque plat
document.querySelectorAll('.carte-ligne[data-plat]').forEach(function (ligne) {
  const nom = ligne.dataset.plat;
  const prix = ligne.querySelector('dd');
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'choix-plat';
  bouton.dataset.plat = nom;
  bouton.setAttribute('aria-label', 'Sélectionner ' + ligne.querySelector('dt').textContent);
  bouton.innerHTML = ICONE_PLUS + ICONE_COCHE;
  prix.appendChild(bouton);
  boutonsChoix.push(bouton);
});

// Menu : les accompagnements sans prix deviennent des pastilles à cocher
document.querySelectorAll('.carte-suite--choix').forEach(function (liste) {
  liste.classList.add('est-interactive');
  liste.querySelectorAll('li[data-plat]').forEach(function (element) {
    const nom = element.dataset.plat;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'pastille pastille--bouton pastille--choix';
    bouton.dataset.plat = nom;
    bouton.innerHTML = ICONE_PLUS + ICONE_COCHE + '<span>' + element.textContent + '</span>';
    element.textContent = '';
    element.appendChild(bouton);
    boutonsChoix.push(bouton);
  });
});

// Le texte d'aide de la page Menu n'a de sens qu'avec les boutons
document.querySelectorAll('.page-entete__aide').forEach(function (aide) {
  aide.hidden = boutonsChoix.length === 0;
});

boutonsChoix.forEach(function (bouton) {
  bouton.addEventListener('click', function () {
    Selection.basculer(bouton.dataset.plat);
  });
});

// ----- Barre « Ma sélection » en bas de l'écran (Accueil et Menu) -----
let barre = null;

if (boutonsChoix.length > 0) {
  barre = document.createElement('div');
  barre.className = 'barre-commande';
  barre.setAttribute('role', 'region');
  barre.setAttribute('aria-label', 'Ma sélection');
  barre.hidden = true;
  barre.innerHTML =
    '<p class="barre-commande__texte" aria-live="polite"></p>' +
    '<button class="barre-commande__vider" type="button">Tout retirer</button>' +
    '<a class="bouton bouton--petit" href="contact.html?mode=commande#formulaire">Commander' +
    '<span class="bouton__fleche" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>';
  document.body.appendChild(barre);

  barre.querySelector('.barre-commande__vider').addEventListener('click', function () {
    Selection.vider();
  });
}

// ----- Mettre la page à jour selon la sélection -----
function actualiserSelection() {
  const liste = Selection.liste();

  boutonsChoix.forEach(function (bouton) {
    const choisi = liste.indexOf(bouton.dataset.plat) !== -1;
    bouton.setAttribute('aria-pressed', String(choisi));
    const texte = bouton.querySelector('.bouton-choix__texte');
    if (texte) {
      texte.textContent = choisi ? 'Sélectionné' : 'Sélectionner';
    }
  });

  if (barre) {
    const nombre = liste.length;
    barre.hidden = nombre === 0;
    document.body.classList.toggle('a-une-selection', nombre > 0);
    barre.querySelector('.barre-commande__texte').textContent =
      nombre + (nombre > 1 ? ' plats sélectionnés' : ' plat sélectionné');
  }
}

document.addEventListener('selection:change', actualiserSelection);

// Si la sélection change dans un autre onglet, cette page suit
window.addEventListener('storage', function (evenement) {
  if (evenement.key === CLE_SELECTION) {
    actualiserSelection();
  }
});

actualiserSelection();
