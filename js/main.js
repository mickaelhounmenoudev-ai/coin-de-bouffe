/* ==========================================================
   COIN DE BOUFFE - main.js
   Menu mobile, année du copyright, bouton « haut de page »,
   catégories actives du Menu et animations au défilement
   ========================================================== */

// ----- Menu mobile -----
const boutonMenu = document.querySelector('.burger');
const menu = document.getElementById('navigation');

if (boutonMenu && menu) {
  function fermerMenu() {
    menu.classList.remove('est-ouverte');
    boutonMenu.setAttribute('aria-expanded', 'false');
    boutonMenu.setAttribute('aria-label', 'Ouvrir le menu');
  }

  function basculerMenu() {
    const ouvert = menu.classList.toggle('est-ouverte');
    boutonMenu.setAttribute('aria-expanded', String(ouvert));
    boutonMenu.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
  }

  // Un clic sur le bouton ouvre ou ferme le menu
  boutonMenu.addEventListener('click', basculerMenu);

  // Un clic sur un lien du menu le referme
  menu.addEventListener('click', function (evenement) {
    if (evenement.target.closest('a')) {
      fermerMenu();
    }
  });

  // La touche Échap ferme le menu et rend le focus au bouton
  document.addEventListener('keydown', function (evenement) {
    if (evenement.key === 'Escape' && menu.classList.contains('est-ouverte')) {
      fermerMenu();
      boutonMenu.focus();
    }
  });

  // Si l'écran devient large (rotation, redimensionnement), on referme le menu
  window.matchMedia('(min-width: 961px)').addEventListener('change', function (evenement) {
    if (evenement.matches) {
      fermerMenu();
    }
  });
}

// ----- Année du copyright mise à jour automatiquement -----
document.querySelectorAll('[data-annee]').forEach(function (element) {
  element.textContent = new Date().getFullYear();
});

// ----- Préférence du visiteur : réduire les animations ? -----
const reduireMouvements = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Bouton flottant pour remonter en haut de la page -----
const boutonHaut = document.createElement('button');
boutonHaut.type = 'button';
boutonHaut.className = 'haut-de-page';
boutonHaut.setAttribute('aria-label', 'Remonter en haut de la page');
boutonHaut.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
document.body.appendChild(boutonHaut);

boutonHaut.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: reduireMouvements ? 'auto' : 'smooth' });
  // Le focus revient au logo, en haut de la page, pour les visiteurs au clavier
  const logo = document.querySelector('.entete__logo');
  if (logo) {
    logo.focus({ preventScroll: true });
  }
});

// Le bouton apparaît après un peu de défilement
function afficherBoutonHaut() {
  boutonHaut.classList.toggle('est-visible', window.scrollY > 500);
}
window.addEventListener('scroll', afficherBoutonHaut, { passive: true });
afficherBoutonHaut();

// ----- Page Menu : la catégorie affichée à l'écran est mise en avant -----
const liensCategories = document.querySelectorAll('.ancres-carte a[href^="#"]');

if (liensCategories.length > 0 && 'IntersectionObserver' in window) {
  const observateurCategories = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
      if (!entree.isIntersecting) {
        return;
      }
      liensCategories.forEach(function (lien) {
        if (lien.getAttribute('href') === '#' + entree.target.id) {
          lien.setAttribute('aria-current', 'true');
          // Si la barre défile horizontalement, on y centre le lien actif
          const barreLiens = lien.closest('ul');
          if (barreLiens.scrollWidth > barreLiens.clientWidth) {
            const ecart = lien.getBoundingClientRect().left - barreLiens.getBoundingClientRect().left;
            barreLiens.scrollLeft += ecart - barreLiens.clientWidth / 2 + lien.offsetWidth / 2;
          }
        } else {
          lien.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });

  liensCategories.forEach(function (lien) {
    const categorie = document.querySelector(lien.getAttribute('href'));
    if (categorie) {
      observateurCategories.observe(categorie);
    }
  });
}

// ----- Apparition douce des blocs au défilement -----
// Seuls les blocs encore hors de l'écran sont animés : rien ne clignote au chargement.
if (!reduireMouvements && 'IntersectionObserver' in window) {
  const blocs = document.querySelectorAll(
    '.fond-fixe .entete-section, .presentation__texte, .presentation__image, .duo-photos, ' +
    '.grille-3 > *, .grille-4 > *, .galerie-apercu > *, .galerie-photo, .carte-categorie, ' +
    '.bandeau, .formulaire, .contact-info, .carte-google'
  );

  const observateurBlocs = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
      if (entree.isIntersecting) {
        const bloc = entree.target;
        bloc.classList.add('est-revele');
        observateurBlocs.unobserve(bloc);
        // Une fois l'apparition finie, on retire les classes : les effets de survol reprennent la main
        setTimeout(function () {
          bloc.classList.remove('a-reveler', 'est-revele');
          bloc.style.removeProperty('--delai');
        }, 1100);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  blocs.forEach(function (bloc) {
    if (bloc.getBoundingClientRect().top < window.innerHeight) {
      return;
    }
    // Les éléments d'une même grille arrivent l'un après l'autre
    const position = Array.prototype.indexOf.call(bloc.parentElement.children, bloc);
    bloc.style.setProperty('--delai', (position % 4) * 0.08 + 's');
    bloc.classList.add('a-reveler');
    observateurBlocs.observe(bloc);
  });
}
