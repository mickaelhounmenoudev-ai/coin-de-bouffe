/* ==========================================================
   COIN DE BOUFFE - formulaire.js
   Formulaire de la page Contact : réservation ou commande,
   envoyé sous forme de message sur WhatsApp
   ========================================================== */

// Numéro WhatsApp du restaurant : indicatif du pays (229) + numéro, sans espace ni "+"
const NUMERO_WHATSAPP = '2290157219312';

const formulaire = document.getElementById('formulaire-contact');

if (formulaire) {
  const groupes = formulaire.querySelectorAll('[data-mode]');
  const choixType = formulaire.querySelectorAll('input[name="type"]');
  const statut = document.getElementById('statut');

  // ----- Plats choisis (mode Commande) -----
  // La sélection vient de js/selection.js : elle reprend les plats choisis sur l'Accueil ou le Menu
  const Selection = window.CDBSelection;
  const listeMenu = document.getElementById('menu');
  const listeSelection = document.getElementById('selection-liste');
  const selectionVide = document.getElementById('selection-vide');

  function afficherSelection() {
    const plats = Selection.liste();
    listeSelection.textContent = '';
    plats.forEach(function (nom) {
      const element = document.createElement('li');
      element.className = 'selection-liste__plat';
      const texte = document.createElement('span');
      texte.textContent = nom;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'selection-liste__retirer';
      bouton.setAttribute('aria-label', 'Retirer ' + nom);
      bouton.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      bouton.addEventListener('click', function () {
        Selection.retirer(nom);
        listeMenu.focus();
      });
      element.append(texte, bouton);
      listeSelection.appendChild(element);
    });
    listeSelection.hidden = plats.length === 0;
    selectionVide.hidden = plats.length > 0;
    if (plats.length > 0 && listeMenu.hasAttribute('aria-invalid')) {
      afficherErreur(listeMenu, '');
    }
  }

  // ----- Quel type de demande est choisi : "reservation" ou "commande" ? -----
  function modeActuel() {
    return formulaire.querySelector('input[name="type"]:checked').value;
  }

  // ----- Erreurs : afficher ou effacer le message sous un champ -----
  function afficherErreur(champ, texte) {
    const zone = document.getElementById('erreur-' + champ.id);
    if (!zone) {
      return;
    }
    zone.textContent = texte;
    zone.hidden = texte === '';
    if (texte === '') {
      champ.removeAttribute('aria-invalid');
    } else {
      champ.setAttribute('aria-invalid', 'true');
    }
  }

  function effacerErreurs() {
    formulaire.querySelectorAll('[aria-invalid]').forEach(function (champ) {
      afficherErreur(champ, '');
    });
  }

  // ----- Afficher les champs du mode choisi et cacher les autres -----
  function afficherMode() {
    const mode = modeActuel();
    groupes.forEach(function (groupe) {
      const actif = groupe.dataset.mode === mode;
      groupe.hidden = !actif;
      // Un champ désactivé n'est ni vérifié ni envoyé
      groupe.querySelectorAll('input, select, textarea').forEach(function (champ) {
        champ.disabled = !actif;
      });
    });
    effacerErreurs();
    statut.textContent = '';
  }

  // ----- Vérifier un champ : renvoie le message d'erreur, ou "" si tout va bien -----
  function messageErreur(champ) {
    // Le choix du menu est valable dès qu'au moins un plat est sélectionné
    if (champ === listeMenu) {
      return Selection.liste().length === 0 ? champ.dataset.erreurVide : '';
    }
    if (!champ.required) {
      return '';
    }
    const valeur = champ.value.trim();
    if (valeur === '') {
      return champ.dataset.erreurVide || 'Ce champ est obligatoire.';
    }
    if (champ.type === 'tel') {
      const chiffres = valeur.replace(/\D/g, '');
      const caracteresValides = /^[+\d\s().-]+$/.test(valeur);
      if (!caracteresValides || chiffres.length < 8) {
        return 'Entrez un numéro de téléphone valide (8 chiffres minimum).';
      }
    }
    return '';
  }

  // ----- Vérifier tout le formulaire. Renvoie true s'il est correct -----
  function formulaireValide() {
    let premierChampEnErreur = null;
    formulaire.querySelectorAll('input, select, textarea').forEach(function (champ) {
      if (champ.disabled || champ.type === 'radio') {
        return;
      }
      const texte = messageErreur(champ);
      afficherErreur(champ, texte);
      if (texte !== '' && premierChampEnErreur === null) {
        premierChampEnErreur = champ;
      }
    });
    if (premierChampEnErreur !== null) {
      premierChampEnErreur.focus();
      return false;
    }
    return true;
  }

  // ----- Lire la valeur d'un champ -----
  function lire(id) {
    const champ = document.getElementById(id);
    return champ ? champ.value.trim() : '';
  }

  // ----- Écrire le message qui sera envoyé sur WhatsApp -----
  function construireMessage() {
    const lignes = [];
    if (modeActuel() === 'reservation') {
      lignes.push('Bonjour, je souhaite faire une réservation.');
      lignes.push('');
      lignes.push('Nom et prénom : ' + lire('nom'));
      lignes.push('Téléphone : ' + lire('telephone'));
      lignes.push('Objet de la réservation : ' + lire('objet'));
      lignes.push('Date et durée : ' + lire('date-duree'));
    } else {
      lignes.push('Bonjour, je souhaite passer une commande.');
      lignes.push('');
      lignes.push('Nom et prénom : ' + lire('nom'));
      lignes.push('Téléphone : ' + lire('telephone'));
      lignes.push('Plats choisis :');
      Selection.liste().forEach(function (nom) {
        lignes.push('- ' + nom);
      });
      lignes.push('Moment de livraison souhaité : ' + lire('livraison'));
    }
    const messageComplementaire = lire('message');
    if (messageComplementaire !== '') {
      lignes.push('Message : ' + messageComplementaire);
    }
    return lignes.join('\n');
  }

  // ----- Message de confirmation sous le bouton, avec un lien de secours -----
  function afficherConfirmation(adresse) {
    statut.textContent = "WhatsApp s'ouvre avec votre message prêt à envoyer. S'il ne s'ouvre pas, ";
    const lien = document.createElement('a');
    lien.href = adresse;
    lien.target = '_blank';
    lien.rel = 'noopener noreferrer';
    lien.textContent = 'cliquez ici';
    statut.appendChild(lien);
    statut.append('.');
  }

  // ----- Les événements -----
  choixType.forEach(function (choix) {
    choix.addEventListener('change', afficherMode);
  });

  // Choisir un plat dans la liste l'ajoute à la sélection, puis la liste revient à « Ajouter un plat »
  listeMenu.addEventListener('change', function () {
    if (listeMenu.value !== '') {
      Selection.ajouter(listeMenu.value);
      listeMenu.value = '';
    }
  });

  document.addEventListener('selection:change', afficherSelection);
  window.addEventListener('storage', afficherSelection);

  // Quand on corrige un champ en erreur, on revérifie tout de suite
  formulaire.addEventListener('input', function (evenement) {
    const champ = evenement.target;
    if (champ !== listeMenu && champ.hasAttribute('aria-invalid')) {
      afficherErreur(champ, messageErreur(champ));
    }
  });

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    if (!formulaireValide()) {
      statut.textContent = 'Veuillez corriger les champs signalés.';
      return;
    }
    const adresse = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(construireMessage());
    window.open(adresse, '_blank', 'noopener');
    afficherConfirmation(adresse);
  });

  // Au chargement de la page : un lien « Commander » (Accueil, Menu) ouvre directement le mode Commande
  if (new URLSearchParams(window.location.search).get('mode') === 'commande') {
    document.getElementById('type-commande').checked = true;
  }
  afficherMode();
  afficherSelection();
}
